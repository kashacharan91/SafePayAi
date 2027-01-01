"use client";

import React from "react";
import { Lock } from "lucide-react";
import { COERCION_QUESTIONS } from "@/lib/scenarios";
import { CoercionAnswer, CoercionResponses } from "@/lib/types";

interface CoercionQuestionnaireProps {
  responses: Required<CoercionResponses>;
  onChange: (key: keyof CoercionResponses, value: CoercionAnswer) => void;
  disabled?: boolean;
}

const OPTIONS: Array<{ value: CoercionAnswer; label: string; activeClass: string }> = [
  {
    value: "yes",
    label: "Yes",
    activeClass: "border-red-600 bg-red-600 text-white",
  },
  {
    value: "not_sure",
    label: "Not sure",
    activeClass: "border-amber-500 bg-amber-500 text-white",
  },
  {
    value: "no",
    label: "No",
    activeClass: "border-emerald-600 bg-emerald-600 text-white",
  },
];

export function CoercionQuestionnaire({
  responses,
  onChange,
  disabled,
}: CoercionQuestionnaireProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-lg border border-navy-200 bg-navy-900/5 p-3 text-xs text-navy-800">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
        <p>
          <strong>Privacy First:</strong> These answers are voluntarily provided by you. SafePay AI
          does not record calls, read messages, or monitor your device in the background.
        </p>
      </div>

      {COERCION_QUESTIONS.map((q, index) => {
        const current = responses[q.key];
        return (
          <div
            key={q.key}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors"
          >
            <p className="text-sm font-semibold text-navy-900">
              {index + 1}. {q.title}
            </p>
            <p className="mt-1 text-xs text-slate-600">{q.helper}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {OPTIONS.map((opt) => {
                const selected = current === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(q.key, opt.value)}
                    className={`rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? opt.activeClass
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    } disabled:opacity-50`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
