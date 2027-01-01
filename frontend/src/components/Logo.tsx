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
        className={`${textSize} font-bold tracking-tight ${
          variant === "light" ? "text-white" : "text-navy-900"
        }`}
      >
        SafePay <span className={variant === "light" ? "text-emerald-400" : "text-emerald-600"}>AI</span>
      </span>
    </span>
  );
}
