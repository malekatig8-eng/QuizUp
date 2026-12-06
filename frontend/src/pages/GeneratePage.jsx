import { useEffect } from "react";
import { GenerateScreen } from "../components/quizup/generate-screen";

export default function GeneratePage() {
  useEffect(() => {
    document.title = "Generate · QuizUp";
  }, []);
  return <GenerateScreen />;
}
