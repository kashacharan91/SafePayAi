import { CoercionResponses } from "./types";

export interface DemoScenario {
  id: string;
  label: string;
  shortTitle: string;
  badge: string;
  expectedLevel: "LOW" | "MEDIUM" | "HIGH";
  description: string;
  form: {
    recipient_name: string;
    recipient_identifier: string;
    amount: string;
    purpose: string;
    beneficiary_type: "new" | "existing";
    recent_tx_count: string;
    transaction_hour: string;
  };
  coercion: Required<CoercionResponses>;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "scenario-1",
    label: "Scenario 1: Normal Transaction",
    shortTitle: "Normal Payment",
    badge: "Expected: Low Risk",
    expectedLevel: "LOW",
    description: "₹2,000 to an existing grocery beneficiary during normal hours with no pressure.",
    form: {
      recipient_name: "Green Basket Groceries",
      recipient_identifier: "greenbasket.demo@upi",
      amount: "2000",
      purpose: "Monthly groceries",
      beneficiary_type: "existing",
      recent_tx_count: "2",
      transaction_hour: "14",
    },
    coercion: {
      pressure_to_transfer: "no",
      authority_impersonation: "no",
      threat_of_arrest: "no",
      instructed_isolation: "no",
      verification_transfer: "no",
    },
  },
  {
    id: "scenario-2",
    label: "Scenario 2: Unusual Transaction",
    shortTitle: "Unusual Transfer",
    badge: "Expected: Anomaly Warning",
    expectedLevel: "MEDIUM",
    description:
      "₹3,00,000 late-night transfer to a new beneficiary with elevated frequency—no coercion reported.",
    form: {
      recipient_name: "Apex Electronics Traders",
      recipient_identifier: "apextraders.demo@bank",
      amount: "300000",
      purpose: "Bulk equipment purchase",
      beneficiary_type: "new",
      recent_tx_count: "6",
      transaction_hour: "22",
    },
    coercion: {
      pressure_to_transfer: "no",
      authority_impersonation: "no",
      threat_of_arrest: "no",
      instructed_isolation: "no",
      verification_transfer: "no",
    },
  },
  {
    id: "scenario-3",
    label: "Scenario 3: Possible Digital Arrest Scam",
    shortTitle: "Digital Arrest Scam",
    badge: "Expected: High-Priority Warning",
    expectedLevel: "HIGH",
    description:
      "₹5,00,000 to a new beneficiary after threats from someone impersonating a police officer urging secrecy.",
    form: {
      recipient_name: "National Verification Desk (Fictional)",
      recipient_identifier: "verify.hold.demo@bank",
      amount: "500000",
      purpose: "Account verification deposit",
      beneficiary_type: "new",
      recent_tx_count: "5",
      transaction_hour: "23",
    },
    coercion: {
      pressure_to_transfer: "yes",
      authority_impersonation: "yes",
      threat_of_arrest: "yes",
      instructed_isolation: "yes",
      verification_transfer: "yes",
    },
  },
];

export const COERCION_QUESTIONS: Array<{
  key: keyof CoercionResponses;
  title: string;
  helper: string;
}> = [
  {
    key: "pressure_to_transfer",
    title: "Is someone pressuring you to transfer money?",
    helper: "Urgent deadlines, shouting, or insisting you must stay on the call.",
  },
  {
    key: "authority_impersonation",
    title: "Has anyone claiming to be a police officer or government official contacted you?",
    helper: "For example, someone claiming to be from Police, CBI, Customs, Court, or RBI.",
  },
  {
    key: "threat_of_arrest",
    title: "Has anyone threatened you with arrest or legal action?",
    helper: "Claims of warrants, 'digital arrest', frozen accounts, or criminal charges.",
  },
  {
    key: "instructed_isolation",
    title: "Has anyone instructed you not to tell your family?",
    helper: "Asking you to keep the call secret, stay alone, or not consult relatives.",
  },
  {
    key: "verification_transfer",
    title: "Are you being asked to transfer money for verification purposes?",
    helper: "Promises that money sent to a 'safe' or 'verification' account will be refunded.",
  },
];
