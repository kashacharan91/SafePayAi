"use client";

import React from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ExternalLink,
  PauseCircle,
  PhoneCall,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import { RiskAssessment, Transaction } from "@/lib/types";
import { ScamIllustrationCard } from "./ScamIllustrationCard";

interface SmartWarningModalProps {
  open: boolean;
  onClose: () => void;
  transaction: Transaction;
  assessment: RiskAssessment;
  onPausePayment: () => void;
}

export function SmartWarningModal({
  open,
  onClose,
  transaction,
  assessment,
  onPausePayment,
}: SmartWarningModalProps) {
  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-warning-title"
    >
      <div className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-red-300 bg-white shadow-2xl">
        {/* Top alert banner */}
        <div className="flex items-start justify-between bg-red-600 px-6 py-5 text-white">
          <div className="flex items-start gap-3">
            <AlertOctagon className="mt-0.5 h-7 w-7 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-red-100">
                High-Priority Safety Alert · Score {Math.round(transaction.risk_score)}/100
              </p>
              <h2 id="smart-warning-title" className="mt-1 text-xl font-bold">
                Potential Payment Coercion Detected
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-red-100 hover:bg-red-700 hover:text-white"
            aria-label="Close warning dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-5 sm:items-center">
            <div className="sm:col-span-2">
              <ScamIllustrationCard
                src="/images/scam-police-calling.png"
                alt="Scammer impersonating police officer on phone call"
                badge="Impersonation Risk"
                aspect="video"
                float
                tone="red"
              />
            </div>
            <p className="text-sm font-medium leading-relaxed text-slate-800 sm:col-span-3">
              Someone may be pressuring you to transfer{" "}
              <strong className="text-navy-900">{formatINR(transaction.amount)}</strong> to{" "}
              <strong className="text-navy-900">{transaction.recipient_name}</strong>. Government
              agencies, police, courts, and banks <strong>do not</strong> require you to transfer
              money to prove your innocence or verify your account.
            </p>
          </div>

          {assessment.coercion_indicators.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-red-800">
                Detected Coercion Signals
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-red-900">
                {assessment.coercion_indicators.map((ind, i) => (
                  <li key={i}>{ind}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button onClick={onPausePayment} className="btn-primary w-full">
              <PauseCircle className="h-4 w-4" />
              Pause Payment
            </button>
            <button onClick={onClose} className="btn-secondary w-full">
              <ShieldCheck className="h-4 w-4" />
              Review Risk Factors
            </button>
            <Link
              href={`/trusted-contacts?txId=${transaction.id}`}
              className="btn-secondary w-full"
            >
              <Users className="h-4 w-4" />
              Contact Trusted Person
            </Link>
            <Link href="/emergency" className="btn-secondary w-full">
              <PhoneCall className="h-4 w-4" />
              Get Safety Guidance
            </Link>
          </div>

          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
          >
            Report Cybercrime (Helpline 1930 / cybercrime.gov.in)
            <ExternalLink className="h-4 w-4" />
          </a>

          <p className="text-center text-[11px] text-slate-500">
            You remain in full control. SafePay AI warns and assists—it does not secretly monitor you or automatically block legitimate transfers.
          </p>
        </div>
      </div>
    </div>
  );
}
