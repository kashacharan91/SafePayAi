import bcrypt from "bcryptjs";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { config } from "../config";
import {
  RiskAssessmentRecord,
  TransactionRecord,
  TransactionStatus,
  TrustedContactRecord,
  UserRecord,
  VerificationRequestRecord,
} from "../types";
import { supabaseAdmin } from "./supabase";

interface LocalDBShape {
  users: UserRecord[];
  transactions: TransactionRecord[];
  risk_assessments: RiskAssessmentRecord[];
  trusted_contacts: TrustedContactRecord[];
  verification_requests: VerificationRequestRecord[];
}

const DATA_DIR = path.resolve(__dirname, "../../data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

function createSeedData(): LocalDBShape {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();
  const demoPasswordHash = bcrypt.hashSync("SafePay@2026", 10);

  return {
    users: [
      {
        id: DEMO_USER_ID,
        name: "Aarav Sharma",
        email: "demo@safepay.ai",
        password_hash: demoPasswordHash,
        phone: "+91-98000-00001",
        typical_avg_amount: 4500,
        typical_max_amount: 25000,
        role: "admin",
        created_at: daysAgo(30),
      },
    ],
    trusted_contacts: [
      {
        id: "10000000-0000-0000-0000-000000000001",
        user_id: DEMO_USER_ID,
        contact_name: "Priya Sharma",
        relationship: "Sister",
        contact_details: "+91-98000-11111 / priya.demo@example.com",
        created_at: daysAgo(25),
      },
      {
        id: "10000000-0000-0000-0000-000000000002",
        user_id: DEMO_USER_ID,
        contact_name: "Rajesh Sharma",
        relationship: "Father",
        contact_details: "+91-98000-22222 / rajesh.demo@example.com",
        created_at: daysAgo(24),
      },
    ],
    transactions: [
      {
        id: "20000000-0000-0000-0000-000000000001",
        user_id: DEMO_USER_ID,
        recipient_name: "Green Basket Groceries",
        recipient_identifier: "greenbasket.demo@upi",
        amount: 2000,
        purpose: "Monthly groceries",
        beneficiary_type: "existing",
        recent_tx_count: 2,
        transaction_hour: 14,
        risk_score: 12,
        risk_level: "LOW",
        status: "completed_simulation",
        is_demo_scenario: true,
        scenario_label: "Scenario 1: Normal Transaction",
        created_at: daysAgo(5),
      },
      {
        id: "20000000-0000-0000-0000-000000000002",
        user_id: DEMO_USER_ID,
        recipient_name: "City Power Utility",
        recipient_identifier: "citypower.demo@bill",
        amount: 3450,
        purpose: "Electricity bill",
        beneficiary_type: "existing",
        recent_tx_count: 1,
        transaction_hour: 11,
        risk_score: 9,
        risk_level: "LOW",
        status: "completed_simulation",
        is_demo_scenario: false,
        scenario_label: null,
        created_at: daysAgo(4),
      },
      {
        id: "20000000-0000-0000-0000-000000000003",
        user_id: DEMO_USER_ID,
        recipient_name: "Apex Electronics Traders",
        recipient_identifier: "apextraders.demo@bank",
        amount: 300000,
        purpose: "Bulk equipment purchase",
        beneficiary_type: "new",
        recent_tx_count: 6,
        transaction_hour: 22,
        risk_score: 54,
        risk_level: "MEDIUM",
        status: "paused",
        is_demo_scenario: true,
        scenario_label: "Scenario 2: Unusual Transaction",
        created_at: daysAgo(3),
      },
      {
        id: "20000000-0000-0000-0000-000000000004",
        user_id: DEMO_USER_ID,
        recipient_name: "CarePlus Pharmacy",
        recipient_identifier: "careplus.demo@upi",
        amount: 1850,
        purpose: "Medical supplies",
        beneficiary_type: "existing",
        recent_tx_count: 2,
        transaction_hour: 16,
        risk_score: 11,
        risk_level: "LOW",
        status: "completed_simulation",
        is_demo_scenario: false,
        scenario_label: null,
        created_at: daysAgo(2),
      },
      {
        id: "20000000-0000-0000-0000-000000000005",
        user_id: DEMO_USER_ID,
        recipient_name: "National Verification Desk (Fictional)",
        recipient_identifier: "verify.hold.demo@bank",
        amount: 500000,
        purpose: "Account verification deposit",
        beneficiary_type: "new",
        recent_tx_count: 5,
        transaction_hour: 23,
        risk_score: 92,
        risk_level: "HIGH",
        status: "paused",
        is_demo_scenario: true,
        scenario_label: "Scenario 3: Possible Digital Arrest Scam",
        created_at: daysAgo(1),
      },
    ],
    risk_assessments: [
      {
        id: "30000000-0000-0000-0000-000000000001",
        transaction_id: "20000000-0000-0000-0000-000000000001",
        anomaly_score: 12,
        coercion_score: 0,
        anomaly_indicators: [],
        coercion_indicators: [],
        coercion_responses: {
          pressure_to_transfer: "no",
          authority_impersonation: "no",
          threat_of_arrest: "no",
          instructed_isolation: "no",
          verification_transfer: "no",
        },
        explanation:
          "This simulated transaction aligns closely with normal spending behaviour and no coercion indicators were reported.",
        recommendations: [
          "Double-check the recipient name and amount before confirming",
          "Never share your OTP or UPI PIN with anyone",
        ],
        scoring_source: "ml_service",
        model_name: "IsolationForest + ExplainableRuleEngine",
        created_at: daysAgo(5),
      },
      {
        id: "30000000-0000-0000-0000-000000000002",
        transaction_id: "20000000-0000-0000-0000-000000000002",
        anomaly_score: 9,
        coercion_score: 0,
        anomaly_indicators: [],
        coercion_indicators: [],
        explanation:
          "Regular utility bill payment to an existing beneficiary during business hours.",
        recommendations: ["Verify bill reference number and proceed safely"],
        scoring_source: "ml_service",
        model_name: "IsolationForest + ExplainableRuleEngine",
        created_at: daysAgo(4),
      },
      {
        id: "30000000-0000-0000-0000-000000000003",
        transaction_id: "20000000-0000-0000-0000-000000000003",
        anomaly_score: 54,
        coercion_score: 0,
        anomaly_indicators: [
          "Unusually large transaction compared to historical baseline",
          "New beneficiary",
          "Unusual transaction frequency (multiple recent transfers)",
          "Unusual transaction timing (late-night hours)",
        ],
        coercion_indicators: [],
        coercion_responses: {
          pressure_to_transfer: "no",
          authority_impersonation: "no",
          threat_of_arrest: "no",
          instructed_isolation: "no",
          verification_transfer: "no",
        },
        explanation:
          "Financial anomaly warning: this transaction deviates significantly from normal patterns for a new beneficiary. No coercion was reported—a large transaction alone is not automatically classified as fraud.",
        recommendations: [
          "Review the recipient account identifier and invoice carefully",
          "Confirm the payment request through a known official channel",
          "Consider requesting optional verification from a trusted contact",
        ],
        scoring_source: "ml_service",
        model_name: "IsolationForest + ExplainableRuleEngine",
        created_at: daysAgo(3),
      },
      {
        id: "30000000-0000-0000-0000-000000000004",
        transaction_id: "20000000-0000-0000-0000-000000000004",
        anomaly_score: 11,
        coercion_score: 0,
        anomaly_indicators: [],
        coercion_indicators: [],
        explanation: "Routine payment to a known pharmacy beneficiary.",
        recommendations: ["Keep the simulated receipt for your records"],
        scoring_source: "ml_service",
        model_name: "IsolationForest + ExplainableRuleEngine",
        created_at: daysAgo(2),
      },
      {
        id: "30000000-0000-0000-0000-000000000005",
        transaction_id: "20000000-0000-0000-0000-000000000005",
        anomaly_score: 58,
        coercion_score: 95,
        anomaly_indicators: [
          "Unusually large transaction compared to historical baseline",
          "New beneficiary",
          "Unusual transaction frequency (multiple recent transfers)",
          "Unusual transaction timing (late-night hours)",
          "Transaction purpose matches common impersonation scam phrasing",
        ],
        coercion_indicators: [
          "User reported external pressure to transfer money",
          "Claimed impersonation by police or government official",
          "Threats of arrest or legal action reported",
          "Instructed not to contact family (isolation tactic)",
          "Asked to transfer money for verification purposes",
        ],
        coercion_responses: {
          pressure_to_transfer: "yes",
          authority_impersonation: "yes",
          threat_of_arrest: "yes",
          instructed_isolation: "yes",
          verification_transfer: "yes",
        },
        explanation:
          "Potential Payment Coercion Detected. You reported indicators consistent with psychological manipulation, threats, or impersonation. Government agencies, police, courts, and banks do not require you to transfer money to verify your account or prove your innocence.",
        recommendations: [
          "Pause the payment immediately",
          "Do not share OTPs, UPI PINs, or banking passwords",
          "Contact a trusted family member or friend before acting",
          "Call India's Cybercrime Helpline 1930 or visit https://cybercrime.gov.in/",
        ],
        scoring_source: "ml_service",
        model_name: "IsolationForest + ExplainableRuleEngine",
        created_at: daysAgo(1),
      },
    ],
    verification_requests: [
      {
        id: "40000000-0000-0000-0000-000000000001",
        transaction_id: "20000000-0000-0000-0000-000000000005",
        user_id: DEMO_USER_ID,
        trusted_contact_id: "10000000-0000-0000-0000-000000000001",
        contact_name: "Priya Sharma",
        transaction_recipient: "National Verification Desk (Fictional)",
        transaction_amount: 500000,
        status: "flagged",
        note: "Demo request: caller threatened arrest if I didn't transfer money.",
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ],
  };
}

function readLocalDB(): LocalDBShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  return JSON.parse(raw) as LocalDBShape;
}

function writeLocalDB(db: LocalDBShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(db, null, 2), "utf8");
}

