import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronRight, LayoutDashboard, Shield, UserRound } from "lucide-react";
import { apiFetch } from "../../lib/auth";
import { useSavedQuizzes } from "../../lib/saved-quizzes";
import { Header } from "./header";

export function DashboardScreen() {
  const { total, ready } = useSavedQuizzes("", "", 1);
  const [role, setRole] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/auth/me", { auth: true })
      .then((data) => {
        if (!cancelled) setRole(data?.user?.role === "admin" ? "admin" : "player");
      })
      .catch(() => {
        if (!cancelled) setRole("player");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const countLabel = ready
    ? `${total} ${total === 1 ? "quiz" : "quizzes"} ready to take`
    : "Quizzes ready to take";

  const cards = [
    { to: "/quizzes", icon: BookOpen, title: "Browse quizzes", detail: countLabel },
    { to: "/quiz-types", icon: LayoutDashboard, title: "Quiz types", detail: "Open a type or create a quiz" },
    { to: "/profile", icon: UserRound, title: "Account", detail: "See your username, email, and saved scores" },
  ];
  if (role === "admin") {
    cards.push({ to: "/admin", icon: Shield, title: "Admin", detail: "Manage users, quizzes, and categories" });
  }

  return (
    <>
      <Header />
      <main className="page-main screen-enter">
        <div className="page-heading">
          <h1>Your Dashboard</h1>
          <p>Pick up a quiz or jump back into creating one</p>
        </div>
        <div className="category-grid">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="category-card">
                <Link to={card.to} className="category-card-link">
                  <span className="category-icon"><Icon /></span>
                  <div>
                    <h2 className="category-title">{card.title}</h2>
                    <p className="category-description">{card.detail}</p>
                  </div>
                </Link>
                <Link to={card.to} className="category-card-open" aria-label={`Open ${card.title}`}>
                  <ChevronRight className="category-chevron" />
                </Link>
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
