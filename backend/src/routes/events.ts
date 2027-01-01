import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "../config";
import { supabaseAdmin } from "../db/supabase";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { eventHub } from "../services/eventHub";

const router = Router();

const simulateSchema = z.object({
  preset: z.enum(["safe_demo", "anomaly_demo", "coercion_demo"]).default("coercion_demo"),
});

async function resolveUserIdFromToken(token: string): Promise<string | null> {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { sub: string };
    return decoded.sub;
  } catch {
    // Fallback to Supabase token check
  }

  if (supabaseAdmin && config.isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (!error && data.user) return data.user.id;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * GET /api/events/stream?token=<jwt>
 * Real-time Server-Sent Events stream for live transaction & coercion alerts.
 */
router.get("/stream", async (req, res) => {
  const authHeader = req.headers.authorization;
  const headerToken =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const queryToken = typeof req.query.token === "string" ? req.query.token.trim() : "";
  const token = headerToken || queryToken;

  const userId = await resolveUserIdFromToken(token);
  if (!userId) {
    res.status(401).json({ error: "Valid session token required for live event stream." });
    return;
  }

  eventHub.subscribe(userId, res);
});

/**
 * GET /api/events/notifications
 * Returns recent notifications and unread count for the authenticated user.
 */
router.get("/notifications", requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const notifications = eventHub.getNotifications(userId);
  res.json({
    notifications,
    unread_count: eventHub.getUnreadCount(userId),
    active_monitors: eventHub.getActiveClientCount(userId),
  });
});

/**
 * PATCH /api/events/notifications/:id/read
 */
router.patch("/notifications/:id/read", requireAuth, (req: AuthenticatedRequest, res) => {
  const item = eventHub.markRead(req.user!.id, req.params.id);
  if (!item) {
    res.status(404).json({ error: "Notification not found." });
    return;
  }
  res.json({
    notification: item,
    unread_count: eventHub.getUnreadCount(req.user!.id),
  });
});

/**
 * POST /api/events/notifications/read-all
 */
router.post("/notifications/read-all", requireAuth, (req: AuthenticatedRequest, res) => {
  const marked = eventHub.markAllRead(req.user!.id);
  res.json({ marked, unread_count: 0 });
});

/**
 * POST /api/events/simulate-alert
 * Sends a live simulated alert immediately to the user's connected browser tabs.
 */
router.post("/simulate-alert", requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = simulateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid alert preset." });
    return;
  }

  const userId = req.user!.id;
  const preset = parsed.data.preset;

  const presets = {
    safe_demo: {
      type: "transaction_analysed" as const,
      severity: "success" as const,
      title: "Safe Simulated Payment Verified",
      message: "₹2,000 transfer to Green Basket Groceries passed checks with no coercion signals.",
      recipient_name: "Green Basket Groceries",
      amount: 2000,
      risk_score: 12,
      risk_level: "LOW" as const,
    },
    anomaly_demo: {
      type: "transaction_analysed" as const,
      severity: "warning" as const,
      title: "Financial Anomaly Alert (Live Demo)",
      message:
        "Unusual ₹3,00,000 late-night transfer to new beneficiary Apex Electronics Traders. No coercion reported.",
      recipient_name: "Apex Electronics Traders",
      amount: 300000,
      risk_score: 54,
      risk_level: "MEDIUM" as const,
    },
    coercion_demo: {
      type: "coercion_alert" as const,
      severity: "critical" as const,
      title: "URGENT: Potential Digital Arrest Coercion",
      message:
        "₹5,00,000 transfer flagged with authority impersonation & isolation signals. Pause payment and call 1930 if real.",
      recipient_name: "National Verification Desk (Fictional)",
      amount: 500000,
      risk_score: 92,
      risk_level: "HIGH" as const,
    },
  }[preset];

  const alert = eventHub.emitAlert({
    user_id: userId,
    ...presets,
  });

  res.status(201).json({ notification: alert });
});

export default router;
