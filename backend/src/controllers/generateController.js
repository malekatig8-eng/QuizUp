import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { findCategoryByName } from "../models/Category.js";
import Quiz, { toPublicQuiz } from "../models/Quiz.js";

const generateSchema = z.object({
  prompt: z.string().trim().min(1, "Describe the quiz you want.").max(500, "Prompt must be 500 characters or fewer."),
  category: z.string().trim().min(1, "Please choose a type.").max(40, "Type name must be 40 characters or fewer."),
});

const scriptPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../ai/generate_quiz.py");

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

function runGenerator(input) {
  return new Promise((resolve, reject) => {
    const child = spawn("python", [scriptPath], {
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      windowsHide: true,
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("The quiz took too long to generate."));
    }, 100000);
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.stderr.on("data", (chunk) => {
      err += chunk;
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error.code === "ENOENT" ? new Error("Python is required to generate a quiz.") : error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(err.trim() || "The quiz could not be generated."));
        return;
      }
      try {
        resolve(JSON.parse(out));
      } catch {
        reject(new Error("The quiz could not be read."));
      }
    });
    child.stdin.write(JSON.stringify(input));
    child.stdin.end();
  });
}

export const generateQuiz = async (req, res) => {
  try {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    const category = await findCategoryByName(parsed.data.category);
    if (!category) {
      return res.status(400).json({ message: "Please choose a type." });
    }
    const generated = await runGenerator({ prompt: parsed.data.prompt, category: category.name });
    if (!generated || !Array.isArray(generated.questions)) {
      return res.status(502).json({ message: "The quiz could not be read." });
    }
    const quiz = await Quiz.create({
      title: generated.title,
      description: generated.description ?? "",
      category: category._id,
      questions: generated.questions.map((question) => ({
        text: question.text,
        options: question.options,
        correct: question.correct,
      })),
      author: req.user.id,
    });
    await quiz.populate("category");
    return res.status(201).json({ quiz: toPublicQuiz(quiz) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "The quiz could not be generated.";
    console.error(err);
    return res.status(502).json({ message });
  }
};
