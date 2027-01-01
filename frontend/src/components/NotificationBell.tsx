"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Info,
  ShieldAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useRealtime } from "@/context/RealtimeContext";
import { formatDateTime } from "@/lib/format";

export function NotificationBell() {
  const {
    streamStatus,
    notifications,
    unreadCount,
    browserPermission,
    soundEnabled,
    markRead,
    markAllRead,
    toggleSound,
    enableBrowserNotifications,
  } = useRealtime();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const statusColor =
    streamStatus === "connected"
      ? "bg-emerald-500"
      : streamStatus === "connecting"
        ? "bg-amber-400"
        : "bg-slate-400";

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-navy-900"
        aria-label="Open live notifications"
        title={`Live Alerts (${streamStatus})`}
      >
        <Bell className="h-4 w-4" />
        {/* Live dot */}
        <span
          className={`absolute bottom-1 right-1 h-2 w-2 rounded-full ring-2 ring-white ${statusColor}`}
        />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96 z-50">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-navy-900">Live Alerts</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200">
                  <span className={`h-1.5 w-1.5 rounded-full ${statusColor}`} />
                  {streamStatus === "connected"
                    ? "Live"
                    : streamStatus === "connecting"
                      ? "Connecting"
                      : "Offline"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleSound}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-navy-900"
                title={soundEnabled ? "Mute alert chime" : "Enable alert chime"}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-navy-700 hover:bg-slate-200/70"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Browser push permission bar */}
          {browserPermission === "default" && (
            <div className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
              <span className="flex items-center gap-1.5">
                <BellRing className="h-3.5 w-3.5 shrink-0" />
                Enable desktop popup alerts?
              </span>
              <button
                type="button"
                onClick={enableBrowserNotifications}
                className="shrink-0 rounded-md bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-700"
              >
                Allow
              </button>
            </div>
          )}

          {/* Notifications list */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                No alerts yet. Submit a simulated payment or trigger a test alert in Live
                Monitor.
              </div>
            ) : (
              notifications.slice(0, 15).map((n) => {
                const Icon =
                  n.severity === "critical"
                    ? ShieldAlert
                    : n.severity === "warning"
                      ? AlertTriangle
                      : n.severity === "success"
                        ? CheckCircle2
                        : Info;
                const iconColor =
                  n.severity === "critical"
                    ? "text-red-600"
                    : n.severity === "warning"
                      ? "text-amber-600"
                      : n.severity === "success"
                        ? "text-emerald-600"
                        : "text-navy-600";

                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (!n.read) markRead(n.id);
                    }}
                    className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                      n.read ? "bg-white opacity-80" : "bg-navy-50/60"
                    }`}
                  >
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-navy-900 leading-snug">
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-600" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {formatDateTime(n.created_at)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center">
            <Link
              href="/live-monitor"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-navy-800 hover:underline"
            >
              Open Live Risk Monitor →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
