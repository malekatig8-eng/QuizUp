import { useEffect } from "react";
import { AuthScreen } from "../components/quizup/auth-screen";

export default function LoginPage() {
  useEffect(() => {
    document.title = "Welcome Back · QuizUp";
  }, []);
  return <AuthScreen mode="login" />;
}
