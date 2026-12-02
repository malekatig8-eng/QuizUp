import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { z } from "zod";
import User, { toPublicUser } from "../models/User.js";
import Result from "../models/Result.js";
import Quiz from "../models/Quiz.js";
import Category, { sortCategories } from "../models/Category.js";
import { escapeRegex, pageMeta, readPage } from "../utils/page.js";

const usernameCollation = { locale: "en", strength: 2 };

const createUserSchema = z.object({
  username: z.string().trim().min(1, "Please enter a username.").max(32, "Username must be 32 characters or fewer."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["player", "admin"]).optional(),
});

const activeSchema = z.object({
  active: z.boolean({ required_error: "Please choose active or disabled.", invalid_type_error: "Please choose active or disabled." }),
});

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

function isDuplicateKey(error) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function findUser(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return User.findById(id);
}

export const listUsers = async (req, res) => {
  try {
    const { page, limit, skip } = readPage(req);
    const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter = {};
    if (keyword) {
      const pattern = new RegExp(escapeRegex(keyword), "i");
      filter.$or = [{ username: pattern }, { email: pattern }];
    }
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return res.json({ users: users.map(toPublicUser), ...pageMeta(total, page, limit) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

function dayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const adminStats = async (_req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    const [users, activeUsers, quizzes, attempts, grouped, recent, score] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ active: { $ne: false } }),
      Quiz.countDocuments(),
      Result.countDocuments(),
      Quiz.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
      Result.find({ createdAt: { $gte: start } }).select("createdAt"),
      Result.aggregate([{ $group: { _id: null, score: { $sum: "$score" }, total: { $sum: "$total" } } }]),
    ]);
    const counts = new Map(grouped.map((row) => [String(row._id), row.count]));
    const categories = sortCategories(await Category.find());
    const byDay = new Map();
    for (const result of recent) {
      const key = dayKey(result.createdAt);
      byDay.set(key, (byDay.get(key) ?? 0) + 1);
    }
    const attemptsByDay = [];
    for (let offset = 0; offset < 7; offset += 1) {
      const day = new Date(start);
      day.setDate(start.getDate() + offset);
      const key = dayKey(day);
      attemptsByDay.push({ date: key, count: byDay.get(key) ?? 0 });
    }
    const totals = score[0];
    const averageScore = totals && totals.total ? Math.round((totals.score / totals.total) * 100) : 0;
    return res.json({
      users,
      activeUsers,
      quizzes,
      attempts,
      averageScore,
      quizzesByCategory: categories.map((category) => ({
        name: category.name,
        count: counts.get(category._id.toString()) ?? 0,
      })),
      attemptsByDay,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const getUser = async (req, res) => {
  try {
    const user = await findUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ user: toPublicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const createUser = async (req, res) => {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: firstIssue(parsed.error) });

    const { username, email, password } = parsed.data;
    const usernameTaken = await User.findOne({ username }).collation(usernameCollation);
    if (usernameTaken) return res.status(409).json({ message: "That username is already taken." });
    const emailTaken = await User.findOne({ email: email.toLowerCase() });
    if (emailTaken) return res.status(409).json({ message: "That email is already registered." });

    const passwordHash = await bcrypt.hash(password, 10);
    try {
      const user = await User.create({
        username,
        email,
        passwordHash,
        role: parsed.data.role === "admin" ? "admin" : "player",
      });
      return res.status(201).json({ user: toPublicUser(user) });
    } catch (error) {
      if (isDuplicateKey(error)) {
        return res.status(409).json({ message: "That username or email is already registered." });
      }
      throw error;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const setUserActive = async (req, res) => {
  try {
    const user = await findUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.id === req.user.id) {
      return res.status(403).json({ message: "You cannot change your own account." });
    }
    const parsed = activeSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ message: firstIssue(parsed.error) });
    user.active = parsed.data.active;
    await user.save();
    return res.json({ user: toPublicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await findUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.id === req.user.id) {
      return res.status(403).json({ message: "You cannot change your own account." });
    }
    await Result.deleteMany({ user: user._id });
    await user.deleteOne();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
