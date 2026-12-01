import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { AdminScreen } from "../components/quizup/admin-screen";
import { apiFetch, getToken } from "../lib/auth";

export default function AdminPage() {
  const [role, setRole] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.title = "Admin · QuizUp";
    if (!getToken()) return;
    let cancelled = false;
    apiFetch("/api/auth/me", { auth: true })
      .then((data) => {
        if (!cancelled) setRole(data?.user?.role === "admin" ? "admin" : "player");
      })
      .catch(() => {
        if (!cancelled) setRole("player");
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!getToken()) return <Navigate to="/login" replace />;
  if (!ready) return null;
  if (role !== "admin") return <Navigate to="/quiz-types" replace />;
  return <AdminScreen />;
}
