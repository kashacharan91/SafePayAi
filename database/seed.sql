-- SafePay AI - Illustrative Demo Seed Data
-- Optional: run after schema.sql when using a dedicated demo Supabase project.
-- Note: All names, account identifiers, and amounts are completely fictional.

INSERT INTO public.users (id, name, email, phone, typical_avg_amount, typical_max_amount, role)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Aarav Sharma (Demo)',
    'demo@safepay.ai',
    '+91-98000-00001',
    4500.00,
    25000.00,
    'admin'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.trusted_contacts (id, user_id, contact_name, relationship, contact_details)
VALUES
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Priya Sharma', 'Sister', '+91-98000-11111 / priya.demo@example.com'),
    ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Rajesh Sharma', 'Father', '+91-98000-22222 / rajesh.demo@example.com')
ON CONFLICT (id) DO NOTHING;

-- Scenario 1: Normal Transaction (Low Risk)
INSERT INTO public.transactions (id, user_id, recipient_name, recipient_identifier, amount, purpose, beneficiary_type, recent_tx_count, transaction_hour, risk_score, risk_level, status, is_demo_scenario, scenario_label)
VALUES (
    '20000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Green Basket Groceries',
    'greenbasket.demo@upi',
    2000.00,
    'Monthly groceries',
    'existing',
    2,
    14,
    12.00,
    'LOW',
    'completed_simulation',
    TRUE,
    'Scenario 1: Normal Transaction'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.risk_assessments (transaction_id, anomaly_score, coercion_score, anomaly_indicators, coercion_indicators, explanation, recommendations, scoring_source)
VALUES (
    '20000000-0000-0000-0000-000000000001',
    12.00,
    0.00,
    '[]'::jsonb,
    '[]'::jsonb,
    'Transaction amount aligns closely with typical spending patterns to a known beneficiary during normal hours. No coercion indicators were reported.',
    '["Proceed safely after verifying recipient details","Keep transaction confirmation for your records"]'::jsonb,
    'ml_service'
);

-- Scenario 2: Unusual Transaction (Medium Risk / Financial Anomaly)
INSERT INTO public.transactions (id, user_id, recipient_name, recipient_identifier, amount, purpose, beneficiary_type, recent_tx_count, transaction_hour, risk_score, risk_level, status, is_demo_scenario, scenario_label)
VALUES (
    '20000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Apex Electronics Traders',
    'apextraders.demo@bank',
    300000.00,
    'Bulk equipment purchase',
    'new',
    6,
    22,
    54.00,
    'MEDIUM',
    'paused',
    TRUE,
    'Scenario 2: Unusual Transaction'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.risk_assessments (transaction_id, anomaly_score, coercion_score, anomaly_indicators, coercion_indicators, explanation, recommendations, scoring_source)
VALUES (
    '20000000-0000-0000-0000-000000000002',
    54.00,
    0.00,
    '["Unusually large transaction compared to baseline","New beneficiary","Elevated recent transaction frequency","Unusual transaction timing (late night)"]'::jsonb,
    '[]'::jsonb,
    'Financial anomaly detected: the amount and timing deviate noticeably from normal patterns for a new beneficiary. However, no coercion indicators were reported—a large transfer alone is not proof of fraud.',
    '["Double-check the recipient account details independently","Confirm the invoice or purchase agreement","Consider notifying a trusted contact before proceeding"]'::jsonb,
    'ml_service'
);

-- Scenario 3: Possible Digital Arrest Scam (High Risk / Coercion)
INSERT INTO public.transactions (id, user_id, recipient_name, recipient_identifier, amount, purpose, beneficiary_type, recent_tx_count, transaction_hour, risk_score, risk_level, status, is_demo_scenario, scenario_label)
VALUES (
    '20000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    'National Verification Desk (Fictional)',
    'verify.hold.demo@bank',
    500000.00,
    'Account verification deposit',
    'new',
    5,
    23,
    92.00,
    'HIGH',
    'paused',
    TRUE,
    'Scenario 3: Possible Digital Arrest Scam'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.risk_assessments (transaction_id, anomaly_score, coercion_score, anomaly_indicators, coercion_indicators, explanation, recommendations, scoring_source)
VALUES (
    '20000000-0000-0000-0000-000000000003',
    58.00,
    95.00,
    '["Unusually large transaction compared to baseline","New beneficiary","Elevated recent transaction frequency","Unusual transaction timing (late night)"]'::jsonb,
    '["User reported external pressure to transfer money","Claimed impersonation by police or government official","Threats of arrest or legal action reported","Instructed not to contact family (isolation tactic)","Asked to transfer money for verification purposes"]'::jsonb,
    'High-priority coercion warning: both financial anomalies and multiple psychological manipulation signals are present. Government agencies and police do NOT ask citizens to transfer money for verification or to avoid arrest.',
    '["Pause the payment immediately","Do not share OTPs, UPI PINs, or banking passwords","Contact a trusted family member or friend","Call India Cybercrime Helpline 1930 or report at https://cybercrime.gov.in/","Independently verify any legal notice directly with your local police station"]'::jsonb,
    'ml_service'
);
