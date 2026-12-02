import mongoose from "mongoose";
import { z } from "zod";
import { findCategoryByName } from "../models/Category.js";
import Quiz, { toPublicQuiz } from "../models/Quiz.js";
import Result from "../models/Result.js";
import { escapeRegex, pageMeta, readPage } from "../utils/page.js";

const questionSchema = z.object({
  text: z.string().trim().min(1, "Please enter your question."),
  options: z.tuple([
    z.string().trim().min(1, "Fill in all four answer options."),
    z.string().trim().min(1, "Fill in all four answer options."),
    z.string().trim().min(1, "Fill in all four answer options."),
    z.string().trim().min(1, "Fill in all four answer options."),
  ]),
  correct: z.number().int().min(0, "Select the correct answer.").max(3, "Select the correct answer."),
});

const quizSchema = z.object({
  title: z.string().trim().min(1, "Please enter a quiz title.").max(80, "Quiz title must be 80 characters or fewer."),
  description: z.string().trim().max(200, "Description must be 200 characters or fewer.").optional(),
  category: z.string().trim().min(1, "Please choose a type.").max(40, "Type name must be 40 characters or fewer."),
  questions: z.array(questionSchema).min(1, "Add at least one question."),
});

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

async function findQuiz(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Quiz.findById(id);
}

function quizKeyword(keyword) {
  const pattern = new RegExp(escapeRegex(keyword), "i");
  return { $or: [{ title: pattern }, { description: pattern }, { "questions.text": pattern }] };
}

export const listQuizzes = async (req, res) => {
  try {
    const { page, limit, skip } = readPage(req);
    const categoryName = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter = {};
    if (categoryName) {
      const category = await findCategoryByName(categoryName);
      if (!category) return res.json({ quizzes: [], ...pageMeta(0, page, limit) });
      filter.category = category._id;
    }
    if (keyword) Object.assign(filter, quizKeyword(keyword));
    const [quizzes, total] = await Promise.all([
      Quiz.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("category"),
      Quiz.countDocuments(filter),
    ]);
    const ids = quizzes.map((quiz) => quiz._id);
    const grouped = ids.length
      ? await Result.aggregate([
          { $match: { quiz: { $in: ids } } },
          { $group: { _id: "$quiz", count: { $sum: 1 } } },
        ])
      : [];
    const playsById = new Map(grouped.map((row) => [String(row._id), row.count]));
    return res.json({
      quizzes: quizzes.map((quiz) => ({ ...toPublicQuiz(quiz), plays: playsById.get(quiz._id.toString()) ?? 0 })),
      ...pageMeta(total, page, limit),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const listQuizzesForAdmin = async (req, res) => {
  try {
    const { page, limit, skip } = readPage(req);
    const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter = keyword ? quizKeyword(keyword) : {};
    const [quizzes, total] = await Promise.all([
      Quiz.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("category").populate("author", "username"),
      Quiz.countDocuments(filter),
    ]);
    return res.json({ quizzes: quizzes.map(toPublicQuiz), ...pageMeta(total, page, limit) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const getQuiz = async (req, res) => {
  try {
    const quiz = await findQuiz(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    await quiz.populate("category");
    return res.json({ quiz: toPublicQuiz(quiz) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const createQuiz = async (req, res) => {
  try {
    const parsed = quizSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    const category = await findCategoryByName(parsed.data.category);
    if (!category) {
      return res.status(400).json({ message: "Please choose a type." });
    }
    const quiz = await Quiz.create({
      title: parsed.data.title,
      description: parsed.data.description ?? "",
      category: category._id,
      questions: parsed.data.questions,
      author: req.user.id,
    });
    await quiz.populate("category");
    return res.status(201).json({ quiz: toPublicQuiz(quiz) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const updateQuiz = async (req, res) => {
  try {
    const quiz = await findQuiz(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    if (req.user.role !== "admin" && quiz.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own quizzes." });
    }
    const parsed = quizSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    const category = await findCategoryByName(parsed.data.category);
    if (!category) {
      return res.status(400).json({ message: "Please choose a type." });
    }
    quiz.title = parsed.data.title;
    quiz.description = parsed.data.description ?? "";
    quiz.category = category._id;
    quiz.questions = parsed.data.questions;
    await quiz.save();
    await quiz.populate("category");
    return res.json({ quiz: toPublicQuiz(quiz) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await findQuiz(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    if (req.user.role !== "admin" && quiz.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own quizzes." });
    }
    await quiz.deleteOne();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
