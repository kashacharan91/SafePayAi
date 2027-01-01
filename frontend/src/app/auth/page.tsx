"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";

function AuthFormContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [expanded, setExpanded] = useState(initialMode === "register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user, login, register } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters long.");
        }
        await register({ name, email, password, phone: phone || undefined });
      }
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setMode("login");
    setExpanded(true);
    setEmail("demo@safepay.ai");
    setPassword("SafePay@2026");
    setError(null);
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setExpanded(true);
    setError(null);
  };

  const boxHeight = expanded
    ? mode === "register"
      ? "h-[540px]"
      : "h-[450px]"
    : "h-[168px]";
  const boxWidth = expanded ? "w-[min(92vw,400px)]" : "w-[min(92vw,340px)]";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#1e1e26] px-4 py-10 text-white">
      {/* Subtle ambient glow dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-[#ff2770]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#45f3ff]/10 blur-3xl"
      />

      {/* Top minimal bar */}
      <div className="fixed top-0 left-0 right-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="transition-transform hover:scale-[1.02]">
          <Logo variant="light" size="sm" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
      </div>

      {/* Animated Expanding Dual-Neon Box */}
      <div
        onMouseEnter={() => setExpanded(true)}
        onClick={() => {
          if (!expanded) setExpanded(true);
        }}
        className={`neon-login-box ${boxWidth} ${boxHeight} cursor-pointer ${
          expanded ? "cursor-default" : ""
        }`}
      >
        <div
          className={`relative z-10 flex h-full w-full flex-col items-center px-9 transition-all duration-500 ${
            expanded ? "justify-center py-8" : "justify-center"
          }`}
        >
          {/* Compact Recessed Header Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
            }}
            className={`flex items-center justify-center gap-2.5 tracking-[0.22em] font-bold uppercase text-white transition-all duration-500 ${
              expanded
                ? "mb-5 text-lg"
                : "w-full rounded-xl bg-black/25 px-6 py-5 text-xl shadow-[inset_0_10px_22px_rgba(0,0,0,0.45)] border-b border-white/25"
            }`}
          >
            <LogIn
              className="h-5 w-5 text-[#ff2770]"
              style={{ filter: "drop-shadow(0 0 8px #ff2770)" }}
            />
            <span>{mode === "login" ? "LOGIN" : "SIGN UP"}</span>
            <ShieldCheck
              className="h-5 w-5 text-[#ff2770]"
              style={{ filter: "drop-shadow(0 0 8px #ff2770)" }}
            />
          </button>

          {!expanded && (
            <p className="mt-3 text-[11px] font-medium tracking-wide text-slate-400 animate-pulse">
              Hover or click to unlock
            </p>
          )}

          {/* Expandable Form Content */}
          <div
            className={`w-full overflow-hidden transition-all duration-500 ease-out ${
              expanded
                ? "max-h-[420px] opacity-100 translate-y-0"
                : "max-h-0 opacity-0 translate-y-6 pointer-events-none"
            }`}
          >
            {error && (
              <div className="mb-3 flex items-start gap-2 rounded-2xl border border-[#ff2770]/50 bg-[#ff2770]/10 px-3.5 py-2 text-xs text-pink-100">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff2770]" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <input
                  type="text"
                  required={mode === "register"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-full border border-white/70 bg-black/20 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all focus:border-[#45f3ff] focus:shadow-[0_0_12px_rgba(69,243,255,0.3)]"
                />
              )}

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-full border border-white/70 bg-black/20 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all focus:border-[#45f3ff] focus:shadow-[0_0_12px_rgba(69,243,255,0.3)]"
              />

              {mode === "register" && (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="w-full rounded-full border border-white/70 bg-black/20 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all focus:border-[#45f3ff] focus:shadow-[0_0_12px_rgba(69,243,255,0.3)]"
                />
              )}

              <input
                type="password"
                required
                minLength={mode === "register" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-full border border-white/70 bg-black/20 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all focus:border-[#45f3ff] focus:shadow-[0_0_12px_rgba(69,243,255,0.3)]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="neon-cyan-btn mt-1 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {mode === "login" ? "Signing in..." : "Creating account..."}
                  </>
                ) : mode === "login" ? (
                  "Sign in"
                ) : (
                  "Create account"
                )}
              </button>
            </form>

            {/* Bottom links */}
            <div className="mt-4 flex items-center justify-between px-1 text-xs">
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="font-medium text-slate-300 transition-colors hover:text-[#45f3ff]"
              >
                Use Demo Account
              </button>
              <button
                type="button"
                onClick={toggleMode}
                className="font-semibold text-[#ff2770] transition-opacity hover:opacity-80"
                style={{ textShadow: "0 0 10px rgba(255,39,112,0.45)" }}
              >
                {mode === "login" ? "Sign up" : "Log in"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle emergency link */}
      <p className="mt-8 text-xs text-slate-400">
        Need urgent help?{" "}
        <Link href="/emergency" className="font-semibold text-[#45f3ff] hover:underline">
          Cybercrime Helpline 1930
        </Link>
      </p>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#1e1e26]">
          <Loader2 className="h-6 w-6 animate-spin text-[#45f3ff]" />
        </div>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}
