# SafePay AI — Intelligent Digital Payment Coercion Detection & Prevention System

SafePay AI is a full-stack fintech cybersecurity web application designed to protect people from digital payment scams involving psychological manipulation, threats, impersonation ("digital arrest" scams), and coercion.

> **Simulation Notice:** SafePay AI uses simulated transactions and illustrative demo data only. It does **not** connect to real bank accounts, process live payments, record calls, or guarantee fraud detection.

---

## Architecture

```
Next.js Frontend (Port 3000)
        │  REST API (Bearer JWT)
        ▼
Express.js Backend (Port 5000)
   ├── Supabase PostgreSQL & Auth (auto-falls back to local demo JSON store if keys are empty)
   └── HTTP POST /analyse ──► Python ML Service (Port 8000, Flask + Scikit-learn Isolation Forest)
```

---

## Project Structure

```
SafePay-Ai/
├── .env.example              # Combined env variable template
├── database/
│   ├── schema.sql            # Supabase PostgreSQL schema + RLS policies
│   └── seed.sql              # Optional demo seed data (3 scenarios)
├── ml-service/
│   ├── app.py                # Flask REST service (/health, /analyse, /assess-coercion)
│   ├── train_model.py        # Trains and saves Isolation Forest + StandardScaler
│   ├── evaluate_demo.py      # Evaluates the 3 labelled demo scenarios
│   ├── model/risk_engine.py  # Explainable risk scoring engine
│   ├── data/sample_dataset.csv
│   └── requirements.txt
├── backend/
│   ├── src/index.ts          # Express server entry point
│   ├── src/config.ts
│   ├── src/db/               # Supabase adapter + local demo fallback store
│   ├── src/services/mlClient.ts
│   ├── src/middleware/auth.ts
│   └── src/routes/           # auth, transactions, coercion, dashboard, trustedContacts, emergency
├── frontend/
│   └── src/
│       ├── app/              # /, /auth, /dashboard, /simulator, /trusted-contacts, /emergency, /analytics, /profile
│       ├── components/       # Logo, Navbar, AppShell, RiskBadge, CoercionQuestionnaire, RiskResultPanel, SmartWarningModal
│       ├── context/AuthContext.tsx
│       └── lib/              # api.ts, types.ts, format.ts, scenarios.ts
└── docs/
    ├── API_DOCUMENTATION.md
    └── DEPLOYMENT.md
```

---

## Key Design Principle

A large transaction **alone** must not automatically be classified as fraud or coercion. SafePay AI calculates and displays two distinct scores:

1. **Financial Anomaly Score** (Scikit-learn Isolation Forest + transparent pattern checks: amount vs baseline, new beneficiary, recent frequency, late-night timing). Pure financial anomalies without coercion signals are capped in `LOW`/`MEDIUM`.
2. **User-Reported Coercion Score** (based solely on the user's voluntary 5-question safety questionnaire). Reporting pressure, authority impersonation, threats of arrest, isolation instructions, or verification transfer requests escalates the warning to `HIGH` priority.

---

## Quick Start (Local Development)

### 1. Python ML Service (Port 8000)

```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python train_model.py
python evaluate_demo.py
python app.py
```

### 2. Backend Express API (Port 5000)

```powershell
cd backend
npm install
copy .env.example .env
# Optional: add SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY in .env
# Leave blank to run in instant local demo storage mode.
npm run dev
```

### 3. Frontend Next.js App (Port 3000)

```powershell
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Demo Account (Local Demo Mode)

- **Email:** `demo@safepay.ai`
- **Password:** `SafePay@2026`

Or click **Auto-fill** on the login page, or register a brand-new account.

---

## Three Included Demo Scenarios

Available directly as one-click buttons inside `/simulator`:

| Scenario | Details | Expected Result |
|---|---|---|
| **Scenario 1: Normal Transaction** | ₹2,000, existing beneficiary, normal hour, no pressure | **Low Risk** (Green) |
| **Scenario 2: Unusual Transaction** | ₹3,00,000, new beneficiary, high frequency, late night, no pressure | **Medium Risk** — Financial anomaly warning (Orange) |
| **Scenario 3: Possible Digital Arrest Scam** | ₹5,00,000, new beneficiary, police impersonation threats & isolation reported | **High Risk** — High-priority coercion warning modal (Red) |

---

## Supabase Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** and run `database/schema.sql`.
3. Optionally run `database/seed.sql` to populate illustrative demo transactions.
4. Copy your `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` into `backend/.env`.

---

## Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## Emergency Resources (India)

- **National Cyber Crime Helpline:** `1930` (24×7 toll-free)
- **Official Reporting Portal:** https://cybercrime.gov.in/
