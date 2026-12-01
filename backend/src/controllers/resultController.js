import mongoose from "mongoose";
import { z } from "zod";
import Quiz, { toPublicQuiz } from "../models/Quiz.js";
import Result, { toPublicResult } from "../models/Result.js";

const resultSchema = z.object({
  quizId: z.string().trim().min(1, "Quiz not found."),
  answers: z.array(z.object({
    questionId: z.string().trim().min(1, "Answer every question."),
    picked: z.number().int().min(0, "Answer every question.").max(3, "Answer every question."),
  })).min(1, "Answer every question."),
});

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

async function findOwnedResult(id, userId) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Result.findOne({ _id: id, user: userId });
}

export const listResults = async (req, res) => {
  try {
    const results = await Result.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.json({ results: results.map((result) => toPublicResult(result)) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const getResult = async (req, res) => {
  try {
    const result = await findOwnedResult(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ message: "Result not found." });
    }
    return res.json({ result: toPublicResult(result, { withQuestions: true }) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const createResult = async (req, res) => {
  try {
    const parsed = resultSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    if (!mongoose.isValidObjectId(parsed.data.quizId)) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    const quiz = await Quiz.findById(parsed.data.quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    await quiz.populate("category");
    const published = toPublicQuiz(quiz);
    const pickedById = new Map(parsed.data.answers.map((answer) => [answer.questionId, answer.picked]));
    if (published.questions.some((question) => !pickedById.has(question.id))) {
      return res.status(400).json({ message: "Answer every question." });
    }
    const questions = published.questions.map((question) => ({
      questionId: question.id,
      text: question.text,
      options: question.options,
      correct: question.correct,
      picked: pickedById.get(question.id),
    }));
    const result = await Result.create({
      user: req.user.id,
      quiz: quiz._id,
      title: published.title,
      category: published.category,
      score: questions.filter((question) => question.picked === question.correct).length,
      total: questions.length,
      questions,
    });
    return res.status(201).json({ result: toPublicResult(result, { withQuestions: true }) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
