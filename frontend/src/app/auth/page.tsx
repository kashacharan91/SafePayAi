"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";

function AuthFormContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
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
    setEmail("demo@safepay.ai");
    setPassword("SafePay@2026");
    setError(null);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left branding panel */}
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <Link href="/">
          <Logo variant="light" />
        </Link>
        <div className="max-w-md space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-navy-600 bg-navy-800 px-3 py-1 text-xs font-medium text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Session
          </div>
          <h1 className="text-3xl font-extrabold leading-tight">
            Defend against payment coercion before funds leave your account.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Run realistic payment simulations, answer consent-based coercion checks, manage
            trusted contacts, and inspect explainable Isolation Forest risk scores.
          </p>
        </div>
        <div className="rounded-xl border border-navy-700 bg-navy-800 p-4 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Lock className="h-4 w-4 text-emerald-400" />
            Privacy & Demo Notice
          </div>
          <p className="mt-1.5">
            Supports Supabase Authentication in production and a local demo mode for instant
            evaluation. No real banking credentials are ever requested.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center bg-slate-50 px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Link href="/">
              <Logo />
            </Link>
          </div>

          <div className="card p-8">
            <div className="mb-6 flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${
                  mode === "login"
                    ? "bg-white text-navy-900 shadow-sm"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${
                  mode === "register"
                    ? "bg-white text-navy-900 shadow-sm"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="text-xl font-bold text-navy-900">
              {mode === "login" ? "Welcome back" : "Create your SafePay AI account"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {mode === "login"
                ? "Sign in to access your safety dashboard and payment simulator."
                : "Register to start simulating transactions and testing coercion protection."}
            </p>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="input-field"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91-98000-00000"
                    className="input-field"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={mode === "register" ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {mode === "login" ? "Signing in..." : "Creating account..."}
                  </>
                ) : (
                  <>
                    {mode === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick demo credentials helper */}
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-navy-900">Local Demo Account</p>
                  <p className="mt-0.5">demo@safepay.ai / SafePay@2026</p>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                >
                  Auto-fill
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Need urgent help?{" "}
            <Link href="/emergency" className="font-semibold text-red-700 hover:underline">
              Visit Emergency Assistance (1930)
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
        </div>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}
