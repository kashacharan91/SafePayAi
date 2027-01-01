import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL?.trim() || "";
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY?.trim() || "";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

export const config = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret:
    process.env.JWT_SECRET?.trim() ||
    "safepay-ai-dev-secret-change-in-production-2026",
  corsOrigin: process.env.CORS_ORIGIN?.trim() || "http://localhost:3000",
  supabaseUrl,
  supabaseAnonKey,
  supabaseServiceRoleKey,
  isSupabaseConfigured: Boolean(supabaseUrl && (supabaseServiceRoleKey || supabaseAnonKey)),
  mlServiceUrl: (process.env.ML_SERVICE_URL?.trim() || "http://localhost:8000").replace(
    /\/+$/,
    ""
  ),
};
