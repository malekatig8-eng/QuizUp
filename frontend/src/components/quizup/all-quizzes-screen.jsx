import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { getUserId } from "../../lib/auth";
import { quizTypesPath } from "../../lib/quiz";
import { useSearchPage } from "../../lib/search-page";
import { deleteQuiz, useSavedQuizzes } from "../../lib/saved-quizzes";
import { useQuizTypes } from "../../lib/quiz-types";
import { Header } from "./header";
import { Pager } from "./pager";

export function AllQuizzesScreen() {
  const { types } = useQuizTypes({ all: true });
  const [userId, setUserId] = useState(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const { search, page, setPage } = useSearchPage(query);
  const { quizzes, ready, error, pages } = useSavedQuizzes(type, search, page);
  useEffect(() => setUserId(getUserId()), []);
  useEffect(() => setPage(1), [type, setPage]);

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
      <Header create />
      <main className="page-main screen-enter">
        <Button asChild variant="quizOutline" className="back-button"><Link to="/dashboard"><ArrowLeft />Back</Link></Button>
        <div className="page-heading">
          <h1>Browse</h1>
          <p>{search || type ? "Quizzes matching your search" : "Every quiz, without picking a type first"}</p>
        </div>
        <form className="filter-bar" onSubmit={(event) => event.preventDefault()}>
          <input className="quiz-input" aria-label="Search quizzes" placeholder="Search by title, description, or a word in a question" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select className="quiz-input" aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            {types.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
          </select>
        </form>
        {!ready ? null : error ? (
          <p className="quiz-empty">{error}</p>
        ) : quizzes.length === 0 ? (
          <p className="quiz-empty">{search || type ? "No quizzes match that search." : "No quizzes here yet. Use Create Your Quiz to add one."}</p>
        ) : (
          <div className="quiz-list">
            {quizzes.map((quiz) => {
              const openPath = quizTypesPath(quiz.category, quiz.id);
              const count = quiz.questions.length;
              return (
                <article key={quiz.id} className="quiz-card">
                  <Link to={openPath} className="quiz-card-link">
                    <h2>{quiz.title}</h2>
                    {quiz.description ? <p className="quiz-blurb">{quiz.description}</p> : null}
                    <p>{quiz.category} · {count} {count === 1 ? "question" : "questions"}</p>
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
