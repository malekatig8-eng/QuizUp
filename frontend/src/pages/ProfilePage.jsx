import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { ProfileScreen } from "../components/quizup/profile-screen";
import { getToken } from "../lib/auth";

export default function ProfilePage() {
  useEffect(() => {
    document.title = "Your account · QuizUp";
  }, []);
  if (!getToken()) return <Navigate to="/login" replace />;
  return <ProfileScreen />;
}
