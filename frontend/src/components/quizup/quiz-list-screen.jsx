import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { getUserId } from "../../lib/auth";
import { Header } from "./header";
import { useSearchPage } from "../../lib/search-page";
import { deleteQuiz, useSavedQuizzes } from "../../lib/saved-quizzes";
import { quizTypesPath } from "../../lib/quiz";
import { Pager } from "./pager";

export function QuizListScreen({ category = "", search = "" }) {
  const [userId, setUserId] = useState(null);
  const [query, setQuery] = useState(search);
  const { search: applied, page, setPage } = useSearchPage(query);
  const { quizzes, ready, error, pages } = useSavedQuizzes(category, applied, page);
  useEffect(() => setUserId(getUserId()), []);
  useEffect(() => setQuery(search), [search]);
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
          <p>{applied ? `Quizzes matching "${applied}"` : "Quizzes of this type"}</p>
        </div>
        <form className="search-bar" onSubmit={(event) => event.preventDefault()}>
          <input className="quiz-input" aria-label="Search quizzes" placeholder="Search by title or a word in a question" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        {!ready ? null : error ? (
          <p className="quiz-empty">{error}</p>
        ) : quizzes.length === 0 ? (
          <p className="quiz-empty">{applied ? "No quizzes match that search." : "No quizzes here yet. Use Create Your Quiz to add one."}</p>
        ) : (
          <div className="quiz-list">
            {quizzes.map((quiz) => {
              const openPath = quizTypesPath(category || quiz.category, quiz.id);
              return (
              <article key={quiz.id} className="quiz-card">
                <Link to={openPath} className="quiz-card-link">
                  <h2>{quiz.title}</h2>
                  {quiz.description ? <p className="quiz-blurb">{quiz.description}</p> : null}
                  <p>{category ? `${quiz.questions.length} ${quiz.questions.length === 1 ? "question" : "questions"}` : quiz.category}</p>
                </Link>
                {quiz.authorId === userId && <Button variant="ghost" size="icon" className="quiz-delete" aria-label={`Delete ${quiz.title}`} onClick={() => remove(quiz.id, quiz.title)}><Trash2 /></Button>}
                <Link to={openPath} className="quiz-card-open" aria-label={`Open ${quiz.title}`}><ChevronRight className="category-chevron" /></Link>
              </article>
              );
            })}
          </div>
        )}
        <Pager page={page} pages={pages} onPage={setPage} />
      </main>
    </>
  );
}
