"""Train and persist the SafePay AI Isolation Forest model."""

from model.risk_engine import SafePayRiskEngine

if __name__ == "__main__":
    engine = SafePayRiskEngine()
    summary = engine.train_from_csv(save_artifacts=True)
    print("Model trained successfully:")
    print(f"  Samples: {summary['samples']}")
    print(f"  Features: {', '.join(summary['features'])}")
    print(f"  Contamination: {summary['contamination']}")
