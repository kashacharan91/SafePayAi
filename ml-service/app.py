"""SafePay AI - Python ML Microservice (Flask + Scikit-learn Isolation Forest)."""

import os
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from model.risk_engine import FEATURE_COLUMNS, engine_instance

load_dotenv()

app = Flask(__name__)
CORS(app)


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "service": "safepay-ml-service",
            "model_trained": engine_instance.is_trained,
            "model_name": "IsolationForest + ExplainableRuleEngine",
        }
    )


@app.route("/model-info", methods=["GET"])
def model_info():
    return jsonify(
        {
            "model": "IsolationForest (scikit-learn)",
            "features": FEATURE_COLUMNS,
            "risk_bands": {
                "LOW": "0 - 34.9",
                "MEDIUM": "35 - 69.9 (financial anomalies without coercion are capped here)",
                "HIGH": "70 - 100 (elevated coercion indicators or combined severe risk)",
            },
            "note": "Scores are illustrative and intended for simulated coercion prevention demos.",
        }
    )


@app.route("/analyse", methods=["POST"])
def analyse():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    try:
        result = engine_instance.analyse(payload)
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": f"ML analysis failed: {exc}"}), 500


@app.route("/assess-coercion", methods=["POST"])
def assess_coercion():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    responses = payload.get("coercion_responses") or {}
    coercion_score, indicators, has_strong = engine_instance._evaluate_coercion(responses)
    risk_level = "HIGH" if has_strong else ("MEDIUM" if coercion_score > 0 else "LOW")

    return jsonify(
        {
            "coercion_score": coercion_score,
            "coercion_indicators": indicators,
            "has_strong_coercion": has_strong,
            "coercion_risk_level": risk_level,
        }
    )


if __name__ == "__main__":
    host = os.getenv("ML_HOST", "0.0.0.0")
    port = int(os.getenv("ML_PORT", "8000"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    app.run(host=host, port=port, debug=debug)
