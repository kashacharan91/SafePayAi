import { Router } from "express";
import { z } from "zod";
import { store } from "../db/store";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { eventHub } from "../services/eventHub";
import { analyseTransactionWithML } from "../services/mlClient";

const router = Router();

const coercionAnswerEnum = z.enum(["yes", "no", "not_sure"]);

const analyseSchema = z.object({
  recipient_name: z.string().trim().min(2, "Recipient name is required").max(120),
  recipient_identifier: z
    .string()
    .trim()
    .min(3, "Recipient account identifier is required")
    .max(120),
  amount: z.number().positive("Amount must be greater than 0").max(100000000),
  purpose: z.string().trim().min(2, "Transaction purpose is required").max(200),
  beneficiary_type: z.enum(["new", "existing"]),
  recent_tx_count: z.number().int().min(0).max(100).default(1),
  transaction_hour: z.number().int().min(0).max(23).optional(),
  is_demo_scenario: z.boolean().optional(),
  scenario_label: z.string().max(120).optional(),
  coercion_responses: z
    .object({
      pressure_to_transfer: coercionAnswerEnum.optional(),
      authority_impersonation: coercionAnswerEnum.optional(),
      threat_of_arrest: coercionAnswerEnum.optional(),
      instructed_isolation: coercionAnswerEnum.optional(),
      verification_transfer: coercionAnswerEnum.optional(),
    })
    .optional(),
});

const statusSchema = z.object({
  status: z.enum([
    "analysed",
    "paused",
    "cancelled",
    "verification_requested",
    "completed_simulation",
  ]),
});

router.post("/analyse", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = analyseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid transaction data." });
    return;
  }

  try {
    const userId = req.user!.id;
    const user = await store.findUserById(userId);
    const txHour =
      parsed.data.transaction_hour !== undefined
        ? parsed.data.transaction_hour
        : new Date().getHours();

    const mlResult = await analyseTransactionWithML({
      amount: parsed.data.amount,
      beneficiary_type: parsed.data.beneficiary_type,
      recent_tx_count: parsed.data.recent_tx_count,
      transaction_hour: txHour,
      user_avg_amount: user?.typical_avg_amount ?? 4500,
      user_max_amount: user?.typical_max_amount ?? 25000,
      purpose: parsed.data.purpose,
      coercion_responses: parsed.data.coercion_responses,
    });

    const initialStatus =
      mlResult.risk_level === "HIGH" ? "paused" : "analysed";

    const { transaction, assessment } = await store.createTransactionWithAssessment(
      {
        user_id: userId,
        recipient_name: parsed.data.recipient_name,
        recipient_identifier: parsed.data.recipient_identifier,
        amount: parsed.data.amount,
        purpose: parsed.data.purpose,
        beneficiary_type: parsed.data.beneficiary_type,
        recent_tx_count: parsed.data.recent_tx_count,
        transaction_hour: txHour,
        risk_score: mlResult.risk_score,
        risk_level: mlResult.risk_level,
        status: initialStatus,
        is_demo_scenario: Boolean(parsed.data.is_demo_scenario),
        scenario_label: parsed.data.scenario_label || null,
      },
      {
        anomaly_score: mlResult.anomaly_score,
        coercion_score: mlResult.coercion_score,
        anomaly_indicators: mlResult.anomaly_indicators,
        coercion_indicators: mlResult.coercion_indicators,
        coercion_responses: parsed.data.coercion_responses || {},
        explanation: mlResult.explanation,
        recommendations: mlResult.recommendations,
        scoring_source: mlResult.scoring_source,
        model_name: mlResult.model_name,
      }
    );

    // Emit real-time alert to all connected browser tabs for this user
    if (mlResult.risk_level === "HIGH") {
      eventHub.emitAlert({
        user_id: userId,
        type: "coercion_alert",
        severity: "critical",
        title: "URGENT: Potential Payment Coercion Detected",
        message: `₹${Number(transaction.amount).toLocaleString("en-IN")} to ${transaction.recipient_name} scored ${Math.round(transaction.risk_score)}/100 (HIGH). Pause and verify before proceeding.`,
        transaction_id: transaction.id,
        recipient_name: transaction.recipient_name,
        amount: Number(transaction.amount),
        risk_score: transaction.risk_score,
        risk_level: transaction.risk_level,
      });
    } else if (mlResult.risk_level === "MEDIUM") {
      eventHub.emitAlert({
        user_id: userId,
        type: "transaction_analysed",
        severity: "warning",
        title: "Financial Anomaly Warning",
        message: `₹${Number(transaction.amount).toLocaleString("en-IN")} to ${transaction.recipient_name} scored ${Math.round(transaction.risk_score)}/100 (MEDIUM). Review details before confirming.`,
        transaction_id: transaction.id,
        recipient_name: transaction.recipient_name,
        amount: Number(transaction.amount),
        risk_score: transaction.risk_score,
        risk_level: transaction.risk_level,
      });
    } else {
      eventHub.emitAlert({
        user_id: userId,
        type: "transaction_analysed",
        severity: "success",
        title: "Payment Check Passed",
        message: `₹${Number(transaction.amount).toLocaleString("en-IN")} to ${transaction.recipient_name} appears safe (${Math.round(transaction.risk_score)}/100).`,
        transaction_id: transaction.id,
        recipient_name: transaction.recipient_name,
        amount: Number(transaction.amount),
        risk_score: transaction.risk_score,
        risk_level: transaction.risk_level,
      });
    }

    res.status(201).json({
      transaction,
      risk_assessment: assessment,
      analysis: mlResult,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Transaction analysis failed.";
    res.status(500).json({ error: message });
  }
});

router.get("/history", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const transactions = await store.getTransactionsByUser(req.user!.id);
    res.json({ transactions });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load transaction history.";
    res.status(500).json({ error: message });
  }
});

router.get("/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  const tx = await store.getTransactionById(req.params.id, req.user!.id);
  if (!tx) {
    res.status(404).json({ error: "Transaction not found." });
    return;
  }
  res.json({ transaction: tx });
});

router.patch("/:id/status", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid transaction status." });
    return;
  }

  const updated = await store.updateTransactionStatus(
    req.params.id,
    req.user!.id,
    parsed.data.status
  );
  if (!updated) {
    res.status(404).json({ error: "Transaction not found." });
    return;
  }

  eventHub.emitAlert({
    user_id: req.user!.id,
    type: "transaction_status_updated",
    severity: parsed.data.status === "paused" || parsed.data.status === "cancelled" ? "warning" : "info",
    title: "Transaction Status Updated",
    message: `${updated.recipient_name} (₹${Number(updated.amount).toLocaleString("en-IN")}) marked as ${parsed.data.status.replace(/_/g, " ")}.`,
    transaction_id: updated.id,
    recipient_name: updated.recipient_name,
    amount: Number(updated.amount),
    risk_score: updated.risk_score,
    risk_level: updated.risk_level,
  });

  res.json({ transaction: updated });
});

export default router;
