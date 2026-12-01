import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { getUserId } from "../../lib/auth";
import { Header } from "./header";
import { deleteQuiz, useSavedQuizzes } from "../../lib/saved-quizzes";
import { quizTypesPath } from "../../lib/quiz";

export function QuizListScreen({ category = "", search = "" }) {
  const { quizzes, ready, error } = useSavedQuizzes(category);
  const [userId, setUserId] = useState(null);
  const [query, setQuery] = useState(search);
  useEffect(() => setUserId(getUserId()), []);
  useEffect(() => setQuery(search), [search]);
  const term = query.trim().toLowerCase();
  const visible = quizzes.filter((quiz) => !term || quiz.title.toLowerCase().includes(term) || quiz.questions.some((question) => question.text.toLowerCase().includes(term)));
  async function remove(id, title) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteQuiz(id);
      toast.success("Quiz deleted.");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }
  return (
    <>
      <Header create defaultCategory={category || "Programming"} />
      <main className="page-main screen-enter">
        <Button asChild variant="quizOutline" className="back-button"><Link to="/quiz-types"><ArrowLeft />Back</Link></Button>
        <div className="page-heading">
          <h1>{category || "Search"}</h1>
          <p>{term ? `Quizzes matching "${query.trim()}"` : "Quizzes of this type"}</p>
        </div>
        <form className="search-bar" onSubmit={(event) => event.preventDefault()}>
          <input className="quiz-input" aria-label="Search quizzes" placeholder="Search by title or a word in a question" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        {!ready ? null : error ? (
          <p className="quiz-empty">{error}</p>
        ) : visible.length === 0 ? (
          <p className="quiz-empty">{term ? "No quizzes match that search." : "No quizzes here yet. Use Create Your Quiz to add one."}</p>
        ) : (
          <div className="quiz-list">
            {visible.map((quiz) => {
              const openPath = quizTypesPath(category || quiz.category, quiz.id);
              return (
              <article key={quiz.id} className="quiz-card">
                <Link to={openPath} className="quiz-card-link">
                  <h2>{quiz.title}</h2>
                  <p>{category ? `${quiz.questions.length} ${quiz.questions.length === 1 ? "question" : "questions"}` : quiz.category}</p>
                </Link>
                {quiz.authorId === userId && <Button variant="ghost" size="icon" className="quiz-delete" aria-label={`Delete ${quiz.title}`} onClick={() => remove(quiz.id, quiz.title)}><Trash2 /></Button>}
                <Link to={openPath} className="quiz-card-open" aria-label={`Open ${quiz.title}`}><ChevronRight className="category-chevron" /></Link>
              </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
