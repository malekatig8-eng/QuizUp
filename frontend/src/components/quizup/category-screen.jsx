import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CodeXml, Calculator, Globe2, FlaskConical, ChevronRight, Sparkles, Tag, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { getUserId } from "../../lib/auth";
import { deleteQuizType, renameQuizType, useQuizTypes } from "../../lib/quiz-types";
import { quizTypesPath } from "../../lib/quiz";
import { useSearchPage } from "../../lib/search-page";
import { deleteQuiz, useSavedQuizzes } from "../../lib/saved-quizzes";
import { Header } from "./header";
import { Pager } from "./pager";

const icons = {
  Programming: CodeXml,
  Math: Calculator,
  "General Knowledge": Globe2,
  Science: FlaskConical,
};

const descriptions = {
  Programming: "Browse programming quizzes",
  Math: "Browse math quizzes",
  "General Knowledge": "Browse general knowledge quizzes",
  Science: "Browse science quizzes",
};

export function CategoryScreen() {
  const [userId, setUserId] = useState(null);
  const [query, setQuery] = useState("");
  const [quizPage, setQuizPage] = useState(1);
  const { search, page, setPage } = useSearchPage(query);
  const { types, error, pages } = useQuizTypes({ search, page });
  const { quizzes, pages: quizPages } = useSavedQuizzes("", search, quizPage, Boolean(search));
  const [renaming, setRenaming] = useState(null);
  const [renameName, setRenameName] = useState("");
  const [renameError, setRenameError] = useState("");
  useEffect(() => setUserId(getUserId()), []);
  useEffect(() => setQuizPage(1), [search]);

  function openRename(type) {
    setRenaming(type);
    setRenameName(type.name);
    setRenameError("");
  }

  async function saveRename() {
    if (!renaming) return;
    const trimmed = renameName.trim().replace(/\s+/g, " ");
    if (!trimmed) {
      setRenameError("Please enter a type name.");
      return;
    }
    if (trimmed.length > 40) {
      setRenameError("Type name must be 40 characters or fewer.");
      return;
    }
    try {
      await renameQuizType(renaming.id, trimmed);
      toast.success("Type renamed.");
      setRenaming(null);
    } catch (caught) {
      setRenameError(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function remove(type) {
    if (!window.confirm(`Delete "${type.name}"?`)) return;
    try {
      await deleteQuizType(type.id);
      toast.success("Type deleted.");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  return (
    <>
      <Header create />
      <main className="page-main screen-enter">
        <div className="page-heading">
          <h1>Choose a Quiz Type</h1>
          <p>Open a type to see the quizzes inside it</p>
        </div>
        <form className="search-bar" onSubmit={(event) => event.preventDefault()}>
          <input className="quiz-input" aria-label="Search types and quizzes" placeholder="Search a type, a title, or a word" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        {error && types.length === 0 ? (
          <p className="quiz-empty">{error}</p>
        ) : (
          <CategoryResults
            types={types}
            quizzes={search ? quizzes : []}
            query={search}
            userId={userId}
            onRename={openRename}
            onRemoveType={remove}
            typePage={page}
            typePages={pages}
            onTypePage={setPage}
            quizPage={quizPage}
            quizPages={quizPages}
            onQuizPage={setQuizPage}
          />
        )}
        <p className="category-footer"><Sparkles size={15} />A little curiosity. A lot of possibilities.</p>
      </main>
      <Dialog open={renaming !== null} onOpenChange={(open) => { if (!open) setRenaming(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename type</DialogTitle>
            <DialogDescription>Choose a new name for this type.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => { event.preventDefault(); void saveRename(); }}>
            <label className="field-label" htmlFor="rename-type">Type name</label>
            <input id="rename-type" className="quiz-input" value={renameName} aria-invalid={Boolean(renameError)} onChange={(event) => { setRenameName(event.target.value); setRenameError(""); }} />
            {renameError && <p role="alert" className="validation-error">{renameError}</p>}
            <div className="publish-row rename-save"><Button type="submit" variant="quiz" className="publish-button">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CategoryResults({ types, quizzes, query, userId, onRename, onRemoveType, typePage, typePages, onTypePage, quizPage, quizPages, onQuizPage }) {
  const visibleTypes = types;
  const visibleQuizzes = quizzes;

  async function removeQuiz(id, title) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteQuiz(id);
      toast.success("Quiz deleted.");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  if (query && visibleTypes.length === 0 && visibleQuizzes.length === 0) {
    return <p className="quiz-empty">No types or quizzes match that search.</p>;
  }

  return (
    <>
      {visibleTypes.length > 0 && (
        <div className="category-grid">
          {visibleTypes.map((type) => {
            const Icon = icons[type.name] ?? Tag;
            const description = descriptions[type.name] ?? `Browse ${type.name} quizzes`;
            const canManage = !type.builtIn && type.authorId === userId;
            return (
              <article key={type.id} className="category-card">
                <Link to={quizTypesPath(type.name)} className="category-card-link">
                  <span className="category-icon"><Icon /></span>
                  <div>
                    <h2 className="category-title">{type.name}</h2>
                    <p className="category-description">{description}</p>
                  </div>
                </Link>
                {canManage && (
                  <div className="category-actions">
                    <Button variant="ghost" size="icon" aria-label={`Rename ${type.name}`} onClick={() => onRename(type)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" className="quiz-delete" aria-label={`Delete ${type.name}`} onClick={() => onRemoveType(type)}><Trash2 /></Button>
                  </div>
                )}
                <Link to={quizTypesPath(type.name)} className="category-card-open" aria-label={`Open ${type.name}`}>
                  <ChevronRight className="category-chevron" />
                </Link>
              </article>
            );
          })}
        </div>
      )}
      <Pager page={typePage} pages={typePages} onPage={onTypePage} />
      {visibleQuizzes.length > 0 && (
        <div className="search-results">
          <h2 className="search-label">Quizzes</h2>
          <div className="quiz-list">
            {visibleQuizzes.map((quiz) => (
              <article key={quiz.id} className="quiz-card">
                <Link to={quizTypesPath(quiz.category, quiz.id)} className="quiz-card-link">
                  <h2>{quiz.title}</h2>
                  {quiz.description ? <p className="quiz-blurb">{quiz.description}</p> : null}
                  <p>{quiz.category}</p>
                </Link>
                {quiz.authorId === userId && <Button variant="ghost" size="icon" className="quiz-delete" aria-label={`Delete ${quiz.title}`} onClick={() => removeQuiz(quiz.id, quiz.title)}><Trash2 /></Button>}
                <Link to={quizTypesPath(quiz.category, quiz.id)} className="quiz-card-open" aria-label={`Open ${quiz.title}`}><ChevronRight className="category-chevron" /></Link>
              </article>
            ))}
          </div>
          <Pager page={quizPage} pages={quizPages} onPage={onQuizPage} />
        </div>
      )}
    </>
  );
}
