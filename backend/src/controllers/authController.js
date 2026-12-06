import bcrypt from "bcryptjs";
import { z } from "zod";
import { signToken } from "../middleware/auth.js";
import User, { toPublicUser } from "../models/User.js";

const signupSchema = z.object({
  username: z.string().trim().min(1, "Please enter a username.").max(32, "Username must be 32 characters or fewer."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["player", "admin"]).optional(),
});

const loginSchema = z.object({
  username: z.string().trim().min(1, "Please enter your username or email."),
  password: z.string().min(1, "Please enter your password."),
});

const usernameCollation = { locale: "en", strength: 2 };

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

function isDuplicateKey(error) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export const signup = async (req, res) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }

    const { username, email, password } = parsed.data;
    const usernameTaken = await User.findOne({ username }).collation(usernameCollation);
    if (usernameTaken) {
      return res.status(409).json({ message: "That username is already taken." });
    }

    const emailTaken = await User.findOne({ email: email.toLowerCase() });
    if (emailTaken) {
      return res.status(409).json({ message: "That email is already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const role = parsed.data.role === "admin" && process.env.ALLOW_ADMIN_SIGNUP === "true" ? "admin" : "player";
    try {
      const user = await User.create({ username, email, passwordHash, role });
      return res.status(201).json({ token: signToken(user.id), user: toPublicUser(user) });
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

export const login = async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }

    const { username, password } = parsed.data;
    const user = await User.findOne({
      $or: [{ email: username.toLowerCase() }, { username }],
    })
      .collation(usernameCollation)
      .select("+passwordHash");

    const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !matches) {
      return res.status(401).json({ message: "Incorrect username or password." });
    }
    if (user.active === false) {
      return res.status(403).json({ message: "This account is disabled." });
    }

    return res.json({ token: signToken(user.id), user: toPublicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ message: "Please log in." });
    }
    return res.json({ user: toPublicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
