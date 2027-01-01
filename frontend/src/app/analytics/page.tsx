"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { RiskBadge } from "@/components/RiskBadge";
import { apiRequest } from "@/lib/api";
import { formatDateTime, formatINR, formatStatusLabel } from "@/lib/format";
import { AnalyticsResponse, Transaction } from "@/lib/types";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [aRes, tRes] = await Promise.all([
          apiRequest<AnalyticsResponse>("/dashboard/analytics?scope=all"),
          apiRequest<{ transactions: Transaction[] }>("/transactions/history"),
        ]);
        if (active) {
          setAnalytics(aRes);
          setTransactions(tRes.transactions);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load fraud analytics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Fraud & Coercion Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Admin/demo analytics dashboard showing risk distribution, anomaly frequency, and
            detection performance across labelled demo scenarios.
          </p>
        </div>

        {loading && (
          <div className="card flex items-center justify-center py-16 text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-navy-900" />
            Computing analytics...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {!loading && analytics && (
          <>
            {/* Summary row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Analysed
                </p>
                <p className="mt-1 text-3xl font-extrabold text-navy-900">
                  {analytics.summary.total_transactions}
                </p>
              </div>
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Average Risk Score
                </p>
                <p className="mt-1 text-3xl font-extrabold text-navy-900">
                  {analytics.summary.average_risk_score}
                  <span className="text-base font-medium text-slate-400">/100</span>
                </p>
              </div>
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  High-Risk Flagged
                </p>
                <p className="mt-1 text-3xl font-extrabold text-red-600">
                  {analytics.summary.high_risk_transactions}
                </p>
              </div>
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Demo Scenario Accuracy
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                  {analytics.demo_performance.accuracy_percent}%
                </p>
                <p className="text-xs text-slate-500">
                  {analytics.demo_performance.passed}/{analytics.demo_performance.evaluated} passed
                </p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Suspicious Transaction Trends */}
              <div className="card p-6">
                <h2 className="text-base font-bold text-navy-900">
                  Suspicious & High-Risk Trends
                </h2>
                <p className="text-xs text-slate-500">Daily count by risk category</p>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.activity_trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="safe" name="Low" stroke="#10B981" strokeWidth={2} />
                      <Line type="monotone" dataKey="medium" name="Medium" stroke="#F59E0B" strokeWidth={2} />
                      <Line type="monotone" dataKey="high" name="High" stroke="#EF4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Risk Distribution */}
              <div className="card p-6">
                <h2 className="text-base font-bold text-navy-900">Risk Distribution</h2>
                <p className="text-xs text-slate-500">Proportion of Low, Medium, and High risk</p>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.risk_distribution.filter((d) => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={88}
                        label
                      >
                        {analytics.risk_distribution
                          .filter((d) => d.value > 0)
                          .map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Common Anomaly Types */}
            <div className="card p-6">
              <h2 className="text-base font-bold text-navy-900">
                Most Common Anomaly & Coercion Indicators
              </h2>
              <p className="text-xs text-slate-500">
                Frequency across all analysed simulated transactions
              </p>
              <div className="mt-4 h-72">
                {analytics.common_anomalies.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No indicators recorded yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.common_anomalies}
                      layout="vertical"
                      margin={{ left: 20, right: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={220}
                        tick={{ fontSize: 11, fill: "#334155" }}
                      />
                      <Tooltip />
                      <Bar dataKey="count" name="Occurrences" fill="#0F1F3A" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Labelled Demo Scenario Performance */}
            <div className="card overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-bold text-navy-900">
                  Detection Performance on Labelled Demo Scenarios
                </h2>
                <p className="text-xs text-slate-500">
                  Illustrative benchmark verifying separation of financial anomalies and coercion
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Scenario</th>
                      <th className="px-6 py-3">Expected</th>
                      <th className="px-6 py-3">Detected</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.demo_performance.scenarios.map((s) => (
                      <tr key={s.scenario}>
                        <td className="px-6 py-3.5 font-medium text-navy-900">{s.scenario}</td>
                        <td className="px-6 py-3.5 text-xs font-semibold text-slate-700">
                          {s.expected_level}
                        </td>
                        <td className="px-6 py-3.5 text-xs font-semibold text-slate-700">
                          {s.detected_level}
                        </td>
                        <td className="px-6 py-3.5 text-sm font-semibold text-navy-900">
                          {s.risk_score !== null ? `${Math.round(s.risk_score)}/100` : "—"}
                        </td>
                        <td className="px-6 py-3.5">
                          {s.passed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Match
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200">
                              <XCircle className="h-3.5 w-3.5" />{" "}
                              {s.detected_level === "NOT_RUN" ? "Not run" : "Mismatch"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transaction History with Breakdown Modal */}
            <div className="card overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-bold text-navy-900">
                  Transaction History & Risk Breakdown
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Recipient</th>
                      <th className="px-6 py-3">Amount</th>
                      <th className="px-6 py-3">Risk Level</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Timestamp</th>
                      <th className="px-6 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 font-medium text-navy-900">
                          {tx.recipient_name}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-navy-900">
                          {formatINR(tx.amount)}
                        </td>
                        <td className="px-6 py-3.5">
                          <RiskBadge level={tx.risk_level} score={tx.risk_score} />
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-600">
                          {formatStatusLabel(tx.status)}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {formatDateTime(tx.created_at)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => setSelectedTx(tx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5" /> Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">{analytics.data_notice}</p>
          </>
        )}

        {/* Risk Breakdown Modal */}
        {selectedTx && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <RiskBadge level={selectedTx.risk_level} score={selectedTx.risk_score} />
                  <h3 className="mt-2 text-lg font-bold text-navy-900">
                    {selectedTx.recipient_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {formatINR(selectedTx.amount)} · {selectedTx.purpose} ·{" "}
                    {selectedTx.beneficiary_type} beneficiary
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTx(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {selectedTx.risk_assessment ? (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                      <p className="text-xs text-slate-500">Anomaly Score</p>
                      <p className="text-xl font-bold text-amber-700">
                        {Math.round(selectedTx.risk_assessment.anomaly_score)}/100
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                      <p className="text-xs text-slate-500">Coercion Score</p>
                      <p className="text-xl font-bold text-red-700">
                        {Math.round(selectedTx.risk_assessment.coercion_score)}/100
                      </p>
                    </div>
                  </div>
                  <p className="text-slate-700">{selectedTx.risk_assessment.explanation}</p>
                  <p className="text-[11px] text-slate-500">
                    Model: {selectedTx.risk_assessment.model_name} (
                    {selectedTx.risk_assessment.scoring_source})
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">No detailed breakdown available.</p>
              )}

              <div className="mt-5 flex justify-end">
                <button onClick={() => setSelectedTx(null)} className="btn-primary">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
