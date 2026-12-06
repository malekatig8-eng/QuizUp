import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth.js";
import categoryRoutes from "./routes/categories.js";
import quizRoutes from "./routes/quizzes.js";
import resultRoutes from "./routes/results.js";
import adminRoutes from "./routes/admin.js";

const app = express();

function isJsonParseError(error) {
  return error instanceof SyntaxError && "status" in error && error.status === 400;
}

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/admin", adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  const status = error.status || error.statusCode;
  if (isJsonParseError(error)) {
    res.status(400).json({ message: "Request body must be JSON." });
    return;
  }
  if (status === 413) {
    res.status(413).json({ message: "Request body is too large." });
    return;
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
});

export default app;
