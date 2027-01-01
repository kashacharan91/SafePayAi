"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  PhoneCall,
  ShieldAlert,
  X,
} from "lucide-react";
import { useRealtime } from "@/context/RealtimeContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useRealtime();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pointer-events-none px-4 sm:px-0"
      aria-live="assertive"
    >
      {toasts.map((toast) => {
        const style = {
          critical: {
            border: "border-red-500",
            bg: "bg-red-950 text-white",
            iconColor: "text-red-400",
            Icon: ShieldAlert,
          },
          warning: {
            border: "border-amber-400",
            bg: "bg-navy-900 text-white",
            iconColor: "text-amber-400",
            Icon: AlertTriangle,
          },
          success: {
            border: "border-emerald-400",
            bg: "bg-navy-900 text-white",
            iconColor: "text-emerald-400",
            Icon: CheckCircle2,
          },
          info: {
            border: "border-navy-500",
            bg: "bg-navy-900 text-white",
            iconColor: "text-sky-300",
            Icon: Info,
          },
        }[toast.severity];

        const Icon = style.Icon;

        return (
          <div
            key={toast.id}
            className={`animate-toast-in pointer-events-auto rounded-2xl border-l-4 ${style.border} ${style.bg} p-4 shadow-2xl ring-1 ring-white/10 backdrop-blur-md transition-all`}
          >
            <div className="flex items-start gap-3">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold leading-snug">{toast.title}</p>
                  <button
                    onClick={() => dismissToast(toast.id)}
                    className="rounded p-0.5 text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label="Dismiss notification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {toast.message}
                </p>
                {toast.severity === "critical" && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <Link
                      href="/emergency"
                      onClick={() => dismissToast(toast.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-500"
                    >
                      <PhoneCall className="h-3 w-3" />
                      Emergency 1930
                    </Link>
                    <Link
                      href="/live-monitor"
                      onClick={() => dismissToast(toast.id)}
                      className="inline-flex items-center rounded-md border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/10"
                    >
                      View Live Feed
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
