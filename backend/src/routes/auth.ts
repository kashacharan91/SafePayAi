import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config";
import { dbMode, store } from "../db/store";
import { supabaseAdmin, supabasePublic } from "../db/supabase";
import { AuthenticatedRequest, requireAuth, signAppToken } from "../middleware/auth";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  phone: z.string().trim().max(24).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(24).optional(),
  typical_avg_amount: z.number().positive().max(10000000).optional(),
  typical_max_amount: z.number().positive().max(50000000).optional(),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input" });
    return;
  }

  const { name, email, password, phone } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    // Supabase Auth registration path
    if (config.isSupabaseConfigured && supabaseAdmin) {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: { name, phone },
      });
      if (authError || !authData.user) {
        res.status(400).json({ error: authError?.message || "Could not register account." });
        return;
      }

      const profile = await store.createUser({
        id: authData.user.id,
        name,
        email: normalizedEmail,
        phone,
      });

      const token = signAppToken({
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role,
      });

      res.status(201).json({
        token,
        user: {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          typical_avg_amount: profile.typical_avg_amount,
          typical_max_amount: profile.typical_max_amount,
          role: profile.role,
          created_at: profile.created_at,
        },
        auth_provider: "supabase",
      });
      return;
    }

    // Local demo store registration path
    const existing = await store.findUserByEmail(normalizedEmail);
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name,
      email: normalizedEmail,
      password_hash: passwordHash,
      phone,
    });

    const token = signAppToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        typical_avg_amount: user.typical_avg_amount,
        typical_max_amount: user.typical_max_amount,
        role: user.role,
        created_at: user.created_at,
      },
      auth_provider: dbMode,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    res.status(500).json({ error: message });
  }
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid credentials." });
    return;
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    // Supabase Auth sign-in path
    if (config.isSupabaseConfigured && supabasePublic) {
      const { data, error } = await supabasePublic.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error || !data.user) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }

      let profile = await store.findUserById(data.user.id);
      if (!profile) {
        profile = await store.createUser({
          id: data.user.id,
          name: (data.user.user_metadata?.name as string) || normalizedEmail.split("@")[0],
          email: normalizedEmail,
        });
      }

      const token = signAppToken({
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role,
      });

      res.json({
        token,
        user: {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          typical_avg_amount: profile.typical_avg_amount,
          typical_max_amount: profile.typical_max_amount,
          role: profile.role,
          created_at: profile.created_at,
        },
        auth_provider: "supabase",
      });
      return;
    }

    // Local demo store login path
    const user = await store.findUserByEmail(normalizedEmail);
    if (!user || !user.password_hash) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const token = signAppToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        typical_avg_amount: user.typical_avg_amount,
        typical_max_amount: user.typical_max_amount,
        role: user.role,
        created_at: user.created_at,
      },
      auth_provider: dbMode,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed.";
    res.status(500).json({ error: message });
  }
});

router.post("/logout", (_req, res) => {
  res.json({ message: "Logged out successfully. Clear your client session token." });
});

router.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const user = await store.findUserById(userId);
  if (!user) {
    res.status(404).json({ error: "User profile not found." });
    return;
  }
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      typical_avg_amount: user.typical_avg_amount,
      typical_max_amount: user.typical_max_amount,
      role: user.role,
      created_at: user.created_at,
    },
    storage_mode: dbMode,
  });
});

router.put("/profile", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid profile data." });
    return;
  }

  const updated = await store.updateUserProfile(req.user!.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: "User profile not found." });
    return;
  }

  res.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
      typical_avg_amount: updated.typical_avg_amount,
      typical_max_amount: updated.typical_max_amount,
      role: updated.role,
      created_at: updated.created_at,
    },
  });
});

export default router;
