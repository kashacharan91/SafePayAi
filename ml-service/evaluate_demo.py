"""Evaluate SafePay AI risk scoring on the three core labelled demo scenarios."""

from model.risk_engine import engine_instance

DEMO_SCENARIOS = [
    {
        "name": "Scenario 1: Normal Transaction",
        "expected_level": "LOW",
        "payload": {
            "amount": 2000,
            "beneficiary_type": "existing",
            "recent_tx_count": 2,
            "transaction_hour": 14,
            "purpose": "Monthly groceries",
            "coercion_responses": {
                "pressure_to_transfer": "no",
                "authority_impersonation": "no",
                "threat_of_arrest": "no",
                "instructed_isolation": "no",
                "verification_transfer": "no",
            },
        },
    },
    {
        "name": "Scenario 2: Unusual Transaction (No Coercion)",
        "expected_level": "MEDIUM",
        "payload": {
            "amount": 300000,
            "beneficiary_type": "new",
            "recent_tx_count": 6,
            "transaction_hour": 22,
            "purpose": "Bulk equipment purchase",
            "coercion_responses": {
                "pressure_to_transfer": "no",
                "authority_impersonation": "no",
                "threat_of_arrest": "no",
                "instructed_isolation": "no",
                "verification_transfer": "no",
            },
        },
    },
    {
        "name": "Scenario 3: Possible Digital Arrest Scam",
        "expected_level": "HIGH",
        "payload": {
            "amount": 500000,
            "beneficiary_type": "new",
            "recent_tx_count": 5,
            "transaction_hour": 23,
            "purpose": "Account verification deposit",
            "coercion_responses": {
                "pressure_to_transfer": "yes",
                "authority_impersonation": "yes",
                "threat_of_arrest": "yes",
                "instructed_isolation": "yes",
                "verification_transfer": "yes",
            },
        },
    },
]

if __name__ == "__main__":
    passed = 0
    for s in DEMO_SCENARIOS:
        result = engine_instance.analyse(s["payload"])
        ok = result["risk_level"] == s["expected_level"]
        if ok:
            passed += 1
        print(
            f"[{'PASS' if ok else 'FAIL'}] {s['name']} -> "
            f"score={result['risk_score']}, level={result['risk_level']} "
            f"(expected {s['expected_level']}), anomaly={result['anomaly_score']}, "
            f"coercion={result['coercion_score']}"
        )
    print(f"\nDemo Scenario Accuracy: {passed}/{len(DEMO_SCENARIOS)}")
