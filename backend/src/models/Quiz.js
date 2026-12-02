import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: { type: [String], required: true },
    correct: { type: Number, required: true },
  },
  { _id: true },
);

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "", maxlength: 200 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    questions: { type: [questionSchema], required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

quizSchema.index({ category: 1, createdAt: -1 });

const Quiz = mongoose.models.Quiz || mongoose.model("Quiz", quizSchema);

export function toPublicQuiz(quiz) {
  const plain = quiz.toObject();
  return {
    id: plain._id.toString(),
    title: plain.title,
    description: typeof plain.description === "string" ? plain.description : "",
    category: categoryName(plain.category),
    questions: plain.questions.map((question) => ({
      id: question._id.toString(),
      text: question.text,
      options: question.options,
      correct: question.correct,
    })),
    authorId: refId(plain.author),
    authorName: authorName(plain.author),
    createdAt: plain.createdAt.toISOString(),
  };
}

function refId(value) {
  if (!value) return "";
  if (typeof value === "object" && value._id) return value._id.toString();
  return value.toString();
}

function authorName(author) {
  if (author && typeof author === "object" && typeof author.username === "string") return author.username;
  return "";
}

function categoryName(category) {
  if (category && typeof category === "object" && "name" in category && typeof category.name === "string") {
    return category.name;
  }
  return "";
}

export default Quiz;
