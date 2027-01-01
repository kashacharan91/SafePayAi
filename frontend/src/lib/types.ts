export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type CoercionAnswer = "yes" | "no" | "not_sure";
export type TransactionStatus =
  | "analysed"
  | "paused"
  | "cancelled"
  | "verification_requested"
  | "completed_simulation";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  typical_avg_amount: number;
  typical_max_amount: number;
  role: "user" | "admin";
  created_at: string;
}

export interface CoercionResponses {
  pressure_to_transfer?: CoercionAnswer;
  authority_impersonation?: CoercionAnswer;
  threat_of_arrest?: CoercionAnswer;
  instructed_isolation?: CoercionAnswer;
  verification_transfer?: CoercionAnswer;
}

export interface RiskAssessment {
  id: string;
  transaction_id: string;
  anomaly_score: number;
  coercion_score: number;
  anomaly_indicators: string[];
  coercion_indicators: string[];
  coercion_responses?: CoercionResponses;
  explanation: string;
  recommendations: string[];
  scoring_source: "ml_service" | "fallback_engine";
  model_name: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  recipient_name: string;
  recipient_identifier: string;
  amount: number;
  purpose: string;
  beneficiary_type: "new" | "existing";
  recent_tx_count: number;
  transaction_hour: number;
  risk_score: number;
  risk_level: RiskLevel;
  status: TransactionStatus;
  is_demo_scenario?: boolean;
  scenario_label?: string | null;
  created_at: string;
  risk_assessment?: RiskAssessment | null;
}

export interface TrustedContact {
  id: string;
  user_id: string;
  contact_name: string;
  relationship: string;
  contact_details: string;
  created_at: string;
}

export interface VerificationRequest {
  id: string;
  transaction_id: string;
  user_id: string;
  trusted_contact_id: string;
  contact_name?: string;
  transaction_recipient?: string;
  transaction_amount?: number;
  status: "pending" | "approved" | "flagged" | "cancelled";
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsResponse {
  summary: {
    total_transactions: number;
    safe_transactions: number;
    suspicious_transactions: number;
    high_risk_transactions: number;
    total_simulated_volume: number;
    average_risk_score: number;
  };
  risk_distribution: Array<{ name: string; value: number; color: string }>;
  activity_trend: Array<{
    date: string;
    total: number;
    safe: number;
    medium: number;
    high: number;
    volume: number;
  }>;
  common_anomalies: Array<{ name: string; count: number }>;
  demo_performance: {
    scenarios: Array<{
      scenario: string;
      expected_level: string;
      detected_level: string;
      risk_score: number | null;
      passed: boolean;
    }>;
    evaluated: number;
    passed: number;
    accuracy_percent: number;
  };
  recent_transactions: Transaction[];
  data_notice: string;
}

export interface EmergencyGuidance {
  helpline: {
    name: string;
    number: string;
    availability: string;
    description: string;
  };
  portal: {
    name: string;
    url: string;
    description: string;
  };
  immediateSteps: Array<{ step: number; title: string; detail: string }>;
  neverShare: string[];
  redFlags: string[];
  disclaimer: string;
}

export type AlertSeverity = "info" | "success" | "warning" | "critical";
export type AlertEventType =
  | "transaction_analysed"
  | "transaction_status_updated"
  | "verification_requested"
  | "verification_updated"
  | "coercion_alert"
  | "system";

export interface LiveNotification {
  id: string;
  user_id: string;
  type: AlertEventType;
  severity: AlertSeverity;
  title: string;
  message: string;
  transaction_id?: string;
  recipient_name?: string;
  amount?: number;
  risk_score?: number;
  risk_level?: RiskLevel;
  read: boolean;
  created_at: string;
}
