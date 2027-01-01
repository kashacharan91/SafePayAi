"""
SafePay AI - Explainable Risk Scoring Engine
Combines Scikit-learn Isolation Forest anomaly detection with transparent
financial pattern checks and user-reported psychological coercion signals.

Key design principle:
A large transaction alone MUST NOT automatically be classified as fraud or
coercion. Financial anomalies and coercion evidence are scored separately
and explained transparently.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any, Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "sample_dataset.csv")
MODEL_DIR = os.path.join(BASE_DIR, "model")
MODEL_PATH = os.path.join(MODEL_DIR, "isolation_forest.joblib")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.joblib")

FEATURE_COLUMNS = [
    "amount",
    "beneficiary_is_new",
    "recent_tx_count",
    "transaction_hour",
    "amount_ratio_to_avg",
]

COERCION_QUESTION_META: Dict[str, Tuple[str, int, int]] = {
    # key: (human-readable indicator label, yes_weight, not_sure_weight)
    "pressure_to_transfer": (
        "User reported external pressure to transfer money",
        24,
        10,
    ),
    "authority_impersonation": (
        "Claimed impersonation by police or government official",
        26,
        12,
    ),
    "threat_of_arrest": (
        "Threats of arrest or legal action reported",
        26,
        12,
    ),
    "instructed_isolation": (
        "Instructed not to contact family (isolation tactic)",
        22,
        10,
    ),
    "verification_transfer": (
        "Asked to transfer money for verification purposes",
        20,
        9,
    ),
}


@dataclass
class TransactionInput:
    amount: float
    beneficiary_type: str  # "new" or "existing"
    recent_tx_count: int
    transaction_hour: int
    user_avg_amount: float = 4500.0
    user_max_amount: float = 25000.0
    purpose: str = ""
    coercion_responses: Dict[str, str] | None = None


class SafePayRiskEngine:
    def __init__(self) -> None:
        self.model: IsolationForest | None = None
        self.scaler: StandardScaler | None = None
        self.is_trained: bool = False
        self._load_or_train()

    def _load_or_train(self) -> None:
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                self.scaler = joblib.load(SCALER_PATH)
                self.is_trained = True
                return
            except Exception:
                pass
        self.train_from_csv(save_artifacts=True)

    def train_from_csv(self, save_artifacts: bool = True) -> Dict[str, Any]:
        if not os.path.exists(DATA_PATH):
            raise FileNotFoundError(f"Training dataset not found at {DATA_PATH}")

        df = pd.read_csv(DATA_PATH)
        # Train Isolation Forest on the full feature distribution with known contamination ratio
        features = df[FEATURE_COLUMNS].astype(float)

        scaler = StandardScaler()
        x_scaled = scaler.fit_transform(features)

        model = IsolationForest(
            n_estimators=150,
            contamination=0.20,
            random_state=42,
        )
        model.fit(x_scaled)

        self.model = model
        self.scaler = scaler
        self.is_trained = True

        if save_artifacts:
            os.makedirs(MODEL_DIR, exist_ok=True)
            joblib.dump(model, MODEL_PATH)
            joblib.dump(scaler, SCALER_PATH)

        return {
            "samples": len(df),
            "features": FEATURE_COLUMNS,
            "contamination": 0.20,
        }

    def _compute_isolation_forest_score(
        self,
        amount: float,
        is_new: int,
        recent_tx_count: int,
        transaction_hour: int,
        ratio_to_avg: float,
    ) -> Tuple[float, bool]:
        """Returns (normalized anomaly score 0..100, is_outlier)."""
        if not self.is_trained or self.model is None or self.scaler is None:
            return 0.0, False

        row = pd.DataFrame(
            [
                {
                    "amount": float(amount),
                    "beneficiary_is_new": float(is_new),
                    "recent_tx_count": float(recent_tx_count),
                    "transaction_hour": float(transaction_hour),
                    "amount_ratio_to_avg": float(ratio_to_avg),
                }
            ]
        )
        scaled = self.scaler.transform(row)
        raw_decision = float(self.model.decision_function(scaled)[0])
        is_outlier = int(self.model.predict(scaled)[0]) == -1

        # Map decision_function (roughly -0.25 .. +0.20) to 0..100 where higher = more anomalous
        normalized = (0.15 - raw_decision) / 0.35 * 100.0
        normalized = max(0.0, min(100.0, normalized))
        return round(normalized, 2), is_outlier

    @staticmethod
    def _evaluate_financial_indicators(tx: TransactionInput, ratio_to_avg: float) -> Tuple[float, List[str]]:
        rule_points = 0.0
        indicators: List[str] = []

        if ratio_to_avg >= 10 or tx.amount >= max(tx.user_max_amount * 4, 100000):
            rule_points += 24
            indicators.append("Unusually large transaction compared to historical baseline")
        elif ratio_to_avg >= 4 or tx.amount >= max(tx.user_max_amount * 1.5, 50000):
            rule_points += 14
            indicators.append("Transaction amount is significantly above typical spending")

        if tx.beneficiary_type.lower() == "new":
            rule_points += 14
            indicators.append("New beneficiary")

        if tx.recent_tx_count >= 5:
            rule_points += 12
            indicators.append("Unusual transaction frequency (multiple recent transfers)")
        elif tx.recent_tx_count >= 4:
            rule_points += 6
            indicators.append("Moderately elevated recent transaction activity")

        if tx.transaction_hour >= 22 or tx.transaction_hour <= 5:
            rule_points += 10
            indicators.append("Unusual transaction timing (late-night hours)")

        purpose_lower = (tx.purpose or "").lower()
        suspicious_purpose_terms = ["verification", "safe account", "court deposit", "arrest", "clearance", "penalty hold"]
        if any(term in purpose_lower for term in suspicious_purpose_terms):
            rule_points += 10
            indicators.append("Transaction purpose matches common impersonation scam phrasing")

        return min(68.0, rule_points), indicators

    @staticmethod
    def _evaluate_coercion(responses: Dict[str, str] | None) -> Tuple[float, List[str], bool]:
        if not responses:
            return 0.0, [], False

        score = 0.0
        indicators: List[str] = []
        strong_yes_count = 0

        for key, (label, yes_w, unsure_w) in COERCION_QUESTION_META.items():
            answer = str(responses.get(key, "no")).strip().lower()
            if answer == "yes":
                score += yes_w
                strong_yes_count += 1
                indicators.append(label)
            elif answer in ("not_sure", "not sure", "unsure"):
                score += unsure_w
                indicators.append(f"Uncertain response: {label.lower()}")

        has_strong_coercion = strong_yes_count >= 1
        return round(min(100.0, score), 2), indicators, has_strong_coercion

    def analyse(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        amount = float(payload.get("amount", 0))
        if amount <= 0:
            raise ValueError("Transaction amount must be greater than zero.")

        beneficiary_type = str(payload.get("beneficiary_type", "existing")).lower()
        if beneficiary_type not in ("new", "existing"):
            beneficiary_type = "new" if bool(payload.get("is_new_beneficiary")) else "existing"

        recent_tx_count = int(payload.get("recent_tx_count", 1))
        transaction_hour = int(payload.get("transaction_hour", 12)) % 24
        user_avg_amount = max(float(payload.get("user_avg_amount", 4500.0)), 100.0)
        user_max_amount = max(float(payload.get("user_max_amount", 25000.0)), user_avg_amount)
        purpose = str(payload.get("purpose", ""))
        coercion_responses = payload.get("coercion_responses") or {}

        tx = TransactionInput(
            amount=amount,
            beneficiary_type=beneficiary_type,
            recent_tx_count=recent_tx_count,
            transaction_hour=transaction_hour,
            user_avg_amount=user_avg_amount,
            user_max_amount=user_max_amount,
            purpose=purpose,
            coercion_responses=coercion_responses,
        )

        ratio_to_avg = round(tx.amount / tx.user_avg_amount, 2)
        is_new = 1 if tx.beneficiary_type == "new" else 0

        if_score, is_outlier = self._compute_isolation_forest_score(
            amount=tx.amount,
            is_new=is_new,
            recent_tx_count=tx.recent_tx_count,
            transaction_hour=tx.transaction_hour,
            ratio_to_avg=ratio_to_avg,
        )
        rule_anomaly_score, anomaly_indicators = self._evaluate_financial_indicators(tx, ratio_to_avg)

        if is_outlier and "Statistically unusual pattern detected by Isolation Forest" not in anomaly_indicators:
            anomaly_indicators.append("Statistically unusual pattern detected by Isolation Forest")

        # Cap pure financial anomaly score below HIGH risk unless coercion signals exist
        # (A large legitimate transaction alone must not be auto-classified as fraud/coercion.)
        blended_anomaly_score = round(min(72.0, 0.55 * rule_anomaly_score + 0.45 * if_score), 2)

        coercion_score, coercion_indicators, has_strong_coercion = self._evaluate_coercion(
            tx.coercion_responses
        )

        # Combine transparently
        if has_strong_coercion:
            # Coercion signals escalate priority immediately
            combined_score = min(100.0, max(72.0, 0.35 * blended_anomaly_score + 0.85 * coercion_score))
        elif coercion_score > 0:
            # "Not sure" responses elevate caution
            combined_score = min(84.0, 0.55 * blended_anomaly_score + 0.55 * coercion_score)
        else:
            # Pure financial anomaly without reported coercion stays capped in LOW/MEDIUM
            combined_score = min(69.0, blended_anomaly_score)

        risk_score = round(combined_score, 1)

        if risk_score >= 70:
            risk_level = "HIGH"
        elif risk_score >= 35:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        explanation, recommendations = self._build_explanation_and_recommendations(
            risk_level=risk_level,
            anomaly_indicators=anomaly_indicators,
            coercion_indicators=coercion_indicators,
            has_strong_coercion=has_strong_coercion,
            ratio_to_avg=ratio_to_avg,
        )

        combined_anomalies = anomaly_indicators + coercion_indicators

        return {
            "risk_score": risk_score,
            "risk_level": risk_level,
            "anomaly_score": blended_anomaly_score,
            "isolation_forest_score": if_score,
            "isolation_forest_outlier": is_outlier,
            "coercion_score": coercion_score,
            "anomalies": combined_anomalies,
            "anomaly_indicators": anomaly_indicators,
            "coercion_indicators": coercion_indicators,
            "explanation": explanation,
            "recommendations": recommendations,
            "scoring_source": "ml_service",
            "model_name": "IsolationForest + ExplainableRuleEngine",
            "feature_summary": {
                "amount": tx.amount,
                "amount_ratio_to_avg": ratio_to_avg,
                "beneficiary_type": tx.beneficiary_type,
                "recent_tx_count": tx.recent_tx_count,
                "transaction_hour": tx.transaction_hour,
            },
            "disclaimer": (
                "Illustrative risk score for simulated transactions only. "
                "SafePay AI does not guarantee fraud detection and never automatically blocks legitimate payments."
            ),
        }

    @staticmethod
    def _build_explanation_and_recommendations(
        risk_level: str,
        anomaly_indicators: List[str],
        coercion_indicators: List[str],
        has_strong_coercion: bool,
        ratio_to_avg: float,
    ) -> Tuple[str, List[str]]:
        if risk_level == "HIGH" and has_strong_coercion:
            explanation = (
                "Potential Payment Coercion Detected. You reported indicators consistent with "
                "psychological manipulation, threats, or impersonation. Government agencies, police, "
                "courts, and banks do not require you to transfer money to verify your account or prove "
                "your innocence."
            )
            recommendations = [
                "Pause the payment immediately",
                "Do not share OTPs, UPI PINs, or banking passwords",
                "Contact a trusted family member or friend before acting",
                "Independently verify any claim through official channels",
                "Call India's Cybercrime Helpline 1930 or visit https://cybercrime.gov.in/",
            ]
        elif risk_level == "HIGH":
            explanation = (
                "Elevated risk detected combining unusual transaction patterns and uncertain safety responses. "
                "Pause and verify the request before sending money."
            )
            recommendations = [
                "Pause the payment and take a moment to review",
                "Contact a trusted person to double-check the request",
                "Confirm the recipient identity through an independent phone call",
                "Review SafePay AI emergency safety guidance",
            ]
        elif risk_level == "MEDIUM":
            if coercion_indicators:
                explanation = (
                    "Moderate risk detected due to unusual transaction traits or uncertain safety responses. "
                    "Please verify both the recipient and the reason for urgency."
                )
            else:
                explanation = (
                    f"Financial anomaly warning: this transaction is approximately {ratio_to_avg}x your typical "
                    "baseline or differs from normal patterns. No coercion was reported—a large transaction alone "
                    "is not automatically classified as fraud."
                )
            recommendations = [
                "Review the recipient account identifier and invoice carefully",
                "Confirm the payment request through a known official channel",
                "Consider requesting optional verification from a trusted contact",
            ]
        else:
            explanation = (
                "This simulated transaction aligns closely with normal spending behaviour and no coercion "
                "indicators were reported."
            )
            recommendations = [
                "Double-check the recipient name and amount before confirming",
                "Never share your OTP or UPI PIN with anyone",
            ]

        return explanation, recommendations


engine_instance = SafePayRiskEngine()
