"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  Send,
  User,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "./Logo";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/live-monitor", label: "Live Monitor", icon: Activity },
  { href: "/simulator", label: "Simulator", icon: Send },
  { href: "/trusted-contacts", label: "Contacts", icon: Users },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/emergency", label: "1930 Help", icon: PhoneCall },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Refs & state for smooth sliding tab indicator pill
  const navRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  useEffect(() => {
    const updatePill = () => {
      if (!user || !navRef.current) {
        setPillStyle((prev) => ({ ...prev, visible: false }));
        return;
      }
      const activeEl = linkRefs.current[pathname];
      if (!activeEl) {
        setPillStyle((prev) => ({ ...prev, visible: false }));
        return;
      }
      setPillStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        visible: true,
      });
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [pathname, user]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={user ? "/dashboard" : "/"}
          className="flex items-center transition-transform duration-200 hover:scale-[1.02]"
        >
          <Logo />
        </Link>

        {/* Desktop nav with sliding animated pill */}
        <nav className="hidden items-center md:flex">
          {user ? (
            <div
              ref={navRef}
              className="relative flex items-center gap-0.5 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1"
            >
              {/* Moving dark-navy indicator pill */}
              <span
                aria-hidden="true"
                className="nav-sliding-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-navy-900 shadow-sm"
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.visible ? 1 : 0,
                }}
              />

              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                const isEmergency = item.href === "/emergency";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    ref={(el) => {
                      linkRefs.current[item.href] = el;
                    }}
                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                      active
                        ? "text-white"
                        : isEmergency
                          ? "text-red-700 hover:text-red-800"
                          : "text-slate-600 hover:text-navy-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href="/#how-it-works"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                How It Works
              </Link>
              <Link
                href="/#features"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                Features
              </Link>
              <Link
                href="/emergency"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
              >
                <PhoneCall className="h-4 w-4" />
                Emergency 1930
              </Link>
            </div>
          )}
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {user ? (
            <>
              <NotificationBell />
              <Link
                href="/profile"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  pathname === "/profile"
                    ? "border-navy-900 bg-navy-50 text-navy-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/auth?mode=login" className="btn-secondary py-2">
                Log In
              </Link>
              <Link href="/auth?mode=register" className="btn-primary py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          {user && <NotificationBell />}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="animate-page-enter border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex flex-col gap-1">
            {user ? (
              <>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? "bg-navy-900 text-white shadow-sm"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  Profile ({user.name})
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/emergency"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  Emergency Helpline 1930
                </Link>
                <Link
                  href="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary mt-1 w-full"
                >
                  Log In
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary mt-1 w-full"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
