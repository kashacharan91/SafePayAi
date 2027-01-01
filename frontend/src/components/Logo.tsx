import { ShieldCheck } from "lucide-react";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md";
}

export function Logo({ variant = "dark", size = "md" }: LogoProps) {
  const iconBox = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconBox} inline-flex items-center justify-center rounded-lg ${
          variant === "light"
            ? "bg-white text-navy-900"
            : "bg-navy-900 text-white"
        }`}
      >
        <ShieldCheck className={iconSize} strokeWidth={2.2} />
      </span>
      <span
        className={`inline-flex items-center gap-1.5 ${textSize} font-bold tracking-tight ${
          variant === "light" ? "text-white" : "text-navy-900"
        }`}
      >
        <span>SafePay</span>
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold tracking-wide ${
            variant === "light"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          AI
        </span>
      </span>
    </span>
  );
}
