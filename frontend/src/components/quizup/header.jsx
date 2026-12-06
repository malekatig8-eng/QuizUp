import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Brain, ChevronDown, House, Layers, LayoutGrid, LogOut, Plus, Sparkles, Tags, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { clearSession, getToken, useAccount } from "../../lib/auth";
import { CreateQuizDialog } from "./create-quiz-dialog";

export function Header({ auth, defaultCategory = "Programming" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { account, ready } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const role = account?.role === "admin" ? "admin" : "player";
  const loggedIn = !auth && Boolean(getToken());

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return <header className="app-header">
    <Link to={auth || !loggedIn ? "/" : role === "admin" ? "/admin" : "/home"} className="logo" aria-label="QuizUp home"><Brain /><span>QuizUp</span></Link>
    {loggedIn && ready && (
      <nav className="nav-links" aria-label="Main">
        {role === "admin" ? (
          <>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <House />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Users />
              <span>Users</span>
            </NavLink>
            <NavLink
              to="/admin/quizzes"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <LayoutGrid />
              <span>Quiz</span>
            </NavLink>
            <NavLink
              to="/admin/categories"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Tags />
              <span>Categories</span>
            </NavLink>
            <NavLink
              to="/generate"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Sparkles />
              <span>Generate</span>
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/home"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <House />
              <span>Home</span>
            </NavLink>
            <NavLink
              to="/quizzes"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <LayoutGrid />
              <span>Browse</span>
            </NavLink>
            <NavLink
              to="/quiz-types"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Layers />
              <span>Choose a Quiz Type</span>
            </NavLink>
            <button type="button" className={createOpen ? "nav-link active" : "nav-link"} onClick={() => setCreateOpen(true)}><Plus /><span>Create a Quiz</span></button>
            <NavLink
              to="/generate"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Sparkles />
              <span>Generate</span>
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <UserRound />
              <span>Profile</span>
            </NavLink>
          </>
        )}
      </nav>
    )}
    <div className="header-right">
      {auth ? <><span className="header-prompt">{auth === "signup" ? "Already have an account?" : "Don't have an account?"}</span><Link className="text-link" to={auth === "signup" ? "/login" : "/signup"}>{auth === "signup" ? "Log in" : "Sign Up"}</Link></> : loggedIn ? <>
        {role === "admin" && location.pathname.startsWith("/admin") ? null : role === "admin" ? <Link className="admin-pill" to="/admin">Admin</Link> : null}
        <CreateQuizDialog open={createOpen} onOpenChange={setCreateOpen} defaultCategory={defaultCategory} />
        <div className="avatar-wrap">
          <span className="notify-badge" aria-hidden="true" />
          <Button variant="ghost" size="icon" className="avatar-button" aria-label="Account menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><UserRound /></Button>
          <button type="button" className="avatar-caret" aria-label="Open account menu" onClick={() => setMenuOpen(!menuOpen)}><ChevronDown /></button>
          {menuOpen && <div className="avatar-menu">
            {role !== "admin" && <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); navigate("/profile"); }}><UserRound />Profile</Button>}
            <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); clearSession(); navigate("/login", { replace: true }); }}><LogOut />Log out</Button>
          </div>}
        </div>
      </> : <Link className="admin-pill" to="/login">Log in</Link>}
    </div>
  </header>;
}
