import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAccount } from "../lib/auth";
import { CategoryScreen } from "../components/quizup/category-screen";
import { PlayQuizScreen } from "../components/quizup/play-quiz-screen";
import { QuizListScreen } from "../components/quizup/quiz-list-screen";

function searchValue(params, key) {
  const value = params.get(key);
  if (value == null) return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

export default function QuizTypesPage() {
  const { account, ready } = useAccount();
  const [params] = useSearchParams();
  const category = searchValue(params, "category");
  const quiz = searchValue(params, "quiz");
  const q = searchValue(params, "q");

  useEffect(() => {
    document.title = category && quiz ? "Quiz · QuizUp" : category || q ? "Quizzes · QuizUp" : "Choose a Quiz Type · QuizUp";
  }, [category, quiz, q]);

  if (!ready) return null;
  if (account?.role === "admin") return <Navigate to="/admin/categories" replace />;
  if (category && quiz) return <PlayQuizScreen category={category} quizId={quiz} />;
  if (category || q) return <QuizListScreen category={category ?? ""} search={q ?? ""} />;
  return <CategoryScreen />;
}
