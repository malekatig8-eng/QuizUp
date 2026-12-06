import { Routes, Route, Navigate, Outlet, useSearchParams } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import QuizTypesPage from './pages/QuizTypesPage';
import ProfilePage from './pages/ProfilePage';
import ResultPage from './pages/ResultPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminPage from './pages/AdminPage';
import DashboardPage from './pages/DashboardPage';
import QuizzesPage from './pages/QuizzesPage';
import GeneratePage from './pages/GeneratePage';
import { Header } from './components/quizup/header';
import { Toaster } from './components/ui/sonner';
import { getToken } from './lib/auth';

function Layout() {
  const [params] = useSearchParams();
  const category = params.get("category")?.trim();

  return (
    <>
      <Header defaultCategory={category || "Programming"} />
      <Outlet />
    </>
  );
}

function RouteProtegee() {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Layout />}>
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/quiz-types" element={<QuizTypesPage />} />
          <Route element={<RouteProtegee />}>
            <Route path="/home" element={<DashboardPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/generate" element={<GeneratePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/users" element={<AdminPage />} />
            <Route path="/admin/quizzes" element={<AdminPage />} />
            <Route path="/admin/categories" element={<AdminPage />} />
          </Route>
        </Route>
        <Route element={<RouteProtegee />}>
          <Route path="/profile/:id" element={<ResultPage />} />
        </Route>
        <Route path="/create-quiz" element={<Navigate to="/quiz-types" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster position="bottom-right" />
    </>
  );
}
