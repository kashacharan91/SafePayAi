"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { RiskBadge } from "@/components/RiskBadge";
import { ScamIllustrationCard } from "@/components/ScamIllustrationCard";
import { useAuth } from "@/context/AuthContext";
import { useRealtime } from "@/context/RealtimeContext";
import { apiRequest } from "@/lib/api";
import { formatDate, formatINR, formatStatusLabel } from "@/lib/format";
import { DEMO_SCENARIOS } from "@/lib/scenarios";
import { AnalyticsResponse } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const { streamStatus, unreadCount } = useRealtime();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await apiRequest<AnalyticsResponse>("/dashboard/analytics");
      setAnalytics(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user, loadAnalytics]);

  const handleLoadDemoScenarios = async () => {
    setSeedingDemo(true);
    setError(null);
    try {
      for (const sc of DEMO_SCENARIOS) {
        await apiRequest("/transactions/analyse", {
          method: "POST",
          body: JSON.stringify({
            recipient_name: sc.form.recipient_name,
            recipient_identifier: sc.form.recipient_identifier,
            amount: Number(sc.form.amount),
            purpose: sc.form.purpose,
            beneficiary_type: sc.form.beneficiary_type,
            recent_tx_count: Number(sc.form.recent_tx_count),
            transaction_hour: Number(sc.form.transaction_hour),
            is_demo_scenario: true,
            scenario_label: sc.label,
            coercion_responses: sc.coercion,
          }),
        });
      }
      await loadAnalytics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run demo scenarios.");
    } finally {
      setSeedingDemo(false);
    }
  };

  const total = analytics?.summary.total_transactions ?? 0;
  const safeCount = analytics?.summary.safe_transactions ?? 0;
  const mediumCount = analytics?.summary.suspicious_transactions ?? 0;
  const highCount = analytics?.summary.high_risk_transactions ?? 0;
  const avgRisk = analytics?.summary.average_risk_score ?? 0;
  const protectionScore = total === 0 ? 100 : Math.max(12, Math.round(100 - avgRisk * 0.6));

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (protectionScore / 100) * ringCircumference;

  return (
    <AppShell>
      <div className="space-y-7">
        {/* Executive Dark-Navy Command Header */}
        <div className="scan-overlay rounded-2xl border border-navy-700 bg-navy-900 p-6 text-white shadow-xl ring-1 ring-white/5 sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-5">
              {/* Animated SVG Protection Ring */}
              <div className="relative hidden shrink-0 sm:flex items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke={protectionScore >= 75 ? "#10B981" : protectionScore >= 50 ? "#F59E0B" : "#EF4444"}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    style={{ transition: "stroke-dashoffset 800ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-extrabold leading-none tabular-nums">
                    {protectionScore}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                    Shield
                  </span>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <span className="relative flex h-2 w-2">
                      {streamStatus === "connected" && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          streamStatus === "connected" ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                      />
                    </span>
                    {streamStatus === "connected" ? "Live Protection Active" : "Connecting"}
                  </span>
                </div>

                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Welcome back, {user?.name.split(" ")[0]}
                </h1>
                <p className="mt-1 max-w-xl text-sm text-slate-300">
                  Track your payment checks, risk alerts, and safety status in one place.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/live-monitor"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-600 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-navy-700"
              >
                <Activity className="h-4 w-4 text-emerald-400" />
                Live Monitor
                {unreadCount > 0 && (
                  <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href="/simulator"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500 active:scale-[0.98]"
              >
                <Send className="h-4 w-4" />
                Analyse Payment
              </Link>
              <Link
                href="/emergency"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-200 transition-all hover:bg-red-500/25"
              >
                <PhoneCall className="h-4 w-4" />
                1930
              </Link>
            </div>
          </div>
        </div>

        {loading && (
          <div className="card flex items-center justify-center py-16 text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-navy-900" />
            Loading dashboard analytics...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {!loading && analytics && (
          <>
            {/* Upgraded KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card-interactive animate-page-enter stagger-1 overflow-hidden">
                <div className="h-1 w-full bg-navy-900" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Total Simulated
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
                      <Activity className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 tabular-nums">
                    {total}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Volume: {formatINR(analytics.summary.total_simulated_volume)}
                  </p>
                </div>
              </div>

              <div className="card-interactive animate-page-enter stagger-2 overflow-hidden">
                <div className="h-1 w-full bg-emerald-500" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Safe Payments
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-700 tabular-nums">
                    {safeCount}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Low risk score (0–34)
                  </p>
                </div>
              </div>

              <div className="card-interactive animate-page-enter stagger-3 overflow-hidden">
                <div className="h-1 w-full bg-amber-500" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      Suspicious / Anomaly
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <AlertTriangle className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-amber-700 tabular-nums">
                    {mediumCount}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Medium risk score (35–69)
                  </p>
                </div>
              </div>

              <div className="card-interactive animate-page-enter stagger-4 overflow-hidden">
                <div className="h-1 w-full bg-red-600" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-700">
                      High-Risk / Coercion
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-red-600 tabular-nums">
                    {highCount}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    High-priority alerts (70+)
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Empty-State Launcher OR Live Charts */}
            {total === 0 ? (
              <div className="card border-dashed border-slate-300 p-8">
                <div className="mx-auto max-w-2xl text-center">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-emerald-400 shadow-sm">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 text-xl font-bold text-navy-900">
                    Your Protection Dashboard is Ready
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    You haven&apos;t analysed any simulated transactions yet. Load all 3
                    labelled demo scenarios in one click to populate your charts and watch
                    real-time alerts fire live!
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleLoadDemoScenarios}
                      disabled={seedingDemo}
                      className="btn-primary px-6 py-3"
                    >
                      {seedingDemo ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Running 3 AI Scenarios...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 text-emerald-400" />
                          Load 3 Demo Scenarios Now
                        </>
                      )}
                    </button>
                    <Link href="/simulator" className="btn-secondary px-5 py-3">
                      <Send className="h-4 w-4" />
                      Open Simulator
                    </Link>
                  </div>

                  <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                      <p className="text-xs font-bold text-emerald-800">Scenario 1</p>
                      <p className="mt-0.5 text-xs text-emerald-900/80">
                        ₹2,000 existing beneficiary → Low Risk
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                      <p className="text-xs font-bold text-amber-800">Scenario 2</p>
                      <p className="mt-0.5 text-xs text-amber-900/80">
                        ₹3,00,000 new beneficiary → Anomaly Warning
                      </p>
                    </div>
                    <div className="rounded-xl border border-red-200 bg-red-50/60 p-3.5">
                      <p className="text-xs font-bold text-red-800">Scenario 3</p>
                      <p className="mt-0.5 text-xs text-red-900/80">
                        ₹5,00,000 digital arrest → Coercion Alert
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-5">
                {/* Transaction Activity Bar Chart */}
                <div className="card p-6 lg:col-span-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-navy-900">
                        Transaction Activity
                      </h2>
                      <p className="text-xs text-slate-500">
                        Simulated transactions grouped by day and risk category
                      </p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      Avg Score: {avgRisk}
                    </span>
                  </div>
                  <div className="mt-5 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.activity_trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#475569" }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                        <Tooltip />
                        <Bar dataKey="safe" name="Low Risk" stackId="a" fill="#10B981" />
                        <Bar dataKey="medium" name="Medium Risk" stackId="a" fill="#F59E0B" />
                        <Bar
                          dataKey="high"
                          name="High Risk"
                          stackId="a"
                          fill="#EF4444"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Risk Distribution Donut Chart */}
                <div className="card p-6 lg:col-span-2">
                  <h2 className="text-base font-bold text-navy-900">Risk Distribution</h2>
                  <p className="text-xs text-slate-500">
                    Breakdown across all simulated checks
                  </p>
                  <div className="mt-4 h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.risk_distribution.filter((d) => d.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={84}
                          paddingAngle={4}
                        >
                          {analytics.risk_distribution
                            .filter((d) => d.value > 0)
                            .map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
                    {analytics.risk_distribution.map((item) => (
                      <div key={item.name} className="flex items-center gap-1.5 text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>
                          {item.name}: <strong>{item.value}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Animated Scam Awareness Strip (visible right on Dashboard) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-navy-900">
                    Active Threat Awareness
                  </h2>
                  <p className="text-xs text-slate-500">
                    Common coercion and impersonation tactics SafePay AI monitors against
                  </p>
                </div>
                <Link
                  href="/emergency"
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  Safety Guide (1930) →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <ScamIllustrationCard
                  src="/images/scam-police-video.png"
                  alt="Fake police video call scam"
                  badge="Digital Arrest"
                  title="Fake Police Video Calls"
                  aspect="video"
                  tone="red"
                  className="animate-page-enter stagger-1"
                />
                <ScamIllustrationCard
                  src="/images/scam-password-call.jpg"
                  alt="Masked scammer asking for password"
                  badge="Password Trap"
                  title="OTP & Password Theft"
                  aspect="video"
                  tone="amber"
                  className="animate-page-enter stagger-2"
                />
                <ScamIllustrationCard
                  src="/images/scam-money-call.png"
                  alt="Scammer pressuring woman for money"
                  badge="Urgent Pressure"
                  title="Forced Money Transfers"
                  aspect="video"
                  tone="red"
                  className="animate-page-enter stagger-3"
                />
                <ScamIllustrationCard
                  src="/images/scam-police-calling.png"
                  alt="Fake police calling screen"
                  badge="Impersonation"
                  title="Spoofed Authority Calls"
                  aspect="video"
                  tone="navy"
                  className="animate-page-enter stagger-4"
                />
              </div>
            </div>

            {/* Quick Access Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Link
                href="/simulator"
                className="card-navy flex items-center justify-between p-5"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Protection Layer
                  </p>
                  <p className="mt-1 text-base font-bold">Payment Simulator</p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Test 3 demo scenarios or custom transfers
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                </span>
              </Link>

              <Link
                href="/trusted-contacts"
                className="card-interactive flex items-center justify-between p-5"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Safety Network
                  </p>
                  <p className="mt-1 text-base font-bold text-navy-900">Trusted Contacts</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Request optional verification from family
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                  <Users className="h-5 w-5" />
                </span>
              </Link>

              <Link
                href="/analytics"
                className="card-interactive flex items-center justify-between p-5"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Model Insights
                  </p>
                  <p className="mt-1 text-base font-bold text-navy-900">Fraud Analytics</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Inspect anomaly trends & demo accuracy
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </Link>
            </div>

            {/* Recent Transaction History */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-navy-900">
                    Recent Transaction History
                  </h2>
                  <p className="text-xs text-slate-500">
                    Illustrative simulated payments only
                  </p>
                </div>
                <Link
                  href="/analytics"
                  className="text-xs font-semibold text-navy-700 hover:underline"
                >
                  View Full Analytics →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Recipient</th>
                      <th className="px-6 py-3">Amount</th>
                      <th className="px-6 py-3">Beneficiary</th>
                      <th className="px-6 py-3">Risk Assessment</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.recent_transactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-8 text-center text-sm text-slate-500"
                        >
                          No simulated transactions yet. Click{" "}
                          <strong>Load 3 Demo Scenarios Now</strong> above to get started.
                        </td>
                      </tr>
                    ) : (
                      analytics.recent_transactions.map((tx) => (
                        <tr key={tx.id} className="transition-colors hover:bg-slate-50">
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-navy-900">{tx.recipient_name}</p>
                            <p className="text-xs text-slate-500">{tx.purpose}</p>
                          </td>
                          <td className="px-6 py-3.5 font-semibold text-navy-900 tabular-nums">
                            {formatINR(tx.amount)}
                          </td>
                          <td className="px-6 py-3.5 text-xs capitalize text-slate-600">
                            {tx.beneficiary_type}
                          </td>
                          <td className="px-6 py-3.5">
                            <RiskBadge level={tx.risk_level} score={tx.risk_score} />
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-slate-600">
                            {formatStatusLabel(tx.status)}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-500">
                            {formatDate(tx.created_at)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
