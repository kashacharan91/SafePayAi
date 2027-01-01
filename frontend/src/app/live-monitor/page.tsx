"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
  PhoneCall,
  Radio,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ScamIllustrationCard } from "@/components/ScamIllustrationCard";
import { useRealtime } from "@/context/RealtimeContext";
import { formatDateTime, formatINR } from "@/lib/format";
import { AlertSeverity } from "@/lib/types";

export default function LiveMonitorPage() {
  const {
    streamStatus,
    notifications,
    unreadCount,
    activeMonitors,
    browserPermission,
    soundEnabled,
    markRead,
    markAllRead,
    toggleSound,
    enableBrowserNotifications,
    simulateAlert,
  } = useRealtime();

  const [filter, setFilter] = useState<"all" | AlertSeverity>("all");
  const [sendingPreset, setSendingPreset] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredNotifications = useMemo(() => {
    if (filter === "all") return notifications;
    return notifications.filter((n) => n.severity === filter);
  }, [notifications, filter]);

  const counts = useMemo(() => {
    return {
      all: notifications.length,
      critical: notifications.filter((n) => n.severity === "critical").length,
      warning: notifications.filter((n) => n.severity === "warning").length,
      success: notifications.filter((n) => n.severity === "success").length,
      info: notifications.filter((n) => n.severity === "info").length,
    };
  }, [notifications]);

  const triggerTest = async (
    preset: "safe_demo" | "anomaly_demo" | "coercion_demo"
  ) => {
    setActionError(null);
    setSendingPreset(preset);
    try {
      await simulateAlert(preset);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to emit live alert."
      );
    } finally {
      setSendingPreset(null);
    }
  };

  const statusMeta = {
    connected: {
      label: "Live Stream Connected",
      dot: "bg-emerald-400",
      badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    },
    connecting: {
      label: "Reconnecting to Stream…",
      dot: "bg-amber-400",
      badge: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    },
    disconnected: {
      label: "Stream Offline",
      dot: "bg-slate-400",
      badge: "border-slate-500/40 bg-slate-500/15 text-slate-300",
    },
  }[streamStatus];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Live Status Banner */}
        <div className="scan-overlay rounded-2xl border border-navy-700 bg-navy-900 p-6 text-white shadow-xl ring-1 ring-white/5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badge}`}
                >
                  <span className="relative flex h-2 w-2">
                    {streamStatus === "connected" && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${statusMeta.dot}`}
                    />
                  </span>
                  {statusMeta.label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-navy-600 bg-navy-800 px-3 py-1 text-xs text-slate-300">
                  <Radio className="h-3.5 w-3.5 text-emerald-400" />
                  {activeMonitors || 1} active browser monitor
                  {(activeMonitors || 1) === 1 ? "" : "s"}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight">
                Live Risk Monitor & Alert Center
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Receive instant safety alerts, coercion warnings, and contact updates across all your open tabs.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={toggleSound}
                className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-700"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                    Sound On
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 text-slate-400" />
                    Sound Muted
                  </>
                )}
              </button>

              {browserPermission === "granted" ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                  <BellRing className="h-4 w-4" />
                  Desktop Alerts Active
                </span>
              ) : browserPermission === "denied" ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200">
                  <BellRing className="h-4 w-4" />
                  Blocked in Browser Settings
                </span>
              ) : (
                <button
                  type="button"
                  onClick={enableBrowserNotifications}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <BellRing className="h-4 w-4" />
                  Enable Desktop Notifications
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Alert Tester */}
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
                <Zap className="h-4 w-4 text-amber-500" />
                Test Live Real-Time Alerts
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Send a sample alert to preview popups, chimes, and desktop notifications.
              </p>
            </div>
            <Link href="/simulator" className="btn-secondary py-2 text-xs">
              <Send className="h-3.5 w-3.5" />
              Go to Payment Simulator
            </Link>
          </div>

          {actionError && (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {actionError}
            </p>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              disabled={sendingPreset !== null}
              onClick={() => triggerTest("safe_demo")}
              className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-50"
            >
              {sendingPreset === "safe_demo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Send Safe Alert
            </button>

            <button
              type="button"
              disabled={sendingPreset !== null}
              onClick={() => triggerTest("anomaly_demo")}
              className="flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50"
            >
              {sendingPreset === "anomaly_demo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              Send Anomaly Alert
            </button>

            <button
              type="button"
              disabled={sendingPreset !== null}
              onClick={() => triggerTest("coercion_demo")}
              className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              {sendingPreset === "coercion_demo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldAlert className="h-4 w-4" />
              )}
              Send Coercion Alert
            </button>
          </div>
        </div>

        {/* Visual Coercion Scenarios Monitored */}
        <div className="grid gap-4 sm:grid-cols-3">
          <ScamIllustrationCard
            src="/images/scam-police-video.png"
            alt="Fake police video call scam"
            badge="Monitoring"
            title="Digital Arrest Video Calls"
            caption="Triggers critical toast, chime, and desktop alert."
            aspect="wide"
            tone="red"
          />
          <ScamIllustrationCard
            src="/images/scam-money-call.png"
            alt="Urgent money transfer pressure call"
            badge="Monitoring"
            title="High-Pressure Transfers"
            caption="Flags unusual amount, late-night timing & new payee."
            aspect="wide"
            tone="amber"
          />
          <ScamIllustrationCard
            src="/images/scam-password-call.jpg"
            alt="Password and OTP theft call"
            badge="Monitoring"
            title="Password & OTP Requests"
            caption="Reminds users never to share secret credentials."
            aspect="wide"
            tone="navy"
          />
        </div>

        {/* Live Feed */}
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-navy-900" />
              <h2 className="text-base font-bold text-navy-900">
                Real-Time Alert Feed
              </h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                  {unreadCount} unread
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["all", "critical", "warning", "success", "info"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                    filter === key
                      ? "bg-navy-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {key} ({counts[key]})
                </button>
              ))}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="ml-1 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredNotifications.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                No matching live alerts yet. Click any test button above or analyse a
                simulated payment in the Payment Simulator.
              </div>
            ) : (
              filteredNotifications.map((item) => {
                const style = {
                  critical: {
                    icon: ShieldAlert,
                    iconWrap: "bg-red-100 text-red-700",
                    rowBg: item.read ? "bg-white" : "bg-red-50/50",
                  },
                  warning: {
                    icon: AlertTriangle,
                    iconWrap: "bg-amber-100 text-amber-700",
                    rowBg: item.read ? "bg-white" : "bg-amber-50/50",
                  },
                  success: {
                    icon: CheckCircle2,
                    iconWrap: "bg-emerald-100 text-emerald-700",
                    rowBg: item.read ? "bg-white" : "bg-emerald-50/40",
                  },
                  info: {
                    icon: Info,
                    iconWrap: "bg-navy-100 text-navy-700",
                    rowBg: item.read ? "bg-white" : "bg-navy-50/50",
                  },
                }[item.severity];

                const Icon = style.icon;

                return (
                  <div
                    key={item.id}
                    className={`animate-page-enter flex flex-wrap items-start justify-between gap-4 px-6 py-4 transition-colors ${style.rowBg}`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-navy-900">
                            {item.title}
                          </h3>
                          {!item.read && (
                            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                              New
                            </span>
                          )}
                          {item.risk_score !== undefined && (
                            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                              Score: {Math.round(item.risk_score)}/100
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-700">{item.message}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDateTime(item.created_at)}
                          {item.amount ? ` · ${formatINR(item.amount)}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.severity === "critical" && (
                        <Link
                          href="/emergency"
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          1930 Help
                        </Link>
                      )}
                      {!item.read && (
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Privacy note */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <Lock className="h-4 w-4 shrink-0 text-navy-700" />
          <p>All monitoring stays strictly inside SafePay AI—no call recording or device tracking.</p>
        </div>
      </div>
    </AppShell>
  );
}
