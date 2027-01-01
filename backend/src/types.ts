export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type CoercionAnswer = "yes" | "no" | "not_sure";
export type TransactionStatus =
  | "analysed"
  | "paused"
  | "cancelled"
  | "verification_requested"
  | "completed_simulation";

export interface CoercionResponses {
  pressure_to_transfer?: CoercionAnswer;
  authority_impersonation?: CoercionAnswer;
  threat_of_arrest?: CoercionAnswer;
  instructed_isolation?: CoercionAnswer;
  verification_transfer?: CoercionAnswer;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash?: string;
  phone?: string;
  typical_avg_amount: number;
  typical_max_amount: number;
  role: "user" | "admin";
  created_at: string;
}

export interface TransactionRecord {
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
}

export interface RiskAssessmentRecord {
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

export interface TrustedContactRecord {
  id: string;
  user_id: string;
  contact_name: string;
  relationship: string;
  contact_details: string;
  created_at: string;
}

export interface VerificationRequestRecord {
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

export interface MLAnalysisResult {
  risk_score: number;
  risk_level: RiskLevel;
  anomaly_score: number;
  isolation_forest_score?: number;
  isolation_forest_outlier?: boolean;
  coercion_score: number;
  anomalies: string[];
  anomaly_indicators: string[];
  coercion_indicators: string[];
  explanation: string;
  recommendations: string[];
  scoring_source: "ml_service" | "fallback_engine";
  model_name: string;
  disclaimer?: string;
}
