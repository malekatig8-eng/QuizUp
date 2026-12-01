import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, UserRound, Plus, LogOut, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { apiFetch, getToken } from "../../lib/auth";
import { CreateQuizDialog } from "./create-quiz-dialog";

export function Header({ auth, create = false, defaultCategory = "Programming" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    if (auth || !getToken()) return;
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
  }, [auth]);
  return <header className="app-header">
    <Link to={auth ? "/" : "/quiz-types"} className="logo" aria-label="QuizUp home"><GraduationCap /><span>QuizUp</span></Link>
    <div className="header-right">
      {auth ? <><span className="header-prompt">{auth === "signup" ? "Already have an account?" : "Don't have an account?"}</span><Link className="text-link" to={auth === "signup" ? "/login" : "/signup"}>{auth === "signup" ? "Log in" : "Sign Up"}</Link></> : <>
        {create && <Button variant="quiz" className="header-create" onClick={() => setCreateOpen(true)}><Plus />Create Your Quiz</Button>}
        {create && <CreateQuizDialog open={createOpen} onOpenChange={setCreateOpen} defaultCategory={defaultCategory} />}
        <div className="relative"><Button variant="ghost" size="icon" className="avatar-button" aria-label="Account menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><UserRound /></Button>
          {menuOpen && <div className="avatar-menu">
            {role === "admin" && <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); navigate("/admin"); }}><Shield />Admin</Button>}
            <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); navigate("/profile"); }}><UserRound />Account</Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); navigate("/login"); }}><LogOut />Log out</Button>
          </div>}
        </div>
      </>}
    </div>
  </header>;
}
