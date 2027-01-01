import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config";
import { dbMode } from "./db/store";
import authRoutes from "./routes/auth";
import coercionRoutes from "./routes/coercion";
import dashboardRoutes from "./routes/dashboard";
import emergencyRoutes from "./routes/emergency";
import eventsRoutes from "./routes/events";
import transactionRoutes from "./routes/transactions";
import trustedContactsRoutes from "./routes/trustedContacts";
import { eventHub } from "./services/eventHub";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin.split(",").map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", async (_req, res) => {
  let mlReachable = false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch(`${config.mlServiceUrl}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    mlReachable = resp.ok;
  } catch {
    mlReachable = false;
  }

  res.json({
    status: "ok",
    service: "safepay-ai-backend",
    database_mode: dbMode,
    ml_service_reachable: mlReachable,
    active_live_monitors: eventHub.getActiveClientCount(),
    timestamp: new Date().toISOString(),
  });
});

// Core REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/coercion", coercionRoutes);
app.use("/api/trusted-contacts", trustedContactsRoutes);
app.use("/api/emergency-guidance", emergencyRoutes);
app.use("/api/events", eventsRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// Global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("[SafePay API Error]", err.message);
    res.status(500).json({ error: "Internal server error." });
  }
);

app.listen(config.port, () => {
  console.log(`SafePay AI Backend running on http://localhost:${config.port}`);
  console.log(`Database mode: ${dbMode}`);
  console.log(`ML Service URL: ${config.mlServiceUrl}`);
});
