import { Router } from "express";
import { EMERGENCY_GUIDANCE } from "../data/emergencyGuidance";

const router = Router();

router.get("/", (_req, res) => {
  res.json(EMERGENCY_GUIDANCE);
});

export default router;
