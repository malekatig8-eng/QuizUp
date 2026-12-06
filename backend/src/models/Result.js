import mongoose from "mongoose";

const resultQuestionSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    text: { type: String, required: true },
    options: { type: [String], required: true },
    correct: { type: Number, required: true },
    picked: { type: Number, required: true },
  },
  { _id: false },
);

const resultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "", maxlength: 200 },
    category: { type: String, required: true, trim: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    questions: { type: [resultQuestionSchema], required: true },
  },
  { timestamps: true },
);

resultSchema.index({ user: 1, createdAt: -1 });

const Result = mongoose.models.Result || mongoose.model("Result", resultSchema);

export function toPublicResult(result, { withQuestions = false } = {}) {
  const plain = result.toObject();
  const pub = {
    id: plain._id.toString(),
    quizId: plain.quiz.toString(),
    title: plain.title,
    description: typeof plain.description === "string" ? plain.description : "",
    category: plain.category,
    score: plain.score,
    total: plain.total,
    createdAt: plain.createdAt.toISOString(),
  };
  if (withQuestions) {
    pub.questions = plain.questions.map((question) => ({
      id: question.questionId,
      text: question.text,
      options: question.options,
      correct: question.correct,
      picked: question.picked,
    }));
  }
  return pub;
}

export default Result;
