import crypto from "crypto";
import { Response } from "express";
import { RiskLevel } from "../types";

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

interface SSEClient {
  id: string;
  userId: string;
  res: Response;
}

const MAX_NOTIFICATIONS_PER_USER = 100;

class RealTimeEventHub {
  private clients = new Map<string, SSEClient>();
  private notifications = new Map<string, LiveNotification[]>();
  private heartbeatTimer: ReturnType<typeof setInterval>;

  constructor() {
    this.heartbeatTimer = setInterval(() => {
      this.broadcastHeartbeat();
    }, 25000);
    // Do not prevent Node from exiting cleanly
    if (typeof this.heartbeatTimer.unref === "function") {
      this.heartbeatTimer.unref();
    }
  }

  subscribe(userId: string, res: Response): string {
    const clientId = crypto.randomUUID();

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const client: SSEClient = { id: clientId, userId, res };
    this.clients.set(clientId, client);

    // Send initial connection confirmation event
    this.writeEvent(res, "connected", {
      client_id: clientId,
      connected_at: new Date().toISOString(),
      active_monitors: this.getActiveClientCount(userId),
      unread_count: this.getUnreadCount(userId),
    });

    res.on("close", () => {
      this.clients.delete(clientId);
    });

    return clientId;
  }

  emitAlert(
    input: Omit<LiveNotification, "id" | "read" | "created_at">
  ): LiveNotification {
    const notification: LiveNotification = {
      ...input,
      id: crypto.randomUUID(),
      read: false,
      created_at: new Date().toISOString(),
    };

    const existing = this.notifications.get(input.user_id) || [];
    const updated = [notification, ...existing].slice(0, MAX_NOTIFICATIONS_PER_USER);
    this.notifications.set(input.user_id, updated);

    // Push live to all connected tabs for this user
    this.clients.forEach((client) => {
      if (client.userId === input.user_id) {
        this.writeEvent(client.res, "alert", notification);
      }
    });

    return notification;
  }

  getNotifications(userId: string): LiveNotification[] {
    return this.notifications.get(userId) || [];
  }

  getUnreadCount(userId: string): number {
    return this.getNotifications(userId).filter((n) => !n.read).length;
  }

  markRead(userId: string, notificationId: string): LiveNotification | null {
    const list = this.notifications.get(userId);
    if (!list) return null;
    const item = list.find((n) => n.id === notificationId);
    if (!item) return null;
    item.read = true;
    return item;
  }

  markAllRead(userId: string): number {
    const list = this.notifications.get(userId);
    if (!list) return 0;
    let count = 0;
    list.forEach((n) => {
      if (!n.read) {
        n.read = true;
        count += 1;
      }
    });
    return count;
  }

  getActiveClientCount(userId?: string): number {
    if (!userId) return this.clients.size;
    let count = 0;
    this.clients.forEach((c) => {
      if (c.userId === userId) count += 1;
    });
    return count;
  }

  private writeEvent(res: Response, eventName: string, data: unknown): void {
    try {
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    } catch {
      // Client disconnected; cleanup handled on 'close'
    }
  }

  private broadcastHeartbeat(): void {
    const payload = `: keepalive ${Date.now()}\n\n`;
    this.clients.forEach((client) => {
      try {
        client.res.write(payload);
      } catch {
        this.clients.delete(client.id);
      }
    });
  }
}

export const eventHub = new RealTimeEventHub();
