import express from "express";
import { listQuizzes, getQuiz, createQuiz, updateQuiz, deleteQuiz } from "../controllers/quizController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", listQuizzes);
router.get("/:id", getQuiz);
router.post("/", protect, createQuiz);
router.patch("/:id", protect, updateQuiz);
router.delete("/:id", protect, deleteQuiz);

export default router;
