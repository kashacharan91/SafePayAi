"use client";

import React, { useState } from "react";
import { ShieldAlert } from "lucide-react";

interface ScamIllustrationCardProps {
  src: string;
  alt: string;
  badge?: string;
  title?: string;
  caption?: string;
  aspect?: "video" | "square" | "wide";
  float?: boolean;
  tone?: "red" | "amber" | "navy";
  className?: string;
}

export function ScamIllustrationCard({
  src,
  alt,
  badge,
  title,
  caption,
  aspect = "video",
  float = false,
  tone = "red",
  className = "",
}: ScamIllustrationCardProps) {
  const [imgError, setImgError] = useState(false);

  const aspectClass =
    aspect === "square"
      ? "aspect-square"
      : aspect === "wide"
        ? "aspect-[16/9]"
        : "aspect-[16/10]";

  const badgeTone = {
    red: "border-red-500/40 bg-red-600/90 text-white",
    amber: "border-amber-400/50 bg-amber-500/90 text-white",
    navy: "border-navy-500/50 bg-navy-900/90 text-emerald-300",
  }[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${
        float ? "animate-float-slow" : ""
      } ${className}`}
    >
      <div className={`relative w-full overflow-hidden bg-slate-100 ${aspectClass}`}>
        {!imgError ? (
          <img
            src={src}
            alt={alt}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-navy-900 p-4 text-center text-white">
            <ShieldAlert className="h-8 w-8 text-emerald-400" />
            <p className="text-xs font-semibold">{title || alt}</p>
          </div>
        )}

        {badge && (
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm ${badgeTone}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            {badge}
          </span>
        )}
      </div>

      {(title || caption) && (
        <div className="p-4">
          {title && (
            <h3 className="text-sm font-bold text-navy-900">{title}</h3>
          )}
          {caption && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{caption}</p>
          )}
        </div>
      )}
    </div>
  );
}
