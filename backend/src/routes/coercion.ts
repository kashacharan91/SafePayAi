import { Router } from "express";
import { z } from "zod";
import { evaluateCoercionResponses } from "../services/mlClient";

const router = Router();

const answerEnum = z.enum(["yes", "no", "not_sure"]);

const coercionSchema = z.object({
  coercion_responses: z.object({
    pressure_to_transfer: answerEnum.optional(),
    authority_impersonation: answerEnum.optional(),
    threat_of_arrest: answerEnum.optional(),
    instructed_isolation: answerEnum.optional(),
    verification_transfer: answerEnum.optional(),
  }),
});

router.post("/assess", (req, res) => {
  const parsed = coercionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coercion questionnaire responses." });
    return;
  }

  const result = evaluateCoercionResponses(parsed.data.coercion_responses);
  const risk_level = result.has_strong_coercion
    ? "HIGH"
    : result.coercion_score > 0
      ? "MEDIUM"
      : "LOW";

  const warning_message = result.has_strong_coercion
    ? "Potential Payment Coercion Detected. Someone may be pressuring you to transfer money. Government agencies do not require you to transfer money to prove your innocence."
    : result.coercion_score > 0
      ? "Some safety responses were marked 'Not sure'. Please pause and verify the request independently."
      : "No coercion indicators were reported.";

  const recommendations = result.has_strong_coercion
    ? [
        "Pause the payment immediately",
        "Independently verify the request with an official source",
        "Contact a trusted family member or friend",
        "Call 1930 or report at https://cybercrime.gov.in/",
      ]
    : result.coercion_score > 0
      ? [
          "Take a short break before sending money",
          "Ask a trusted person for a second opinion",
        ]
      : ["Proceed only after double-checking recipient details"];

  res.json({
    ...result,
    risk_level,
    warning_message,
    recommendations,
    privacy_note:
      "SafePay AI only evaluates answers you voluntarily submit. No calls, messages, or device activity are monitored.",
  });
});

export default router;
