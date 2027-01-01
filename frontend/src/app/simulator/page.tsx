"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CoercionQuestionnaire } from "@/components/CoercionQuestionnaire";
import { RiskResultPanel } from "@/components/RiskResultPanel";
import { ScamIllustrationCard } from "@/components/ScamIllustrationCard";
import { SmartWarningModal } from "@/components/SmartWarningModal";
import { apiRequest } from "@/lib/api";
import { DEMO_SCENARIOS, DemoScenario } from "@/lib/scenarios";
import {
  CoercionAnswer,
  CoercionResponses,
  RiskAssessment,
  Transaction,
} from "@/lib/types";

const DEFAULT_COERCION: Required<CoercionResponses> = {
  pressure_to_transfer: "no",
  authority_impersonation: "no",
  threat_of_arrest: "no",
  instructed_isolation: "no",
  verification_transfer: "no",
};

export default function SimulatorPage() {
  const [recipientName, setRecipientName] = useState("");
  const [recipientIdentifier, setRecipientIdentifier] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [beneficiaryType, setBeneficiaryType] = useState<"existing" | "new">("existing");
  const [recentTxCount, setRecentTxCount] = useState("1");
  const [transactionHour, setTransactionHour] = useState(
    String(new Date().getHours())
  );
  const [activeScenarioLabel, setActiveScenarioLabel] = useState<string | null>(null);
  const [coercionResponses, setCoercionResponses] =
    useState<Required<CoercionResponses>>(DEFAULT_COERCION);

  const [step, setStep] = useState<"form" | "questionnaire">("form");
  const [submitting, setSubmitting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [result, setResult] = useState<{
    transaction: Transaction;
    assessment: RiskAssessment;
  } | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const applyScenario = (scenario: DemoScenario) => {
    setRecipientName(scenario.form.recipient_name);
    setRecipientIdentifier(scenario.form.recipient_identifier);
    setAmount(scenario.form.amount);
    setPurpose(scenario.form.purpose);
    setBeneficiaryType(scenario.form.beneficiary_type);
    setRecentTxCount(scenario.form.recent_tx_count);
    setTransactionHour(scenario.form.transaction_hour);
    setCoercionResponses(scenario.coercion);
    setActiveScenarioLabel(scenario.label);
    setError(null);
    setResult(null);
    setStep("questionnaire");
  };

  const resetForm = () => {
    setRecipientName("");
    setRecipientIdentifier("");
    setAmount("");
    setPurpose("");
    setBeneficiaryType("existing");
    setRecentTxCount("1");
    setTransactionHour(String(new Date().getHours()));
    setCoercionResponses(DEFAULT_COERCION);
    setActiveScenarioLabel(null);
    setResult(null);
    setError(null);
    setStep("form");
  };

  const handleProceedToQuestionnaire = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!recipientName.trim() || recipientName.trim().length < 2) {
      setError("Please enter a valid recipient name.");
      return;
    }
    if (!recipientIdentifier.trim() || recipientIdentifier.trim().length < 3) {
      setError("Please enter a fictional recipient account identifier (e.g. demo@upi).");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }
    if (!purpose.trim()) {
      setError("Please enter the purpose of this simulated transaction.");
      return;
    }
    setStep("questionnaire");
  };

  const handleAnalyse = async () => {
    setError(null);
    setSubmitting(true);

    try {
      const parsedRecentTx = Number.parseInt(recentTxCount, 10);
      const parsedTxHour = Number.parseInt(transactionHour, 10);

      const response = await apiRequest<{
        transaction: Transaction;
        risk_assessment: RiskAssessment;
      }>("/transactions/analyse", {
        method: "POST",
        body: JSON.stringify({
          recipient_name: recipientName.trim(),
          recipient_identifier: recipientIdentifier.trim(),
          amount: Number(amount),
          purpose: purpose.trim(),
          beneficiary_type: beneficiaryType,
          recent_tx_count: Number.isNaN(parsedRecentTx) ? 1 : Math.max(0, parsedRecentTx),
          transaction_hour: Number.isNaN(parsedTxHour)
            ? 12
            : Math.min(23, Math.max(0, parsedTxHour)),
          is_demo_scenario: Boolean(activeScenarioLabel),
          scenario_label: activeScenarioLabel || undefined,
          coercion_responses: coercionResponses,
        }),
      });

      setResult({
        transaction: response.transaction,
        assessment: response.risk_assessment,
      });

      if (response.transaction.risk_level === "HIGH") {
        setShowWarningModal(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Risk analysis failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (status: "paused" | "completed_simulation") => {
    if (!result) return;
    setStatusUpdating(true);
    try {
      const res = await apiRequest<{ transaction: Transaction }>(
        `/transactions/${result.transaction.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setResult((prev) => (prev ? { ...prev, transaction: res.transaction } : null));
      if (status === "paused") {
        setShowWarningModal(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Payment Simulator & AI Analysis</h1>
            <p className="mt-1 text-sm text-slate-600">
              Simulate a transfer using fictional details. SafePay AI evaluates both financial
              anomalies and user-reported coercion indicators.
            </p>
          </div>
          <button onClick={resetForm} className="btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {/* One-Click Demo Scenarios */}
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            Load a Labelled Demo Scenario
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Click any scenario below to pre-fill the payment details and safety questionnaire.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {DEMO_SCENARIOS.map((sc) => {
              const badgeClass =
                sc.expectedLevel === "HIGH"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : sc.expectedLevel === "MEDIUM"
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200";
              const isSelected = activeScenarioLabel === sc.label;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => applyScenario(sc)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-navy-900 bg-navy-900/5"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                  >
                    {sc.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-navy-900">{sc.label}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {sc.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main 2-step workflow */}
        {!result && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Step 1: Payment Details */}
            <form
              onSubmit={handleProceedToQuestionnaire}
              className="card p-6 lg:col-span-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Step 1 of 2
                  </p>
                  <h2 className="text-base font-bold text-navy-900">
                    Simulated Payment Details
                  </h2>
                </div>
                {activeScenarioLabel && (
                  <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-medium text-white">
                    Demo loaded
                  </span>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Green Basket Groceries"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Recipient Account Identifier (Fictional Demo Value)
                </label>
                <input
                  type="text"
                  required
                  value={recipientIdentifier}
                  onChange={(e) => setRecipientIdentifier(e.target.value)}
                  placeholder="e.g. recipient.demo@upi"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Transaction Amount (INR)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 2000"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Beneficiary Type
                  </label>
                  <select
                    value={beneficiaryType}
                    onChange={(e) =>
                      setBeneficiaryType(e.target.value as "existing" | "new")
                    }
                    className="input-field"
                  >
                    <option value="existing">Existing Beneficiary</option>
                    <option value="new">New Beneficiary</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Transaction Purpose
                </label>
                <input
                  type="text"
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g. Monthly groceries or invoice payment"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Recent Transactions (24h)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={recentTxCount}
                    onChange={(e) => setRecentTxCount(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hour of Day (0–23)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={transactionHour}
                    onChange={(e) => setTransactionHour(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className="btn-secondary w-full">
                  Continue to Safety Questionnaire
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Simulated banking interface only. No real bank accounts or funds are used.
              </p>
            </form>

            {/* Step 2: Coercion Questionnaire */}
            <div className="card p-6 lg:col-span-6 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Step 2 of 2
                </p>
                <h2 className="text-base font-bold text-navy-900">
                  Coercion Detection Safety Questionnaire
                </h2>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <ScamIllustrationCard
                  src="/images/scam-money-call.png"
                  alt="Phone call pressure scam awareness"
                  badge="Pause & Verify"
                  aspect="wide"
                  tone="amber"
                />
                <ScamIllustrationCard
                  src="/images/scam-police-calling.png"
                  alt="Fake police calling screen awareness"
                  badge="No Digital Arrest"
                  aspect="wide"
                  tone="red"
                />
              </div>

              <CoercionQuestionnaire
                responses={coercionResponses}
                onChange={(key: keyof CoercionResponses, value: CoercionAnswer) =>
                  setCoercionResponses((prev) => ({ ...prev, [key]: value }))
                }
                disabled={submitting}
              />

              <button
                type="button"
                onClick={handleAnalyse}
                disabled={submitting || !recipientName || !amount || !purpose}
                className="btn-primary w-full py-3"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analysing with AI Risk Engine...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Analyse Payment
                  </>
                )}
              </button>
              {step === "form" && (
                <p className="text-center text-[11px] text-slate-500">
                  Complete Step 1 details (or select a demo scenario) to enable analysis.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Analysis Result */}
        {result && (
          <div className="space-y-4">
            <RiskResultPanel
              transaction={result.transaction}
              assessment={result.assessment}
              onPause={() => updateStatus("paused")}
              onOpenWarning={() => setShowWarningModal(true)}
              onCompleteSimulation={() => updateStatus("completed_simulation")}
              statusUpdating={statusUpdating}
            />
            <div className="flex justify-end">
              <button onClick={resetForm} className="btn-secondary">
                Run Another Simulation
              </button>
            </div>

            <SmartWarningModal
              open={showWarningModal}
              onClose={() => setShowWarningModal(false)}
              transaction={result.transaction}
              assessment={result.assessment}
              onPausePayment={() => updateStatus("paused")}
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
