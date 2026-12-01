import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { z } from "zod";
import User, { toPublicUser } from "../models/User.js";
import Result from "../models/Result.js";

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

export const listUsers = async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({ users: users.map(toPublicUser) });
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
