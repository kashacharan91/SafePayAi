import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config";

let supabaseAdmin: SupabaseClient | null = null;
let supabasePublic: SupabaseClient | null = null;

if (config.isSupabaseConfigured) {
  const adminKey = config.supabaseServiceRoleKey || config.supabaseAnonKey;
  supabaseAdmin = createClient(config.supabaseUrl, adminKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  if (config.supabaseAnonKey) {
    supabasePublic = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
}

export { supabaseAdmin, supabasePublic };
