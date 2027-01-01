import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { RiskLevel } from "@/lib/types";

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  size?: "sm" | "md";
}

export function RiskBadge({ level, score, size = "sm" }: RiskBadgeProps) {
  const config = {
    LOW: {
      label: "Low Risk",
      classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
      Icon: CheckCircle2,
    },
    MEDIUM: {
      label: "Medium Risk",
      classes: "bg-amber-50 text-amber-800 border-amber-200",
      Icon: AlertTriangle,
    },
    HIGH: {
      label: "High Risk",
      classes: "bg-red-50 text-red-800 border-red-200",
      Icon: ShieldAlert,
    },
  }[level];

  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1 text-sm"
      } ${config.classes}`}
    >
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{config.label}</span>
      {score !== undefined && <span className="opacity-75">({Math.round(score)})</span>}
    </span>
  );
}