export const dbMode = config.isSupabaseConfigured && supabaseAdmin ? "supabase" : "local_demo";

export const store = {
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("users")
        .select("*")
        .eq("email", normalized)
        .maybeSingle();
      if (error || !data) return null;
      return data as UserRecord;
    }
    const db = readLocalDB();
    return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async findUserById(id: string): Promise<UserRecord | null> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("users")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) return null;
      return data as UserRecord;
    }
    const db = readLocalDB();
    return db.users.find((u) => u.id === id) || null;
  },

  async createUser(input: {
    id?: string;
    name: string;
    email: string;
    password_hash?: string;
    phone?: string;
  }): Promise<UserRecord> {
    const normalized = input.email.trim().toLowerCase();
    const record: UserRecord = {
      id: input.id || crypto.randomUUID(),
      name: input.name.trim(),
      email: normalized,
      password_hash: input.password_hash,
      phone: input.phone?.trim(),
      typical_avg_amount: 4500,
      typical_max_amount: 25000,
      role: "user",
      created_at: new Date().toISOString(),
    };

    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { password_hash: _ignored, ...supabaseRow } = record;
      const { data, error } = await supabaseAdmin
        .from("users")
        .insert(supabaseRow)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as UserRecord;
    }

    const db = readLocalDB();
    db.users.push(record);
    writeLocalDB(db);
    return record;
  },

  async updateUserProfile(
    id: string,
    updates: { name?: string; phone?: string; typical_avg_amount?: number; typical_max_amount?: number }
  ): Promise<UserRecord | null> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("users")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();
      if (error || !data) return null;
      return data as UserRecord;
    }
    const db = readLocalDB();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates };
    writeLocalDB(db);
    return db.users[idx];
  },

  async createTransactionWithAssessment(
    tx: Omit<TransactionRecord, "id" | "created_at">,
    assessment: Omit<RiskAssessmentRecord, "id" | "transaction_id" | "created_at">
  ): Promise<{ transaction: TransactionRecord; assessment: RiskAssessmentRecord }> {
    const txId = crypto.randomUUID();
    const now = new Date().toISOString();

    const transactionRecord: TransactionRecord = {
      ...tx,
      id: txId,
      created_at: now,
    };
    const assessmentRecord: RiskAssessmentRecord = {
      ...assessment,
      id: crypto.randomUUID(),
      transaction_id: txId,
      created_at: now,
    };

    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { error: txError } = await supabaseAdmin
        .from("transactions")
        .insert(transactionRecord);
      if (txError) throw new Error(txError.message);

      const { error: assessError } = await supabaseAdmin
        .from("risk_assessments")
        .insert(assessmentRecord);
      if (assessError) throw new Error(assessError.message);

      return { transaction: transactionRecord, assessment: assessmentRecord };
    }

    const db = readLocalDB();
    db.transactions.unshift(transactionRecord);
    db.risk_assessments.unshift(assessmentRecord);
    writeLocalDB(db);
    return { transaction: transactionRecord, assessment: assessmentRecord };
  },

  async getTransactionsByUser(
    userId: string
  ): Promise<Array<TransactionRecord & { risk_assessment: RiskAssessmentRecord | null }>> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data: txs, error } = await supabaseAdmin
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error || !txs) return [];

      const txIds = txs.map((t) => t.id);
      const { data: assessments } = txIds.length
        ? await supabaseAdmin
            .from("risk_assessments")
            .select("*")
            .in("transaction_id", txIds)
        : { data: [] };

      const map = new Map<string, RiskAssessmentRecord>();
      (assessments || []).forEach((a) => map.set(a.transaction_id, a as RiskAssessmentRecord));

      return txs.map((t) => ({
        ...(t as TransactionRecord),
        risk_assessment: map.get(t.id) || null,
      }));
    }

    const db = readLocalDB();
    const txs = db.transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return txs.map((t) => ({
      ...t,
      risk_assessment:
        db.risk_assessments.find((a) => a.transaction_id === t.id) || null,
    }));
  },

  async getTransactionById(
    id: string,
    userId: string
  ): Promise<(TransactionRecord & { risk_assessment: RiskAssessmentRecord | null }) | null> {
    const list = await this.getTransactionsByUser(userId);
    return list.find((t) => t.id === id) || null;
  },

  async updateTransactionStatus(
    id: string,
    userId: string,
    status: TransactionStatus
  ): Promise<TransactionRecord | null> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("transactions")
        .update({ status })
        .eq("id", id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error || !data) return null;
      return data as TransactionRecord;
    }
    const db = readLocalDB();
    const idx = db.transactions.findIndex((t) => t.id === id && t.user_id === userId);
    if (idx === -1) return null;
    db.transactions[idx].status = status;
    writeLocalDB(db);
    return db.transactions[idx];
  },

  async getTrustedContacts(userId: string): Promise<TrustedContactRecord[]> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("trusted_contacts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return data as TrustedContactRecord[];
    }
    const db = readLocalDB();
    return db.trusted_contacts
      .filter((c) => c.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async addTrustedContact(
    input: Omit<TrustedContactRecord, "id" | "created_at">
  ): Promise<TrustedContactRecord> {
    const record: TrustedContactRecord = {
      ...input,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("trusted_contacts")
        .insert(record)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as TrustedContactRecord;
    }
    const db = readLocalDB();
    db.trusted_contacts.unshift(record);
    writeLocalDB(db);
    return record;
  },

  async deleteTrustedContact(id: string, userId: string): Promise<boolean> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { error } = await supabaseAdmin
        .from("trusted_contacts")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      return !error;
    }
    const db = readLocalDB();
    const before = db.trusted_contacts.length;
    db.trusted_contacts = db.trusted_contacts.filter(
      (c) => !(c.id === id && c.user_id === userId)
    );
    if (db.trusted_contacts.length === before) return false;
    writeLocalDB(db);
    return true;
  },

  async getVerificationRequests(userId: string): Promise<VerificationRequestRecord[]> {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("verification_requests")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return data as VerificationRequestRecord[];
    }
    const db = readLocalDB();
    return db.verification_requests
      .filter((r) => r.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async createVerificationRequest(
    input: Omit<VerificationRequestRecord, "id" | "created_at" | "updated_at">
  ): Promise<VerificationRequestRecord> {
    const now = new Date().toISOString();
    const record: VerificationRequestRecord = {
      ...input,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };

    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { contact_name: _cn, transaction_recipient: _tr, transaction_amount: _ta, ...dbRow } = record;
      const { data, error } = await supabaseAdmin
        .from("verification_requests")
        .insert(dbRow)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return { ...data, contact_name: record.contact_name, transaction_recipient: record.transaction_recipient, transaction_amount: record.transaction_amount } as VerificationRequestRecord;
    }

    const db = readLocalDB();
    db.verification_requests.unshift(record);
    writeLocalDB(db);
    return record;
  },

  async updateVerificationRequestStatus(
    id: string,
    userId: string,
    status: "pending" | "approved" | "flagged" | "cancelled"
  ): Promise<VerificationRequestRecord | null> {
    const updatedAt = new Date().toISOString();
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from("verification_requests")
        .update({ status, updated_at: updatedAt })
        .eq("id", id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error || !data) return null;
      return data as VerificationRequestRecord;
    }
    const db = readLocalDB();
    const idx = db.verification_requests.findIndex(
      (r) => r.id === id && r.user_id === userId
    );
    if (idx === -1) return null;
    db.verification_requests[idx].status = status;
    db.verification_requests[idx].updated_at = updatedAt;
    writeLocalDB(db);
    return db.verification_requests[idx];
  },

  async getAllTransactionsForAnalytics(): Promise<
    Array<TransactionRecord & { risk_assessment: RiskAssessmentRecord | null }>
  > {
    if (supabaseAdmin && config.isSupabaseConfigured) {
      const { data: txs, error } = await supabaseAdmin
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error || !txs) return [];
      const txIds = txs.map((t) => t.id);
      const { data: assessments } = txIds.length
        ? await supabaseAdmin
            .from("risk_assessments")
            .select("*")
            .in("transaction_id", txIds)
        : { data: [] };
      const map = new Map<string, RiskAssessmentRecord>();
      (assessments || []).forEach((a) => map.set(a.transaction_id, a as RiskAssessmentRecord));
      return txs.map((t) => ({
        ...(t as TransactionRecord),
        risk_assessment: map.get(t.id) || null,
      }));
    }

    const db = readLocalDB();
    return db.transactions
      .slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((t) => ({
        ...t,
        risk_assessment:
          db.risk_assessments.find((a) => a.transaction_id === t.id) || null,
      }));
  },
};
