import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { HomeScreen } from "../components/quizup/home-screen";
import { getToken, useAccount } from "../lib/auth";

export default function DashboardPage() {
  const { account, ready } = useAccount();
  useEffect(() => {
    document.title = "Home · QuizUp";
  }, []);
  if (!getToken()) return <Navigate to="/login" replace />;
  if (!ready) return null;
  if (account?.role === "admin") return <Navigate to="/admin" replace />;
  return <HomeScreen />;
}
