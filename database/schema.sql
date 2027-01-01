-- SafePay AI - Supabase PostgreSQL Schema
-- Run this script inside the Supabase SQL Editor.

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users table (mirrors Supabase Auth user profiles)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    typical_avg_amount NUMERIC(14, 2) DEFAULT 5000.00,
    typical_max_amount NUMERIC(14, 2) DEFAULT 25000.00,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Transactions table (simulated transactions only - no real bank data)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    recipient_name TEXT NOT NULL,
    recipient_identifier TEXT NOT NULL DEFAULT 'demo@safepay',
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    purpose TEXT NOT NULL,
    beneficiary_type TEXT NOT NULL CHECK (beneficiary_type IN ('existing', 'new')),
    recent_tx_count INTEGER NOT NULL DEFAULT 1 CHECK (recent_tx_count >= 0),
    transaction_hour INTEGER NOT NULL DEFAULT 12 CHECK (transaction_hour BETWEEN 0 AND 23),
    risk_score NUMERIC(5, 2) NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    risk_level TEXT NOT NULL CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    status TEXT NOT NULL DEFAULT 'analysed' CHECK (status IN ('analysed', 'paused', 'cancelled', 'verification_requested', 'completed_simulation')),
    is_demo_scenario BOOLEAN NOT NULL DEFAULT FALSE,
    scenario_label TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_risk_level ON public.transactions(risk_level);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);

-- 3. Risk assessments table (explainable AI breakdown)
CREATE TABLE IF NOT EXISTS public.risk_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
    anomaly_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
    coercion_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
    anomaly_indicators JSONB NOT NULL DEFAULT '[]'::jsonb,
    coercion_indicators JSONB NOT NULL DEFAULT '[]'::jsonb,
    coercion_responses JSONB DEFAULT '{}'::jsonb,
    explanation TEXT NOT NULL,
    recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
    scoring_source TEXT NOT NULL DEFAULT 'ml_service',
    model_name TEXT NOT NULL DEFAULT 'IsolationForest+RuleEngine',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_risk_assessments_tx_id ON public.risk_assessments(transaction_id);

-- 4. Trusted contacts table (consent-based safety network)
CREATE TABLE IF NOT EXISTS public.trusted_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    contact_name TEXT NOT NULL,
    relationship TEXT DEFAULT 'Family Member',
    contact_details TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trusted_contacts_user_id ON public.trusted_contacts(user_id);

-- 5. Verification requests table (consent-based trusted contact check)
CREATE TABLE IF NOT EXISTS public.verification_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    trusted_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'flagged', 'cancelled')),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_requests_user_id ON public.verification_requests(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies (users can only access their own records)
CREATE POLICY "Users can view own profile"
    ON public.users FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can view own transactions"
    ON public.transactions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
    ON public.transactions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
    ON public.transactions FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can view own risk assessments"
    ON public.risk_assessments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.transactions t
            WHERE t.id = transaction_id AND t.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert own risk assessments"
    ON public.risk_assessments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.transactions t
            WHERE t.id = transaction_id AND t.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own trusted contacts"
    ON public.trusted_contacts FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own verification requests"
    ON public.verification_requests FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
