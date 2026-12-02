import { Link, useLocation, useNavigate } from "react-router-dom";
import { Brain, ChevronDown, House, Layers, LayoutGrid, LogOut, Plus, Sparkles, Tags, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { getToken, useAccount } from "../../lib/auth";
import { CreateQuizDialog } from "./create-quiz-dialog";

const playerLinks = [
  { to: "/home", label: "Home", icon: House },
  { to: "/quizzes", label: "Browse", icon: LayoutGrid },
  { to: "/quiz-types", label: "Choose a Quiz Type", icon: Layers },
  { to: "/generate", label: "Generate", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: UserRound },
];

const adminLinks = [
  { to: "/admin", label: "Dashboard", icon: House },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/quizzes", label: "Quiz", icon: LayoutGrid },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/generate", label: "Generate", icon: Sparkles },
];

export function Header({ auth, defaultCategory = "Programming" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { account, ready } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const role = account?.role === "admin" ? "admin" : "player";
  const loggedIn = !auth && Boolean(getToken());
  const links = role === "admin" && loggedIn ? adminLinks : playerLinks;

  useEffect(() => setMenuOpen(false), [location.pathname]);

  function active(to) {
    if (to === "/admin") return location.pathname === "/admin";
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  }

  return <header className="app-header">
    <Link to={auth || !loggedIn ? "/" : role === "admin" ? "/admin" : "/home"} className="logo" aria-label="QuizUp home"><Brain /><span>QuizUp</span></Link>
    {loggedIn && ready && (
      <nav className="nav-links" aria-label="Main">
        {(role === "admin" ? links : links.slice(0, 3)).map((link) => {
          const Icon = link.icon;
          return <Link key={link.to} to={link.to} className={active(link.to) ? "nav-link active" : "nav-link"}><Icon /><span>{link.label}</span></Link>;
        })}
        {role !== "admin" && <button type="button" className={createOpen ? "nav-link active" : "nav-link"} onClick={() => setCreateOpen(true)}><Plus /><span>Create a Quiz</span></button>}
        {role !== "admin" && links.slice(3).map((link) => {
          const Icon = link.icon;
          return <Link key={link.to} to={link.to} className={active(link.to) ? "nav-link active" : "nav-link"}><Icon /><span>{link.label}</span></Link>;
        })}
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
            <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); navigate("/login"); }}><LogOut />Log out</Button>
          </div>}
        </div>
      </> : <Link className="admin-pill" to="/login">Log in</Link>}
    </div>
  </header>;
}
