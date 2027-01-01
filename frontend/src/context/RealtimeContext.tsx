"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { API_BASE, apiRequest } from "@/lib/api";
import { AlertSeverity, LiveNotification } from "@/lib/types";
import { useAuth } from "./AuthContext";

export type StreamStatus = "connected" | "connecting" | "disconnected";

interface RealtimeContextValue {
  streamStatus: StreamStatus;
  notifications: LiveNotification[];
  toasts: LiveNotification[];
  unreadCount: number;
  activeMonitors: number;
  browserPermission: NotificationPermission | "unsupported";
  soundEnabled: boolean;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  dismissToast: (id: string) => void;
  toggleSound: () => void;
  enableBrowserNotifications: () => Promise<void>;
  simulateAlert: (preset: "safe_demo" | "anomaly_demo" | "coercion_demo") => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const RealtimeContext = createContext<RealtimeContextValue | undefined>(undefined);

function playAlertChime(severity: AlertSeverity) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (severity === "critical") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.14);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.28);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.52);
    } else if (severity === "warning") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587, ctx.currentTime);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    }
  } catch {
    // Browser autoplay policy may block audio until user interacts
  }
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const [streamStatus, setStreamStatus] = useState<StreamStatus>("disconnected");
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [toasts, setToasts] = useState<LiveNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeMonitors, setActiveMonitors] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [browserPermission, setBrowserPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setBrowserPermission(window.Notification.permission);
    } else {
      setBrowserPermission("unsupported");
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiRequest<{
        notifications: LiveNotification[];
        unread_count: number;
        active_monitors: number;
      }>("/events/notifications");
      setNotifications(res.notifications);
      setUnreadCount(res.unread_count);
      setActiveMonitors(res.active_monitors);
    } catch {
      // Backend might be offline briefly
    }
  }, [token]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleIncomingAlert = useCallback((alert: LiveNotification) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.id === alert.id)) return prev;
      return [alert, ...prev].slice(0, 100);
    });
    setUnreadCount((prev) => prev + 1);
    setToasts((prev) => [alert, ...prev].slice(0, 4));

    // Auto-dismiss non-critical toasts after 6 seconds
    if (alert.severity !== "critical") {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== alert.id));
      }, 6000);
    }

    // Play subtle audio chime if enabled
    if (soundRef.current && (alert.severity === "critical" || alert.severity === "warning")) {
      playAlertChime(alert.severity);
    }

    // Send native browser OS notification if permission granted
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      window.Notification.permission === "granted"
    ) {
      try {
        new window.Notification(alert.title, {
          body: alert.message,
          tag: alert.id,
        });
      } catch {
        // Ignore browser notification errors
      }
    }
  }, []);

  // Open persistent SSE stream when authenticated
  useEffect(() => {
    if (!user || !token) {
      setStreamStatus("disconnected");
      setNotifications([]);
      setUnreadCount(0);
      setActiveMonitors(0);
      return;
    }

    refreshNotifications();
    setStreamStatus("connecting");

    const streamUrl = `${API_BASE}/events/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(streamUrl);

    es.addEventListener("connected", (event) => {
      setStreamStatus("connected");
      try {
        const data = JSON.parse((event as MessageEvent).data) as {
          active_monitors?: number;
          unread_count?: number;
        };
        if (typeof data.active_monitors === "number") {
          setActiveMonitors(data.active_monitors);
        }
        if (typeof data.unread_count === "number") {
          setUnreadCount(data.unread_count);
        }
      } catch {
        // ignore parse errors
      }
    });

    es.addEventListener("alert", (event) => {
      try {
        const alert = JSON.parse((event as MessageEvent).data) as LiveNotification;
        handleIncomingAlert(alert);
      } catch {
        // ignore malformed events
      }
    });

    es.onerror = () => {
      setStreamStatus("connecting");
    };

    return () => {
      es.close();
      setStreamStatus("disconnected");
    };
  }, [user, token, refreshNotifications, handleIncomingAlert]);

  const markRead = useCallback(async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      const res = await apiRequest<{ unread_count: number }>(
        `/events/notifications/${id}/read`,
        { method: "PATCH" }
      );
      setUnreadCount(res.unread_count);
    } catch {
      // ignore network error
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await apiRequest("/events/notifications/read-all", { method: "POST" });
    } catch {
      // ignore network error
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const enableBrowserNotifications = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setBrowserPermission("unsupported");
      return;
    }
    const result = await window.Notification.requestPermission();
    setBrowserPermission(result);
    if (result === "granted") {
      new window.Notification("SafePay AI Live Alerts Enabled", {
        body: "You will now receive instant alerts for flagged or coerced simulated payments.",
      });
    }
  }, []);

  const simulateAlert = useCallback(
    async (preset: "safe_demo" | "anomaly_demo" | "coercion_demo") => {
      await apiRequest("/events/simulate-alert", {
        method: "POST",
        body: JSON.stringify({ preset }),
      });
    },
    []
  );

  return (
    <RealtimeContext.Provider
      value={{
        streamStatus,
        notifications,
        toasts,
        unreadCount,
        activeMonitors,
        browserPermission,
        soundEnabled,
        markRead,
        markAllRead,
        dismissToast,
        toggleSound,
        enableBrowserNotifications,
        simulateAlert,
        refreshNotifications,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error("useRealtime must be used inside RealtimeProvider");
  }
  return ctx;
}
