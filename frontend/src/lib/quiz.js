export const categories = ["Programming", "Math", "General Knowledge", "Science"];

export function newQuestion() {
  return { id: crypto.randomUUID(), text: "", options: ["", "", "", ""], correct: null };
}

export function validateQuiz(title, questions, description = "") {
  const errors = {};
  if (!title.trim()) errors.title = "Please enter a quiz title.";
  if (description.trim().length > 200) errors.description = "Description must be 200 characters or fewer.";
  if (questions.length === 0) errors.questions = "Add at least one question.";
  questions.forEach((q) => {
    if (!q.text.trim()) errors[q.id] = "Please enter your question.";
    else if (q.options.length !== 4 || q.options.some((option) => !option.trim())) errors[q.id] = "Fill in all four answer options.";
    else if (q.correct === null || q.correct < 0 || q.correct > 3) errors[q.id] = "Select the correct answer.";
  });
  return errors;
}

export function quizTypesPath(category, quiz) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (quiz) params.set("quiz", quiz);
  const query = params.toString();
  return query ? `/quiz-types?${query}` : "/quiz-types";
}
