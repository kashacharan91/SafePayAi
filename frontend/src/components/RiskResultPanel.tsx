"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  PauseCircle,
  PhoneCall,
  ShieldAlert,
  Users,
} from "lucide-react";
import { formatINR, formatStatusLabel } from "@/lib/format";
import { RiskAssessment, Transaction } from "@/lib/types";
import { RiskBadge } from "./RiskBadge";

interface RiskResultPanelProps {
  transaction: Transaction;
  assessment: RiskAssessment;
  onPause?: () => void;
  onOpenWarning?: () => void;
  onCompleteSimulation?: () => void;
  statusUpdating?: boolean;
}

export function RiskResultPanel({
  transaction,
  assessment,
  onPause,
  onOpenWarning,
  onCompleteSimulation,
  statusUpdating,
}: RiskResultPanelProps) {
  const isHigh = transaction.risk_level === "HIGH";
  const isMedium = transaction.risk_level === "MEDIUM";

  const borderColor = isHigh
    ? "border-red-300"
    : isMedium
      ? "border-amber-300"
      : "border-emerald-300";

  const headerBg = isHigh
    ? "bg-red-50"
    : isMedium
      ? "bg-amber-50"
      : "bg-emerald-50";

  const scoreBarColor = isHigh
    ? "bg-red-600"
    : isMedium
      ? "bg-amber-500"
      : "bg-emerald-600";

  return (
    <div className={`overflow-hidden rounded-xl border-2 bg-white shadow-sm ${borderColor}`}>
      {/* Header */}
      <div className={`flex flex-wrap items-center justify-between gap-4 border-b p-5 ${headerBg} ${borderColor}`}>
        <div>
          <div className="flex items-center gap-2">
            <RiskBadge level={transaction.risk_level} size="md" />
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
              Status: {formatStatusLabel(transaction.status)}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-navy-900">
            {isHigh
              ? "High-Priority Coercion Warning"
              : isMedium
                ? "Financial Anomaly Warning"
                : "Transaction Appears Safe"}
          </h3>
          <p className="text-xs text-slate-600">
            {transaction.recipient_name} · {formatINR(transaction.amount)} ·{" "}
            {transaction.beneficiary_type === "new" ? "New beneficiary" : "Existing beneficiary"}
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Explainable Risk Score
          </div>
          <div className="mt-0.5 text-3xl font-extrabold text-navy-900">
            {Math.round(transaction.risk_score)}
            <span className="text-base font-medium text-slate-400">/100</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-5 p-5">
        {/* Progress meter breakdown */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Financial Anomaly Score</span>
              <span>{Math.round(assessment.anomaly_score)}/100</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${
                  assessment.anomaly_score >= 50 ? "bg-amber-500" : "bg-emerald-600"
                }`}
                style={{ width: `${Math.min(100, assessment.anomaly_score)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Isolation Forest + transaction pattern checks. Large amount alone ≠ fraud.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>User-Reported Coercion Score</span>
              <span>{Math.round(assessment.coercion_score)}/100</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${
                  assessment.coercion_score >= 20
                    ? "bg-red-600"
                    : assessment.coercion_score > 0
                      ? "bg-amber-500"
                      : "bg-emerald-600"
                }`}
                style={{ width: `${Math.min(100, assessment.coercion_score)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Based solely on your voluntary safety questionnaire responses.
            </p>
          </div>
        </div>

        {/* Overall bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span>Combined Risk Level</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Cpu className="h-3.5 w-3.5" />
              {assessment.scoring_source === "ml_service"
                ? "Python Isolation Forest ML Service"
                : "Backend Explainable Rule Engine (ML offline fallback)"}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all ${scoreBarColor}`}
              style={{ width: `${Math.min(100, transaction.risk_score)}%` }}
            />
          </div>
        </div>

        {/* Explanation */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h4 className="text-sm font-bold text-navy-900">Why this score was given</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
            {assessment.explanation}
          </p>
        </div>

        {/* Indicators */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Financial Anomaly Signals ({assessment.anomaly_indicators.length})
            </h4>
            {assessment.anomaly_indicators.length === 0 ? (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                No unusual financial patterns detected.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {assessment.anomaly_indicators.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
              Coercion Indicators ({assessment.coercion_indicators.length})
            </h4>
            {assessment.coercion_indicators.length === 0 ? (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                No coercion indicators reported.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {assessment.coercion_indicators.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="mb-2 text-sm font-bold text-navy-900">Recommended Safety Actions</h4>
          <ul className="space-y-1.5">
            {assessment.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-4">
          {isHigh && onOpenWarning && (
            <button onClick={onOpenWarning} className="btn-danger">
              <ShieldAlert className="h-4 w-4" />
              Open Safety Warning
            </button>
          )}
          {onPause && transaction.status !== "paused" && transaction.status !== "cancelled" && (
            <button onClick={onPause} disabled={statusUpdating} className="btn-secondary">
              <PauseCircle className="h-4 w-4" />
              Pause Payment
            </button>
          )}
          <Link
            href={`/trusted-contacts?txId=${transaction.id}`}
            className="btn-secondary"
          >
            <Users className="h-4 w-4" />
            Contact Trusted Person
          </Link>
          <Link href="/emergency" className="btn-secondary text-red-700 border-red-200 hover:bg-red-50">
            <PhoneCall className="h-4 w-4" />
            Safety Guidance (1930)
          </Link>
          {onCompleteSimulation &&
            transaction.status !== "cancelled" &&
            transaction.status !== "completed_simulation" && (
              <button
                onClick={onCompleteSimulation}
                disabled={statusUpdating}
                className="btn-primary ml-auto"
              >
                {isHigh ? "Proceed Anyway (Demo)" : "Confirm Simulated Payment"}
              </button>
            )}
        </div>

        <p className="text-[11px] text-slate-500">
          Note: SafePay AI never automatically blocks legitimate payments based solely on an AI score. This is a simulated risk assessment and does not guarantee fraud detection.
        </p>
      </div>
    </div>
  );
}
