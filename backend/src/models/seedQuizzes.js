import crypto from "crypto";
import bcrypt from "bcryptjs";
import Quiz from "./Quiz.js";
import User from "./User.js";
import { findCategoryByName } from "./Category.js";

const usernameCollation = { locale: "en", strength: 2 };

const starterQuizzes = [
  {
    title: "Python Basics",
    description: "A short check of functions and string length.",
    category: "Programming",
    questions: [
      { text: "Which keyword defines a function in Python?", options: ["func", "def", "function", "fn"], correct: 1 },
      { text: "What does len(\"hi\") return?", options: ["0", "1", "2", "hi"], correct: 2 },
    ],
  },
  {
    title: "Quick Math",
    description: "Two quick questions on multiplication and square roots.",
    category: "Math",
    questions: [
      { text: "What is 7 × 8?", options: ["54", "56", "64", "48"], correct: 1 },
      { text: "What is the square root of 81?", options: ["8", "7", "9", "11"], correct: 2 },
    ],
  },
  {
    title: "World Facts",
    description: "Continents and oceans, in two questions.",
    category: "General Knowledge",
    questions: [
      { text: "How many continents are there?", options: ["5", "6", "7", "8"], correct: 2 },
      { text: "Which ocean is the largest?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correct: 3 },
    ],
  },
  {
    title: "Simple Science",
    description: "A planet and the freezing point of water.",
    category: "Science",
    questions: [
      { text: "What planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Mercury"], correct: 1 },
      { text: "Water freezes at what temperature in Celsius?", options: ["0", "32", "100", "-10"], correct: 0 },
    ],
  },
];

export async function prepareStarterQuizzes() {
  if (await Quiz.countDocuments() > 0) return;

  const author = await ensureSeedAuthor();
  for (const quiz of starterQuizzes) {
    const category = await findCategoryByName(quiz.category);
    if (!category) continue;
    await Quiz.create({
      title: quiz.title,
      description: quiz.description,
      category: category._id,
      author: author._id,
      questions: quiz.questions,
    });
  }
}

async function ensureSeedAuthor() {
  const existing = await User.findOne({
    $or: [{ username: "quizup" }, { email: "quizup@quizup.local" }],
  }).collation(usernameCollation);
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
  try {
    return await User.create({
      username: "quizup",
      email: "quizup@quizup.local",
      passwordHash,
      role: "player",
    });
  } catch (error) {
    if (error && error.code === 11000) {
      const again = await User.findOne({
        $or: [{ username: "quizup" }, { email: "quizup@quizup.local" }],
      }).collation(usernameCollation);
      if (again) return again;
    }
    throw error;
  }
}
