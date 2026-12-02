import { useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Play, Star } from "lucide-react";
import science from "../../assets/cover-science.jpg";
import cinema from "../../assets/cover-cinema.jpg";
import globe from "../../assets/cover-globe.jpg";
import code from "../../assets/cover-code.jpg";
import trophy from "../../assets/hero-wide.jpg";
import { quizTypesPath } from "../../lib/quiz";
import { useSavedQuizzes } from "../../lib/saved-quizzes";
import { Header } from "./header";
import { CreateQuizDialog } from "./create-quiz-dialog";

const covers = [science, cinema, globe, code];

export function HomeScreen() {
  const { quizzes } = useSavedQuizzes("", "", 1);
  const [createOpen, setCreateOpen] = useState(false);
  const popular = quizzes.slice(0, 4);

  return (
    <>
      <Header />
      <div className="home-shell screen-enter">
        <section className="hero">
          <img className="hero-art" src={trophy} alt="" />
          <div className="hero-copy">
            <h1>Test your knowledge,<span>have fun!</span></h1>
            <p>Explore, play, and challenge yourself with incredible quizzes!</p>
            <Link className="hero-cta" to="/quizzes">Browse Quizzes →</Link>
          </div>
        </section>
        <div className="popular-head">
          <h2>Popular Quizzes</h2>
          <Link className="view-all" to="/quizzes">View All →</Link>
        </div>
        <section className="popular-grid">
          {popular.map((quiz, index) => (
            <article key={quiz.id} className="cover-card">
              <div className="cover-media">
                <img src={coverFor(quiz.category, index)} alt="" />
                <span className="cover-badge">{quiz.category}</span>
              </div>
              <div className="cover-body">
                <h3>{quiz.title}</h3>
                <p className="cover-plays"><Play size={14} />{formatPlays(quiz.plays)}</p>
                <Link className="cover-start" to={quizTypesPath(quiz.category, quiz.id)}>Start →</Link>
              </div>
            </article>
          ))}
          <article className="promo-card">
            
            <h3>Ready for a challenge?</h3>
            <p>Create your own quiz and share it with the community!</p>
            <button type="button" onClick={() => setCreateOpen(true)}>Create a Quiz →</button>
          </article>
        </section>
      </div>
      <CreateQuizDialog open={createOpen} onOpenChange={setCreateOpen} defaultCategory="Programming" />
    </>
  );
}

function coverFor(category, index) {
  const name = category.toLowerCase();
  if (name.includes("science")) return science;
  if (name.includes("program") || name.includes("tech") || name.includes("info")) return code;
  if (name.includes("game") || name.includes("cin") || name.includes("divert")) return cinema;
  if (name.includes("general") || name.includes("geo") || name.includes("world") || name.includes("knowledge")) return globe;
  return covers[index % covers.length];
}

function formatPlays(count) {
  const value = Number(count) || 0;
  if (value >= 1000) {
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value / 1000)}k plays`;
  }
  return `${value} ${value === 1 ? "play" : "plays"}`;
}
