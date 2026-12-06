import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { ResultScreen } from "../components/quizup/result-screen";

export default function ResultPage() {
  const { id } = useParams();
  useEffect(() => {
    document.title = "Your score · QuizUp";
  }, []);
  return <ResultScreen resultId={id} />;
}
