"use client";

import React, { useEffect, useState } from "react";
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
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { formatDate, formatINR, formatStatusLabel } from "@/lib/format";
import { AnalyticsResponse } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiRequest<AnalyticsResponse>("/dashboard/analytics");
        if (active) setAnalytics(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    if (user) load();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">
              Welcome, {user?.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Overview of your simulated payment checks and coercion protection activity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/simulator" className="btn-primary">
              <Send className="h-4 w-4" />
              Analyse Payment
            </Link>
            <Link href="/emergency" className="btn-secondary text-red-700 border-red-200 hover:bg-red-50">
              <PhoneCall className="h-4 w-4" />
              Emergency 1930
            </Link>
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
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Simulated
                  </span>
                  <Activity className="h-4 w-4 text-navy-700" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-navy-900">
                  {analytics.summary.total_transactions}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Volume: {formatINR(analytics.summary.total_simulated_volume)}
                </p>
              </div>

              <div className="card p-5 border-emerald-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Safe Transactions
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                  {analytics.summary.safe_transactions}
                </p>
                <p className="mt-1 text-xs text-slate-500">Low risk score (0–34)</p>
              </div>

              <div className="card p-5 border-amber-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    Suspicious / Anomaly
                  </span>
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-amber-700">
                  {analytics.summary.suspicious_transactions}
                </p>
                <p className="mt-1 text-xs text-slate-500">Medium risk score (35–69)</p>
              </div>

              <div className="card p-5 border-red-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-red-700">
                    High-Risk / Coercion
                  </span>
                  <ShieldAlert className="h-4 w-4 text-red-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-red-700">
                  {analytics.summary.high_risk_transactions}
                </p>
                <p className="mt-1 text-xs text-slate-500">High-priority warning (70+)</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Transaction Activity Bar Chart */}
              <div className="card p-6 lg:col-span-3">
                <h2 className="text-base font-bold text-navy-900">Transaction Activity</h2>
                <p className="text-xs text-slate-500">
                  Simulated transactions grouped by day and risk category
                </p>
                <div className="mt-4 h-64">
                  {analytics.activity_trend.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">
                      No transactions analysed yet. Run a demo scenario to populate charts.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.activity_trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#475569" }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                        <Tooltip />
                        <Bar dataKey="safe" name="Low Risk" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="medium" name="Medium Risk" stackId="a" fill="#F59E0B" />
                        <Bar dataKey="high" name="High Risk" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Risk Distribution Donut Chart */}
              <div className="card p-6 lg:col-span-2">
                <h2 className="text-base font-bold text-navy-900">Risk Distribution</h2>
                <p className="text-xs text-slate-500">
                  Breakdown across all simulated checks
                </p>
                <div className="mt-4 h-52">
                  {analytics.summary.total_transactions === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">
                      No data yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.risk_distribution.filter((d) => d.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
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
                  )}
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

            {/* Quick Access Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Link
                href="/simulator"
                className="card-navy flex items-center justify-between p-5 transition-colors hover:bg-navy-800"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Protection Layer
                  </p>
                  <p className="mt-1 text-base font-bold">Payment Simulator</p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Test 3 demo scenarios or custom transfers
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-emerald-400" />
              </Link>

              <Link
                href="/trusted-contacts"
                className="card flex items-center justify-between p-5 transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Safety Network
                  </p>
                  <p className="mt-1 text-base font-bold text-navy-900">Trusted Contacts</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Request optional verification from family
                  </p>
                </div>
                <Users className="h-5 w-5 shrink-0 text-navy-700" />
              </Link>

              <Link
                href="/analytics"
                className="card flex items-center justify-between p-5 transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Model Insights
                  </p>
                  <p className="mt-1 text-base font-bold text-navy-900">Fraud Analytics</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Inspect anomaly trends & demo accuracy
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-navy-700" />
              </Link>
            </div>

            {/* Recent Transaction History */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-navy-900">Recent Transaction History</h2>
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
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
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
                          No simulated transactions yet. Click &ldquo;Analyse Payment&rdquo; to start.
                        </td>
                      </tr>
                    ) : (
                      analytics.recent_transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-navy-900">{tx.recipient_name}</p>
                            <p className="text-xs text-slate-500">{tx.purpose}</p>
                          </td>
                          <td className="px-6 py-3.5 font-semibold text-navy-900">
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
