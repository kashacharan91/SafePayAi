import { Router } from "express";
import { store } from "../db/store";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";

const router = Router();

router.get("/analytics", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const scope = req.query.scope === "all" ? "all" : "user";
    const transactions =
      scope === "all"
        ? await store.getAllTransactionsForAnalytics()
        : await store.getTransactionsByUser(req.user!.id);

    const total = transactions.length;
    const safeCount = transactions.filter((t) => t.risk_level === "LOW").length;
    const mediumCount = transactions.filter((t) => t.risk_level === "MEDIUM").length;
    const highCount = transactions.filter((t) => t.risk_level === "HIGH").length;

    const totalVolume = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const avgRiskScore =
      total > 0
        ? Math.round(
            (transactions.reduce((sum, t) => sum + Number(t.risk_score), 0) / total) * 10
          ) / 10
        : 0;

    // Group by date for activity trend chart
    const trendMap = new Map<
      string,
      { date: string; total: number; safe: number; medium: number; high: number; volume: number }
    >();
    transactions
      .slice()
      .reverse()
      .forEach((tx) => {
        const day = tx.created_at.slice(0, 10);
        const existing = trendMap.get(day) || {
          date: day,
          total: 0,
          safe: 0,
          medium: 0,
          high: 0,
          volume: 0,
        };
        existing.total += 1;
        existing.volume += Number(tx.amount);
        if (tx.risk_level === "LOW") existing.safe += 1;
        else if (tx.risk_level === "MEDIUM") existing.medium += 1;
        else existing.high += 1;
        trendMap.set(day, existing);
      });

    // Aggregate common anomaly and coercion indicators
    const indicatorCounts = new Map<string, number>();
    transactions.forEach((tx) => {
      const a = tx.risk_assessment;
      if (!a) return;
      const allIndicators = [
        ...(a.anomaly_indicators || []),
        ...(a.coercion_indicators || []),
      ];
      allIndicators.forEach((ind) => {
        indicatorCounts.set(ind, (indicatorCounts.get(ind) || 0) + 1);
      });
    });

    const topAnomalies = Array.from(indicatorCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Labelled demo scenario detection accuracy
    const demoChecks = [
      {
        label: "Scenario 1: Normal Transaction",
        expected: "LOW",
        match: transactions.find((t) =>
          (t.scenario_label || "").includes("Scenario 1")
        ),
      },
      {
        label: "Scenario 2: Unusual Transaction",
        expected: "MEDIUM",
        match: transactions.find((t) =>
          (t.scenario_label || "").includes("Scenario 2")
        ),
      },
      {
        label: "Scenario 3: Possible Digital Arrest Scam",
        expected: "HIGH",
        match: transactions.find((t) =>
          (t.scenario_label || "").includes("Scenario 3")
        ),
      },
    ].map((item) => ({
      scenario: item.label,
      expected_level: item.expected,
      detected_level: item.match?.risk_level || "NOT_RUN",
      risk_score: item.match?.risk_score ?? null,
      passed: item.match ? item.match.risk_level === item.expected : false,
    }));

    const runScenarios = demoChecks.filter((d) => d.detected_level !== "NOT_RUN");
    const passedScenarios = runScenarios.filter((d) => d.passed).length;

    res.json({
      summary: {
        total_transactions: total,
        safe_transactions: safeCount,
        suspicious_transactions: mediumCount,
        high_risk_transactions: highCount,
        total_simulated_volume: totalVolume,
        average_risk_score: avgRiskScore,
      },
      risk_distribution: [
        { name: "Low Risk", value: safeCount, color: "#10B981" },
        { name: "Medium Risk", value: mediumCount, color: "#F59E0B" },
        { name: "High Risk", value: highCount, color: "#EF4444" },
      ],
      activity_trend: Array.from(trendMap.values()),
      common_anomalies: topAnomalies,
      demo_performance: {
        scenarios: demoChecks,
        evaluated: runScenarios.length,
        passed: passedScenarios,
        accuracy_percent:
          runScenarios.length > 0
            ? Math.round((passedScenarios / runScenarios.length) * 100)
            : 0,
      },
      recent_transactions: transactions.slice(0, 8),
      data_notice:
        "All metrics reflect illustrative simulated transactions only—not real bank data.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to compute analytics.";
    res.status(500).json({ error: message });
  }
});

export default router;
