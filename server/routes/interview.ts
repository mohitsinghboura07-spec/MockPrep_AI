import { Router } from "express";
import { generateQuestions, evaluateAnswers } from "../controllers/interviewController";

const router = Router();

router.post("/generate-questions", generateQuestions);
router.post("/evaluate-answers", evaluateAnswers);

export default router;
