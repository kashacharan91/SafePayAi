import { Router } from "express";
import { z } from "zod";
import { store } from "../db/store";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { eventHub } from "../services/eventHub";

const router = Router();

const contactSchema = z.object({
  contact_name: z.string().trim().min(2, "Contact name is required").max(80),
  relationship: z.string().trim().min(2).max(50).default("Family Member"),
  contact_details: z
    .string()
    .trim()
    .min(5, "Enter a phone number or email address")
    .max(120),
});

const verificationRequestSchema = z.object({
  transaction_id: z.string().min(1, "Transaction ID is required"),
  trusted_contact_id: z.string().min(1, "Trusted contact is required"),
  note: z.string().trim().max(300).optional(),
});

const verificationStatusSchema = z.object({
  status: z.enum(["pending", "approved", "flagged", "cancelled"]),
});

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const contacts = await store.getTrustedContacts(req.user!.id);
  const requests = await store.getVerificationRequests(req.user!.id);
  res.json({ contacts, verification_requests: requests });
});

router.post("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid contact details." });
    return;
  }

  try {
    const contact = await store.addTrustedContact({
      user_id: req.user!.id,
      contact_name: parsed.data.contact_name,
      relationship: parsed.data.relationship,
      contact_details: parsed.data.contact_details,
    });
    res.status(201).json({ contact });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add trusted contact.";
    res.status(500).json({ error: message });
  }
});

router.delete("/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  const deleted = await store.deleteTrustedContact(req.params.id, req.user!.id);
  if (!deleted) {
    res.status(404).json({ error: "Trusted contact not found." });
    return;
  }
  res.json({ message: "Trusted contact removed." });
});

router.post(
  "/verification-requests",
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    const parsed = verificationRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid request payload." });
      return;
    }

    const userId = req.user!.id;
    const contacts = await store.getTrustedContacts(userId);
    const contact = contacts.find((c) => c.id === parsed.data.trusted_contact_id);
    if (!contact) {
      res.status(404).json({ error: "Trusted contact not found." });
      return;
    }

    const tx = await store.getTransactionById(parsed.data.transaction_id, userId);
    if (!tx) {
      res.status(404).json({ error: "Transaction not found." });
      return;
    }

    const requestRecord = await store.createVerificationRequest({
      transaction_id: tx.id,
      user_id: userId,
      trusted_contact_id: contact.id,
      contact_name: contact.contact_name,
      transaction_recipient: tx.recipient_name,
      transaction_amount: Number(tx.amount),
      status: "pending",
      note: parsed.data.note || "User requested optional safety verification before proceeding.",
    });

    await store.updateTransactionStatus(tx.id, userId, "verification_requested");

    eventHub.emitAlert({
      user_id: userId,
      type: "verification_requested",
      severity: "info",
      title: "Trusted Contact Verification Sent",
      message: `Optional verification request logged for ${contact.contact_name} regarding ₹${Number(tx.amount).toLocaleString("en-IN")} to ${tx.recipient_name}.`,
      transaction_id: tx.id,
      recipient_name: tx.recipient_name,
      amount: Number(tx.amount),
      risk_score: tx.risk_score,
      risk_level: tx.risk_level,
    });

    res.status(201).json({
      verification_request: requestRecord,
      message: `Consent-based verification request logged for ${contact.contact_name}. (Simulated in demo mode.)`,
    });
  }
);

router.patch(
  "/verification-requests/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    const parsed = verificationStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid verification status." });
      return;
    }

    const updated = await store.updateVerificationRequestStatus(
      req.params.id,
      req.user!.id,
      parsed.data.status
    );
    if (!updated) {
      res.status(404).json({ error: "Verification request not found." });
      return;
    }

    if (parsed.data.status === "cancelled" || parsed.data.status === "flagged") {
      await store.updateTransactionStatus(
        updated.transaction_id,
        req.user!.id,
        parsed.data.status === "cancelled" ? "cancelled" : "paused"
      );
    }

    eventHub.emitAlert({
      user_id: req.user!.id,
      type: "verification_updated",
      severity:
        parsed.data.status === "flagged"
          ? "critical"
          : parsed.data.status === "approved"
            ? "success"
            : "warning",
      title: `Verification ${parsed.data.status.charAt(0).toUpperCase() + parsed.data.status.slice(1)}`,
      message:
        parsed.data.status === "flagged"
          ? "Your trusted contact flagged this payment as a possible scam. Payment remains paused."
          : parsed.data.status === "approved"
            ? "Your trusted contact marked this simulated payment as safe."
            : "Trusted contact verification request was cancelled.",
      transaction_id: updated.transaction_id,
    });

    res.json({ verification_request: updated });
  }
);

export default router;
