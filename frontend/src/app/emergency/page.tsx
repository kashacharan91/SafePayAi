"use client";

import React, { useEffect, useState } from "react";
import {
  AlertOctagon,
  ExternalLink,
  Lock,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ScamIllustrationCard } from "@/components/ScamIllustrationCard";
import { apiRequest } from "@/lib/api";
import { EmergencyGuidance } from "@/lib/types";

const DEFAULT_GUIDANCE: EmergencyGuidance = {
  helpline: {
    name: "National Cyber Crime Helpline (India)",
    number: "1930",
    availability: "24×7 toll-free",
    description:
      "Call 1930 immediately if you suspect financial cyber fraud or digital arrest coercion. Early reporting increases the chance of freezing fraudulent transfers.",
  },
  portal: {
    name: "National Cyber Crime Reporting Portal",
    url: "https://cybercrime.gov.in/",
    description:
      "File an official online cybercrime complaint with transaction reference numbers, screenshots, and caller details.",
  },
  immediateSteps: [
    {
      step: 1,
      title: "Pause the transfer and disconnect",
      detail:
        "Hang up any video or voice call demanding urgent payment. No genuine police officer, CBI official, judge, or bank employee will keep you on a video call to demand money.",
    },
    {
      step: 2,
      title: "Contact a trusted person",
      detail:
        "Speak with a family member, close friend, or colleague immediately. Scammers rely on secrecy and isolation to prevent you from verifying their claims.",
    },
    {
      step: 3,
      title: "Call your bank immediately",
      detail:
        "If money was already transferred or credentials were shared, contact your bank's official fraud helpline to freeze accounts, block UPI/cards, and raise a dispute.",
    },
    {
      step: 4,
      title: "Report on 1930 and cybercrime.gov.in",
      detail:
        "Report the incident as quickly as possible with UTR/transaction IDs, beneficiary account details, phone numbers, and chat screenshots.",
    },
  ],
  neverShare: [
    "One-Time Passwords (OTPs)",
    "UPI PINs or MPINs",
    "Net banking passwords or ATM PINs",
    "CVV numbers or card expiry details",
    "Remote screen-sharing access (AnyDesk, TeamViewer, etc.)",
  ],
  redFlags: [
    "Claims of 'Digital Arrest' over WhatsApp, Skype, or video calls",
    "Threats of immediate arrest, frozen bank accounts, or court warrants unless you pay",
    "Requests to transfer funds to a 'verification account' or 'RBI/CBI safe account'",
    "Strict instructions not to inform your family, friends, or bank branch",
    "Extreme time pressure demanding payment within minutes",
  ],
  disclaimer:
    "SafePay AI provides educational safety guidance. Always verify emergencies through official government and banking channels.",
};

export default function EmergencyPage() {
  const [guidance, setGuidance] = useState<EmergencyGuidance>(DEFAULT_GUIDANCE);

  useEffect(() => {
    apiRequest<EmergencyGuidance>("/emergency-guidance")
      .then((data) => setGuidance(data))
      .catch(() => {
        // Keep built-in verified emergency details visible even if backend is offline
      });
  }, []);

  return (
    <AppShell requireAuth={false}>
      <div className="space-y-8">
        {/* Urgent banner */}
        <div className="overflow-hidden rounded-2xl border border-red-300 bg-navy-900 text-white shadow-lg">
          <div className="grid gap-6 p-8 lg:grid-cols-3 lg:items-center">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-600/20 border border-red-500/40 px-3 py-1 text-xs font-semibold text-red-300">
                <AlertOctagon className="h-4 w-4" />
                Immediate Emergency Assistance
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
                {guidance.helpline.name}:{" "}
                <span className="text-red-400">{guidance.helpline.number}</span>
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {guidance.helpline.description}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href={`tel:${guidance.helpline.number}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 text-base font-bold text-white transition-colors hover:bg-red-700"
              >
                <PhoneCall className="h-5 w-5" />
                Dial {guidance.helpline.number} ({guidance.helpline.availability})
              </a>
              <a
                href={guidance.portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
              >
                Report at cybercrime.gov.in
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Immediate Steps */}
        <div>
          <h2 className="text-xl font-bold text-navy-900">What To Do Right Now</h2>
          <p className="mt-1 text-sm text-slate-600">
            Follow these four steps calmly if you believe someone is pressuring or scamming you.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {guidance.immediateSteps.map((item) => (
              <div key={item.step} className="card p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-sm font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-navy-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Never Share & Red Flags */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6 border-red-200">
            <h2 className="flex items-center gap-2 text-lg font-bold text-red-800">
              <Lock className="h-5 w-5" />
              Never Share These Details
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              No bank, police officer, or government official will ever ask you for:
            </p>
            <div className="mt-4">
              <ScamIllustrationCard
                src="/images/scam-password-call.jpg"
                alt="Masked scammer asking for banking password"
                badge="Never Share"
                aspect="wide"
                tone="red"
              />
            </div>
            <ul className="mt-4 space-y-2.5">
              {guidance.neverShare.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2.5 rounded-lg border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-900"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 border-amber-200">
            <h2 className="flex items-center gap-2 text-lg font-bold text-amber-800">
              <ShieldCheck className="h-5 w-5" />
              Common Digital Arrest Scam Red Flags
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              If any of these occur during a phone or video call, disconnect immediately:
            </p>
            <div className="mt-4">
              <ScamIllustrationCard
                src="/images/scam-police-calling.png"
                alt="Fake police calling screen awareness"
                badge="Scam Tactic"
                aspect="wide"
                tone="amber"
              />
            </div>
            <ul className="mt-4 space-y-2.5">
              {guidance.redFlags.map((flag, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-amber-100 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950"
                >
                  <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  {flag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Bank Note */}
        <div className="card bg-slate-100 p-5 text-sm text-slate-700">
          <p className="font-semibold text-navy-900">Contacting Your Bank</p>
          <p className="mt-1">
            Always use the official phone number printed on the back of your debit/credit card or
            on your bank&apos;s verified website. Never call numbers sent via SMS, WhatsApp, or
            unknown search ads.
          </p>
          <p className="mt-3 text-xs text-slate-500">{guidance.disclaimer}</p>
        </div>
      </div>
    </AppShell>
  );
}
