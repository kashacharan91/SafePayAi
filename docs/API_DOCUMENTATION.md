# SafePay AI — REST API Documentation

Base URL (local): `http://localhost:5000/api`

Protected routes require the header:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Health Check

### `GET /api/health`
Checks Express API status, active database mode (`supabase` or `local_demo`), and Python ML service reachability.

---

## 2. Authentication & Profile

### `POST /api/auth/register`
Registers a new user (Supabase Auth when configured, local bcrypt store in demo mode).

Request body:
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "StrongPassword123",
  "phone": "+91-98000-00001"
}
```
Response `201 Created`: returns `{ token, user, auth_provider }`.

### `POST /api/auth/login`
Authenticates an existing user and returns `{ token, user, auth_provider }`.

### `POST /api/auth/logout`
Returns logout confirmation. Client discards stored token.

### `GET /api/auth/me` *(Auth required)*
Returns the current user's profile and spending baseline.

### `PUT /api/auth/profile` *(Auth required)*
Updates `name`, `phone`, `typical_avg_amount`, or `typical_max_amount`.

---

## 3. Transactions & AI Risk Analysis

### `POST /api/transactions/analyse` *(Auth required)*
Runs the Python Isolation Forest + Explainable Rule Engine (with deterministic fallback if the Python service is offline), stores the transaction and assessment, and returns the full breakdown.

Request body:
```json
{
  "recipient_name": "National Verification Desk (Fictional)",
  "recipient_identifier": "verify.hold.demo@bank",
  "amount": 500000,
  "purpose": "Account verification deposit",
  "beneficiary_type": "new",
  "recent_tx_count": 5,
  "transaction_hour": 23,
  "coercion_responses": {
    "pressure_to_transfer": "yes",
    "authority_impersonation": "yes",
    "threat_of_arrest": "yes",
    "instructed_isolation": "yes",
    "verification_transfer": "yes"
  }
}
```

Response `201 Created`:
```json
{
  "transaction": { "id": "...", "risk_score": 92, "risk_level": "HIGH", "status": "paused" },
  "risk_assessment": {
    "anomaly_score": 58,
    "coercion_score": 95,
    "anomaly_indicators": ["Unusually large transaction compared to historical baseline", "New beneficiary"],
    "coercion_indicators": ["User reported external pressure to transfer money"],
    "explanation": "Potential Payment Coercion Detected...",
    "recommendations": ["Pause the payment immediately", "..."],
    "scoring_source": "ml_service"
  }
}
```

### `GET /api/transactions/history` *(Auth required)*
Returns the authenticated user's simulated transaction history with nested `risk_assessment` records.

### `GET /api/transactions/:id` *(Auth required)*
Returns a single transaction owned by the user.

### `PATCH /api/transactions/:id/status` *(Auth required)*
Updates transaction simulation status (`analysed`, `paused`, `cancelled`, `verification_requested`, `completed_simulation`).

---

## 4. Coercion Questionnaire Assessment

### `POST /api/coercion/assess`
Independently evaluates the 5 voluntary safety questionnaire answers (`yes`, `no`, `not_sure`) and returns `coercion_score`, `coercion_indicators`, `risk_level`, `warning_message`, and `recommendations`.

---

## 5. Dashboard & Fraud Analytics

### `GET /api/dashboard/analytics` *(Auth required)*
Query param: `?scope=user` (default) or `?scope=all` (for the Fraud Analytics demo dashboard).

Returns:
- `summary` (totals, safe, suspicious, high-risk, volume, avg risk score)
- `risk_distribution` (pie chart data)
- `activity_trend` (daily stacked/line chart data)
- `common_anomalies` (bar chart data)
- `demo_performance` (labelled Scenario 1, 2, 3 match rate)
- `recent_transactions`

---

## 6. Trusted Contacts & Verification Requests

### `GET /api/trusted-contacts` *(Auth required)*
Returns `{ contacts, verification_requests }`.

### `POST /api/trusted-contacts` *(Auth required)*
Adds a trusted contact (`contact_name`, `relationship`, `contact_details`).

### `DELETE /api/trusted-contacts/:id` *(Auth required)*
Removes a trusted contact.

### `POST /api/trusted-contacts/verification-requests` *(Auth required)*
Creates a consent-based verification request for a simulated transaction and marks the transaction as `verification_requested`.

### `PATCH /api/trusted-contacts/verification-requests/:id` *(Auth required)*
Updates a verification request status (`pending`, `approved`, `flagged`, `cancelled`).

---

## 7. Emergency Guidance

### `GET /api/emergency-guidance` *(Public)*
Returns India's National Cyber Crime Helpline (`1930`), official portal (`https://cybercrime.gov.in/`), immediate action steps, red flags, and credentials to never share.

---

## Python ML Microservice Endpoints (`http://localhost:8000`)

- `GET /health` — Service and model readiness.
- `GET /model-info` — Feature list and risk bands.
- `POST /analyse` — Runs Isolation Forest + rule-based explainable scoring.
- `POST /assess-coercion` — Evaluates coercion questionnaire answers only.
