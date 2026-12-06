import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { HomeScreen } from "../components/quizup/home-screen";
import { useAccount } from "../lib/auth";

export default function DashboardPage() {
  const { account, ready } = useAccount();
  useEffect(() => {
    document.title = "Home · QuizUp";
  }, []);
  if (!ready) return null;
  if (account?.role === "admin") return <Navigate to="/admin" replace />;
  return <HomeScreen />;
}
