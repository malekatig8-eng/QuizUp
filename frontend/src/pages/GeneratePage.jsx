import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { GenerateScreen } from "../components/quizup/generate-screen";
import { getToken } from "../lib/auth";

export default function GeneratePage() {
  useEffect(() => {
    document.title = "Generate · QuizUp";
  }, []);
  if (!getToken()) return <Navigate to="/login" replace />;
  return <GenerateScreen />;
}
