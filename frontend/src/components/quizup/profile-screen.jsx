import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import { Header } from "./header";
import { apiFetch } from "../../lib/auth";
import { useResults } from "../../lib/results";
import { useSearchPage } from "../../lib/search-page";
import { Pager } from "./pager";

export function ProfileScreen() {
  const [query, setQuery] = useState("");
  const { search, page, setPage } = useSearchPage(query);
  const { results, ready, error, pages } = useResults(search, page);
  const [account, setAccount] = useState(null);
  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/auth/me", { auth: true })
      .then((data) => {
        if (!cancelled && data?.user) setAccount(data.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <>
      <Header create />
      <main className="page-main screen-enter">
        <Button asChild variant="quizOutline" className="back-button"><Link to="/home"><ArrowLeft />Home</Link></Button>
        <div className="page-heading">
          <h1>Your account</h1>
          <p>Your username and email, then the scores you have saved</p>
        </div>
        {account && (
          <dl className="account-card">
            <div><dt>Username</dt><dd>{account.username}</dd></div>
            <div><dt>Email</dt><dd>{account.email}</dd></div>
          </dl>
        )}
        <form className="search-bar" onSubmit={(event) => event.preventDefault()}>
          <input className="quiz-input" aria-label="Search saved scores" placeholder="Search a saved quiz by title" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        {!ready ? null : error ? (
          <p className="quiz-empty">{error}</p>
        ) : results.length === 0 ? (
          <p className="quiz-empty">{search ? "No saved scores match that search." : "No saved scores yet. Finish a quiz and it will show up here."}</p>
        ) : (
          <div className="quiz-list">
            {results.map((result) => (
              <article key={result.id} className="quiz-card">
                <Link to={`/profile/${result.id}`} className="quiz-card-link">
                  <h2>{result.title}</h2>
                  <p>{result.category} · {formatWhen(result.createdAt)}</p>
                </Link>
                <span className="profile-score">{result.score} / {result.total}</span>
                <Link to={`/profile/${result.id}`} className="quiz-card-open" aria-label={`Open ${result.title}`}><ChevronRight className="category-chevron" /></Link>
              </article>
            ))}
          </div>
        )}
        <Pager page={page} pages={pages} onPage={setPage} />
      </main>
    </>
  );
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
