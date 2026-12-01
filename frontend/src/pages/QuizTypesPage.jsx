import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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
  const [params] = useSearchParams();
  const category = searchValue(params, "category");
  const quiz = searchValue(params, "quiz");
  const q = searchValue(params, "q");

  useEffect(() => {
    document.title = "Choose a Quiz Type · QuizUp";
  }, []);

  if (category && quiz) return <PlayQuizScreen category={category} quizId={quiz} />;
  if (category || q) return <QuizListScreen category={category ?? ""} search={q ?? ""} />;
  return <CategoryScreen />;
}
