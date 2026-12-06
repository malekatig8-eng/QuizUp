import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { AllQuizzesScreen } from "../components/quizup/all-quizzes-screen";
import { useAccount } from "../lib/auth";

export default function QuizzesPage() {
  const { account, ready } = useAccount();
  useEffect(() => {
    document.title = "Browse · QuizUp";
  }, []);
  if (!ready) return null;
  if (account?.role === "admin") return <Navigate to="/admin/quizzes" replace />;
  return <AllQuizzesScreen />;
}
