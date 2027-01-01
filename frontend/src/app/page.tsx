import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  Lock,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Navbar } from "@/components/Navbar";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Simulated Payment Check",
    description:
      "Enter payment details—amount, recipient, beneficiary type, and recent transfer activity—before any money leaves.",
    icon: ShieldCheck,
  },
  {
    step: "02",
    title: "Isolation Forest Anomaly Analysis",
    description:
      "Our Python ML engine compares patterns against baseline spending without automatically labelling large legitimate transfers as fraud.",
    icon: Brain,
  },
  {
    step: "03",
    title: "Consent-Based Safety Questionnaire",
    description:
      "Answer 5 short voluntary questions to surface pressure, authority impersonation, threats, or isolation tactics.",
    icon: Eye,
  },
  {
    step: "04",
    title: "Smart Warning & Trusted Verification",
    description:
      "Receive explainable risk reasons, pause the payment, notify a trusted contact, or reach India's 1930 cybercrime helpline.",
    icon: Users,
  },
];

const KEY_FEATURES = [
  {
    title: "Explainable AI Risk Engine",
    description:
      "Separates financial anomaly score from user-reported coercion score with clear, human-readable reasoning.",
    icon: Brain,
  },
  {
    title: "Digital Arrest Scam Detection",
    description:
      "Specifically recognizes psychological manipulation tactics such as fake police, CBI, or court verification demands.",
    icon: ShieldAlert,
  },
  {
    title: "Trusted Contact Verification",
    description:
      "Consent-based safety network allowing users to add family or friends and request an optional second opinion.",
    icon: Users,
  },
  {
    title: "Privacy-First Architecture",
    description:
      "Zero secret call recording, message reading, or background surveillance. You remain in complete control.",
    icon: Lock,
  },
  {
    title: "Smart Warning System",
    description:
      "Calm, actionable warning screens that guide users to pause and verify—never silently blocking legitimate transfers.",
    icon: AlertTriangle,
  },
  {
    title: "Emergency 1930 Guidance",
    description:
      "Dedicated emergency page with India's 24x7 cybercrime helpline (1930), official portal link, and golden-hour steps.",
    icon: PhoneCall,
  },
];

const DEMO_STATS = [
  { value: "3", label: "Interactive Demo Scenarios", note: "Illustrative" },
  { value: "5", label: "Coercion Safety Signals", note: "Consent-based" },
  { value: "24×7", label: "India Cybercrime Helpline", note: "Dial 1930" },
  { value: "100%", label: "Explainable Risk Scores", note: "Transparent" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-600 bg-navy-800 px-3.5 py-1 text-xs font-medium text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              AI-Powered Digital Payment Coercion Protection
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
              Your Money. Your Safety. Your Control.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Scammers impersonate police officers, CBI officials, or bank staff to frighten
              victims into urgent transfers while isolating them from family. SafePay AI adds
              an intelligent, consent-based protection layer that detects both transaction
              anomalies and psychological coercion before money is sent.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/auth?mode=register"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth?mode=login"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
              >
                Try Demo Account
              </Link>
            </div>

            <p className="mt-5 text-xs text-slate-400">
              Hackathon simulation environment · No real bank accounts or live payments are connected.
            </p>
          </div>

          {/* Right illustrative preview panel */}
          <div className="rounded-2xl border border-navy-700 bg-navy-800/90 p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-navy-700 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Illustrative Risk Assessment
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  Scenario 3 · Possible Digital Arrest Scam
                </p>
              </div>
              <span className="rounded-full border border-red-500/40 bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300">
                High Risk (92)
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-navy-700 bg-navy-900/70 p-3.5">
                <p className="text-xs text-slate-400">Simulated Amount</p>
                <p className="mt-1 text-xl font-bold text-white">₹5,00,000</p>
                <p className="mt-0.5 text-[11px] text-amber-400">New beneficiary</p>
              </div>
              <div className="rounded-lg border border-navy-700 bg-navy-900/70 p-3.5">
                <p className="text-xs text-slate-400">Risk Separation</p>
                <p className="mt-1 text-sm font-semibold text-amber-300">Anomaly: 58/100</p>
                <p className="mt-0.5 text-sm font-semibold text-red-300">Coercion: 95/100</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-100">
              <div className="flex items-center gap-2 font-semibold text-red-200">
                <ShieldAlert className="h-4 w-4" />
                Potential Payment Coercion Detected
              </div>
              <p className="leading-relaxed text-red-100/90">
                &ldquo;Government agencies do not require you to transfer money to prove your
                innocence. Pause this payment and contact a trusted person.&rdquo;
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1 border border-navy-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Pause Payment
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1 border border-navy-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Contact Trusted Person
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1 border border-navy-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Report 1930
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Illustrative Statistics */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
            System Highlights (Illustrative / Demo Figures)
          </p>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {DEMO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm"
              >
                <p className="text-3xl font-extrabold text-navy-900">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{stat.label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900">
              How SafePay AI Works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Four transparent steps that combine financial anomaly detection with human-reported
              coercion signals.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-bold text-slate-400">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="border-t border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900">
              Built for Modern Fintech Safety
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Traditional banks verify account authenticity. SafePay AI helps protect the person
              behind the transaction.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-navy-900">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency Banner */}
      <section className="bg-navy-900 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold">Suspect a Digital Arrest Scam Right Now?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Hang up, pause any transfer, and contact India&apos;s National Cyber Crime Helpline immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/emergency"
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <PhoneCall className="h-4 w-4" />
              Emergency Guidance (1930)
            </Link>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700"
            >
              cybercrime.gov.in
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-slate-600">
              Intelligent Digital Payment Coercion Detection and Prevention System.
              Educational hackathon demonstration using simulated transactions only.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-navy-900">Safety Resources</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>National Cybercrime Helpline (India): <strong>1930</strong></li>
              <li>
                Official Portal:{" "}
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-navy-700 underline hover:text-navy-900"
                >
                  https://cybercrime.gov.in/
                </a>
              </li>
              <li>Never share OTPs, UPI PINs, or banking passwords.</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-navy-900">Application Notice</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Contact: safety-demo@safepay.ai (Demo)</li>
              <li>Does not connect to real bank accounts.</li>
              <li>Does not guarantee fraud detection.</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SafePay AI · Prototype for Digital Payment Safety Awareness
        </div>
      </footer>
    </div>
  );
}
