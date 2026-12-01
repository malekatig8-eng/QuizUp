import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Header } from "./header";
import { CreateQuizDialog } from "./create-quiz-dialog";
import { apiFetch, getUserId } from "../../lib/auth";
import { QUIZ_CHANGE_EVENT } from "../../lib/saved-quizzes";
import { TYPE_CHANGE_EVENT } from "../../lib/quiz-types";

export function AdminScreen() {
  const me = getUserId();
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ username: "", email: "", password: "", role: "player" });
  const [typeName, setTypeName] = useState("");
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const [renameName, setRenameName] = useState("");
  const [renameError, setRenameError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      Promise.all([
        apiFetch("/api/admin/users", { auth: true }),
        apiFetch("/api/admin/quizzes", { auth: true }),
        apiFetch("/api/admin/categories", { auth: true }),
      ])
        .then(([userData, quizData, categoryData]) => {
          if (cancelled) return;
          setUsers(Array.isArray(userData?.users) ? userData.users : []);
          setQuizzes(Array.isArray(quizData?.quizzes) ? quizData.quizzes : []);
          setCategories(Array.isArray(categoryData?.categories) ? categoryData.categories : []);
          setError("");
        })
        .catch((caught) => {
          if (cancelled) return;
          setError(caught instanceof Error ? caught.message : "Something went wrong.");
        });
    };
    refresh();
    window.addEventListener(QUIZ_CHANGE_EVENT, refresh);
    window.addEventListener(TYPE_CHANGE_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(QUIZ_CHANGE_EVENT, refresh);
      window.removeEventListener(TYPE_CHANGE_EVENT, refresh);
    };
  }, []);

  async function addUser(event) {
    event.preventDefault();
    try {
      await apiFetch("/api/admin/users", { method: "POST", auth: true, body: draft });
      setDraft({ username: "", email: "", password: "", role: "player" });
      toast.success("User added.");
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function toggleUser(user) {
    try {
      await apiFetch(`/api/admin/users/${user.id}`, { method: "PATCH", auth: true, body: { active: !user.active } });
      toast.success(user.active ? "Account disabled." : "Account enabled.");
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function removeUser(user) {
    if (!window.confirm(`Delete "${user.username}"? Their saved scores will be removed.`)) return;
    try {
      await apiFetch(`/api/admin/users/${user.id}`, { method: "DELETE", auth: true });
      toast.success("User deleted.");
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function removeQuiz(quiz) {
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    try {
      await apiFetch(`/api/admin/quizzes/${quiz.id}`, { method: "DELETE", auth: true });
      toast.success("Quiz deleted.");
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function addCategory(event) {
    event.preventDefault();
    try {
      await apiFetch("/api/admin/categories", { method: "POST", auth: true, body: { name: typeName } });
      setTypeName("");
      toast.success("Type added.");
      window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function saveRename(event) {
    event.preventDefault();
    if (!renaming) return;
    try {
      await apiFetch(`/api/admin/categories/${renaming.id}`, { method: "PATCH", auth: true, body: { name: renameName } });
      setRenaming(null);
      toast.success("Type renamed.");
      window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      setRenameError(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function removeCategory(category) {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    try {
      await apiFetch(`/api/admin/categories/${category.id}`, { method: "DELETE", auth: true });
      toast.success("Type deleted.");
      window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  return (
    <>
      <Header />
      <main className="page-main screen-enter">
        <div className="page-heading">
          <h1>Admin</h1>
          <p>Add, change, or remove users, quizzes, and types</p>
        </div>
        {error ? <p className="quiz-empty">{error}</p> : null}

        <section className="admin-block">
          <h2>Users</h2>
          <form className="admin-toolbar" onSubmit={addUser}>
            <input className="quiz-input" aria-label="Username" placeholder="Username" value={draft.username} onChange={(event) => setDraft({ ...draft, username: event.target.value })} />
            <input className="quiz-input" aria-label="Email" placeholder="Email" type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
            <input className="quiz-input" aria-label="Password" placeholder="Password" type="password" value={draft.password} onChange={(event) => setDraft({ ...draft, password: event.target.value })} />
            <select className="quiz-input" aria-label="Role" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })}>
              <option value="player">Player</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit" variant="quiz">Add</Button>
          </form>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Username</th><th>Email</th><th>Role</th><th>Active</th><th></th></tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.active ? "Yes" : "No"}</td>
                    <td>
                      {user.id !== me && (
                        <div className="admin-actions">
                          <Button type="button" variant="quizOutline" onClick={() => toggleUser(user)}>{user.active ? "Disable" : "Enable"}</Button>
                          <Button type="button" variant="quizOutline" onClick={() => removeUser(user)}>Delete</Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-block">
          <h2>Quizzes</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Author</th><th>Questions</th><th></th></tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz.id}>
                    <td>{quiz.title}</td>
                    <td>{quiz.category}</td>
                    <td>{quiz.authorName || "Unknown"}</td>
                    <td>{Array.isArray(quiz.questions) ? quiz.questions.length : 0}</td>
                    <td>
                      <div className="admin-actions">
                        <Button type="button" variant="quizOutline" onClick={() => { setEditingQuiz(quiz); setEditOpen(true); }}>Edit</Button>
                        <Button type="button" variant="quizOutline" onClick={() => removeQuiz(quiz)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-block">
          <h2>Categories</h2>
          <form className="admin-toolbar" onSubmit={addCategory}>
            <input className="quiz-input" aria-label="Type name" placeholder="Type name" value={typeName} onChange={(event) => setTypeName(event.target.value)} />
            <Button type="submit" variant="quiz">Add</Button>
          </form>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Built-in</th><th></th></tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.name}</td>
                    <td>{category.builtIn ? "Yes" : "No"}</td>
                    <td>
                      <div className="admin-actions">
                        <Button type="button" variant="quizOutline" onClick={() => { setRenaming(category); setRenameName(category.name); setRenameError(""); }}>Rename</Button>
                        <Button type="button" variant="quizOutline" onClick={() => removeCategory(category)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <CreateQuizDialog
        open={editOpen}
        quiz={editingQuiz}
        defaultCategory={editingQuiz?.category || "Programming"}
        onOpenChange={setEditOpen}
      />
      <Dialog open={renaming !== null} onOpenChange={(open) => { if (!open) setRenaming(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename type</DialogTitle>
            <DialogDescription>Choose a new name for this type.</DialogDescription>
          </DialogHeader>
          <form onSubmit={saveRename}>
            <label className="field-label" htmlFor="admin-rename-type">Type name</label>
            <input id="admin-rename-type" className="quiz-input" value={renameName} aria-invalid={Boolean(renameError)} onChange={(event) => { setRenameName(event.target.value); setRenameError(""); }} />
            {renameError && <p role="alert" className="validation-error">{renameError}</p>}
            <div className="publish-row rename-save"><Button type="submit" variant="quiz" className="publish-button">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
