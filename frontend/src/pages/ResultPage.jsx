import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { ResultScreen } from "../components/quizup/result-screen";
import { getToken } from "../lib/auth";

export default function ResultPage() {
  const { id } = useParams();
  useEffect(() => {
    document.title = "Your score · QuizUp";
  }, []);
  if (!getToken()) return <Navigate to="/login" replace />;
  return <ResultScreen resultId={id} />;
}
