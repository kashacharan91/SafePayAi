# SafePay AI — Deployment Guide

SafePay AI consists of three services plus a Supabase PostgreSQL database:

1. **Database:** Supabase (PostgreSQL + Auth + RLS)
2. **ML Service:** Python Flask + Scikit-learn (Render / Railway / Fly.io)
3. **Backend API:** Node.js + Express.js (Render / Railway / Fly.io)
4. **Frontend:** Next.js 14 (Vercel)

---

## Step 1: Database (Supabase)

1. Create a new Supabase project.
2. Navigate to **SQL Editor** → run `database/schema.sql`.
3. Optionally run `database/seed.sql` for sample demo records.
4. From **Settings → API**, copy:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

---

## Step 2: Deploy Python ML Service (Render / Railway)

- **Root Directory:** `ml-service`
- **Build Command:**
  ```bash
  pip install -r requirements.txt && python train_model.py
  ```
- **Start Command:**
  ```bash
  gunicorn app:app --bind 0.0.0.0:$PORT
  ```
- **Environment Variables:**
  - `FLASK_DEBUG=false`

Note the deployed URL (e.g., `https://safepay-ml.onrender.com`).

---

## Step 3: Deploy Backend Express API (Render / Railway)

- **Root Directory:** `backend`
- **Build Command:**
  ```bash
  npm install && npm run build
  ```
- **Start Command:**
  ```bash
  npm start
  ```
- **Environment Variables:**
  - `NODE_ENV=production`
  - `PORT=5000` (or platform-injected port)
  - `JWT_SECRET=<strong-random-32+-char-secret>`
  - `CORS_ORIGIN=https://your-frontend.vercel.app`
  - `SUPABASE_URL=<your-supabase-url>`
  - `SUPABASE_ANON_KEY=<your-anon-key>`
  - `SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>`
  - `ML_SERVICE_URL=https://safepay-ml.onrender.com`

---

## Step 4: Deploy Frontend Next.js App (Vercel)

- **Root Directory:** `frontend`
- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`
  - `NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>`

After Vercel gives you your live domain, update `CORS_ORIGIN` on the backend service to match it exactly.

---

## Post-Deployment Checklist

- Verify `GET https://your-ml-service/health` returns `{"status": "ok"}`.
- Verify `GET https://your-backend/api/health` returns `database_mode: "supabase"` and `ml_service_reachable: true`.
- Open the frontend URL and run Scenarios 1, 2, and 3 in `/simulator`.
- Confirm `/emergency` loads even when signed out.
