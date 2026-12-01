import { useEffect } from "react";
import { AuthScreen } from "../components/quizup/auth-screen";

export default function SignupPage() {
  useEffect(() => {
    document.title = "Create an Account · QuizUp";
  }, []);
  return <AuthScreen mode="signup" />;
}
