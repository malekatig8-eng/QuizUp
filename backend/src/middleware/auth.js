import jwt from "jsonwebtoken";
import User from "../models/User.js";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
}

export function signToken(userId) {
  return jwt.sign({ sub: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    algorithm: "HS256",
  });
}

/** Verify the bearer token and attach the active user. */
export const protect = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in." });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return res.status(401).json({ message: "Please log in." });
    }
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "Please log in." });
    if (user.active === false) return res.status(403).json({ message: "This account is disabled." });
    req.user = { id: user.id, role: user.role === "admin" ? "admin" : "player" };
    return next();
  } catch (err) {
    if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Please log in." });
    }
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "You do not have access to this." });
  }
  return next();
};
