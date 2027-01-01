"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "./Navbar";

interface AppShellProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export function AppShell({ children, requireAuth = true }: AppShellProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (requireAuth && !loading && !user) {
      router.replace("/auth?mode=login");
    }
  }, [requireAuth, loading, user, router]);

  if (requireAuth && (loading || !user)) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-navy-900" />
            <p className="text-sm font-medium">Loading SafePay AI...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main
        key={pathname}
        className="animate-page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8"
      >
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-navy-700" />
            <span>SafePay AI · Simulated Payment Safety</span>
          </div>
          <span>
            Cybercrime Helpline:{" "}
            <strong className="text-red-700">1930</strong> ·{" "}
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-navy-900"
            >
              cybercrime.gov.in
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
