import { useEffect } from "react";
import { AuthScreen } from "../components/quizup/auth-screen";

export default function HomePage() {
  useEffect(() => {
    document.title = "Sign Up · QuizUp";
  }, []);
  return <AuthScreen mode="signup" />;
}
