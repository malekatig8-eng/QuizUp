import { useEffect } from "react";
import { ProfileScreen } from "../components/quizup/profile-screen";

export default function ProfilePage() {
  useEffect(() => {
    document.title = "Your account · QuizUp";
  }, []);
  return <ProfileScreen />;
}
