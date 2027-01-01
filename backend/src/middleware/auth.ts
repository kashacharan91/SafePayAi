import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { supabaseAdmin } from "../db/supabase";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: "user" | "admin";
  };
}

export function signAppToken(user: {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
}): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    config.jwtSecret,
    { expiresIn: "7d" }
  );
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required. Missing Bearer token." });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: "Authentication required. Empty token." });
    return;
  }

  // Try verifying app-issued JWT first
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as {
      sub: string;
      email: string;
      name: string;
      role?: "user" | "admin";
    };
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role || "user",
    };
    next();
    return;
  } catch {
    // Fall through to Supabase JWT validation if configured
  }

  if (supabaseAdmin && config.isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (!error && data.user) {
        req.user = {
          id: data.user.id,
          email: data.user.email || "",
          name: (data.user.user_metadata?.name as string) || data.user.email || "User",
          role: "user",
        };
        next();
        return;
      }
    } catch {
      // Invalid Supabase token
    }
  }

  res.status(401).json({ error: "Invalid or expired session token." });
}
