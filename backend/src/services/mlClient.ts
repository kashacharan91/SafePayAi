import { config } from "../config";
import { CoercionResponses, MLAnalysisResult, RiskLevel } from "../types";

export interface AnalysePayload {
  amount: number;
  beneficiary_type: "new" | "existing";
  recent_tx_count: number;
  transaction_hour: number;
  user_avg_amount: number;
  user_max_amount: number;
  purpose: string;
  coercion_responses?: CoercionResponses;
}

const COERCION_LABELS: Record<keyof CoercionResponses, { label: string; yes: number; unsure: number }> = {
  pressure_to_transfer: {
    label: "User reported external pressure to transfer money",
    yes: 24,
    unsure: 10,
  },
  authority_impersonation: {
    label: "Claimed impersonation by police or government official",
    yes: 26,
    unsure: 12,
  },
  threat_of_arrest: {
    label: "Threats of arrest or legal action reported",
    yes: 26,
    unsure: 12,
  },
  instructed_isolation: {
    label: "Instructed not to contact family (isolation tactic)",
    yes: 22,
    unsure: 10,
  },
  verification_transfer: {
    label: "Asked to transfer money for verification purposes",
    yes: 20,
    unsure: 9,
  },
};

export function evaluateCoercionResponses(responses?: CoercionResponses) {
  let score = 0;
  let strongYesCount = 0;
  const indicators: string[] = [];

  if (responses) {
    (Object.keys(COERCION_LABELS) as Array<keyof CoercionResponses>).forEach((key) => {
      const answer = responses[key];
      const meta = COERCION_LABELS[key];
      if (answer === "yes") {
        score += meta.yes;
        strongYesCount += 1;
        indicators.push(meta.label);
      } else if (answer === "not_sure") {
        score += meta.unsure;
        indicators.push(`Uncertain response: ${meta.label.toLowerCase()}`);
      }
    });
  }

  return {
    coercion_score: Math.min(100, Math.round(score * 100) / 100),
    coercion_indicators: indicators,
    has_strong_coercion: strongYesCount > 0,
  };
}

/**
 * Deterministic fallback scorer used only when the Python ML microservice is unreachable.
 * Maintains the exact same explainability contract and caps pure financial anomalies
 * below HIGH risk so legitimate large transfers are never falsely labelled as coercion.
 */
function runFallbackEngine(payload: AnalysePayload): MLAnalysisResult {
  const ratio = payload.amount / Math.max(payload.user_avg_amount, 100);
  const anomalyIndicators: string[] = [];
  let anomalyScore = 0;

  if (ratio >= 10 || payload.amount >= Math.max(payload.user_max_amount * 4, 100000)) {
    anomalyScore += 28;
    anomalyIndicators.push("Unusually large transaction compared to historical baseline");
  } else if (ratio >= 4 || payload.amount >= Math.max(payload.user_max_amount * 1.5, 50000)) {
    anomalyScore += 16;
    anomalyIndicators.push("Transaction amount is significantly above typical spending");
  }

  if (payload.beneficiary_type === "new") {
    anomalyScore += 14;
    anomalyIndicators.push("New beneficiary");
  }

  if (payload.recent_tx_count >= 5) {
    anomalyScore += 12;
    anomalyIndicators.push("Unusual transaction frequency (multiple recent transfers)");
  } else if (payload.recent_tx_count >= 4) {
    anomalyScore += 6;
    anomalyIndicators.push("Moderately elevated recent transaction activity");
  }

  if (payload.transaction_hour >= 22 || payload.transaction_hour <= 5) {
    anomalyScore += 10;
    anomalyIndicators.push("Unusual transaction timing (late-night hours)");
  }

  const purposeLower = payload.purpose.toLowerCase();
  const flaggedTerms = ["verification", "safe account", "court deposit", "arrest", "clearance", "penalty"];
  if (flaggedTerms.some((t) => purposeLower.includes(t))) {
    anomalyScore += 10;
    anomalyIndicators.push("Transaction purpose matches common impersonation scam phrasing");
  }

  anomalyScore = Math.min(68, anomalyScore);

  const { coercion_score, coercion_indicators, has_strong_coercion } = evaluateCoercionResponses(
    payload.coercion_responses
  );

  let riskScore: number;
  if (has_strong_coercion) {
    riskScore = Math.min(100, Math.max(72, 0.35 * anomalyScore + 0.85 * coercion_score));
  } else if (coercion_score > 0) {
    riskScore = Math.min(84, 0.55 * anomalyScore + 0.55 * coercion_score);
  } else {
    riskScore = Math.min(68, anomalyScore);
  }
  riskScore = Math.round(riskScore * 10) / 10;

  const risk_level: RiskLevel =
    riskScore >= 70 ? "HIGH" : riskScore >= 35 ? "MEDIUM" : "LOW";

  let explanation: string;
  let recommendations: string[];

  if (risk_level === "HIGH" && has_strong_coercion) {
    explanation =
      "Potential Payment Coercion Detected. You reported indicators consistent with psychological manipulation, threats, or impersonation. Government agencies, police, courts, and banks do not require you to transfer money to verify your account or prove your innocence.";
    recommendations = [
      "Pause the payment immediately",
      "Do not share OTPs, UPI PINs, or banking passwords",
      "Contact a trusted family member or friend before acting",
      "Independently verify any claim through official channels",
      "Call India's Cybercrime Helpline 1930 or visit https://cybercrime.gov.in/",
    ];
  } else if (risk_level === "MEDIUM") {
    explanation = `Financial anomaly warning: this transaction is approximately ${Math.round(ratio * 10) / 10}x your typical baseline or differs from normal patterns. No coercion was reported—a large transaction alone is not automatically classified as fraud.`;
    recommendations = [
      "Review the recipient account identifier and invoice carefully",
      "Confirm the payment request through a known official channel",
      "Consider requesting optional verification from a trusted contact",
    ];
  } else {
    explanation =
      "This simulated transaction aligns closely with normal spending behaviour and no coercion indicators were reported.";
    recommendations = [
      "Double-check the recipient name and amount before confirming",
      "Never share your OTP or UPI PIN with anyone",
    ];
  }

  return {
    risk_score: riskScore,
    risk_level,
    anomaly_score: anomalyScore,
    coercion_score,
    anomalies: [...anomalyIndicators, ...coercion_indicators],
    anomaly_indicators: anomalyIndicators,
    coercion_indicators,
    explanation,
    recommendations,
    scoring_source: "fallback_engine",
    model_name: "ExplainableRuleEngine (Python ML service offline fallback)",
    disclaimer:
      "Python ML service was unreachable, so SafePay AI used the transparent backend rule engine.",
  };
}

export async function analyseTransactionWithML(
  payload: AnalysePayload
): Promise<MLAnalysisResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(`${config.mlServiceUrl}/analyse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`ML service responded with status ${response.status}`);
    }
    const data = (await response.json()) as MLAnalysisResult;
    return {
      ...data,
      scoring_source: "ml_service",
    };
  } catch {
    return runFallbackEngine(payload);
  } finally {
    clearTimeout(timeout);
  }
}
