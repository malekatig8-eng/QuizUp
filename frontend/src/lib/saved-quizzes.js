import { useEffect, useState } from "react";
import { apiFetch } from "./auth";

export const QUIZ_CHANGE_EVENT = "quizup-quizzes-changed";

export async function addQuiz(quiz) {
  const data = await apiFetch("/api/quizzes", {
    method: "POST",
    auth: true,
    body: quizBody(quiz),
  });
  const saved = quizFrom(data);
  if (!saved) throw new Error("Something went wrong.");
  window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
  return saved;
}

export async function updateQuiz(id, quiz) {
  const data = await apiFetch(`/api/quizzes/${id}`, {
    method: "PATCH",
    auth: true,
    body: quizBody(quiz),
  });
  const saved = quizFrom(data);
  if (!saved) throw new Error("Something went wrong.");
  window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
  return saved;
}

export async function deleteQuiz(id) {
  await apiFetch(`/api/quizzes/${id}`, { method: "DELETE", auth: true });
  window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
}

export function useSavedQuizzes(category = "", search = "", page = 1, enabled = true) {
  const [quizzes, setQuizzes] = useState([]);
  const [ready, setReady] = useState(!enabled);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  useEffect(() => {
    if (!enabled) {
      setQuizzes([]);
      setMeta({ page: 1, pages: 1, total: 0 });
      setError("");
      setReady(true);
      return undefined;
    }
    let cancelled = false;
    const refresh = () => {
      const query = new URLSearchParams();
      if (category) query.set("category", category);
      if (search) query.set("q", search);
      query.set("page", String(page));
      apiFetch(`/api/quizzes?${query}`)
        .then((data) => {
          if (cancelled) return;
          setQuizzes(quizzesFrom(data));
          setMeta(pageFrom(data));
          setError("");
          setReady(true);
        })
        .catch((caught) => {
          if (cancelled) return;
          setError(caught instanceof Error ? caught.message : "Something went wrong.");
          setReady(true);
        });
    };
    refresh();
    window.addEventListener(QUIZ_CHANGE_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(QUIZ_CHANGE_EVENT, refresh);
    };
  }, [category, search, page, enabled]);
  return { quizzes, ready, error, ...meta };
}

function quizBody(quiz) {
  return {
    title: quiz.title,
    description: quiz.description ?? "",
    category: quiz.category,
    questions: quiz.questions.map((question) => ({
      text: question.text,
      options: question.options,
      correct: question.correct,
    })),
  };
}

export function useQuiz(id) {
  const [quiz, setQuiz] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    apiFetch(`/api/quizzes/${id}`)
      .then((data) => {
        if (cancelled) return;
        setQuiz(quizFrom(data));
        setError("");
        setReady(true);
      })
      .catch((caught) => {
        if (cancelled) return;
        const message = caught instanceof Error ? caught.message : "Something went wrong.";
        setQuiz(null);
        setError(message === "Quiz not found." ? "" : message);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  return { quiz, ready, error };
}

function pageFrom(data) {
  return {
    page: Number(data?.page) || 1,
    pages: Number(data?.pages) || 1,
    total: Number(data?.total) || 0,
  };
}

function quizzesFrom(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.quizzes)) return [];
  return data.quizzes.filter(isSavedQuiz).map((quiz) => ({
    ...quiz,
    description: typeof quiz.description === "string" ? quiz.description : "",
  }));
}

function quizFrom(data) {
  if (!data || typeof data !== "object" || !("quiz" in data)) return null;
  if (!isSavedQuiz(data.quiz)) return null;
  return { ...data.quiz, description: typeof data.quiz.description === "string" ? data.quiz.description : "" };
}

function isSavedQuiz(value) {
  if (!value || typeof value !== "object") return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.title !== "string") return false;
  if (typeof value.category !== "string" || !value.category.trim()) return false;
  if (typeof value.authorId !== "string") return false;
  if (typeof value.createdAt !== "string") return false;
  if (!Array.isArray(value.questions) || !value.questions.every(isQuestion)) return false;
  return true;
}

function isQuestion(value) {
  if (!value || typeof value !== "object") return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.text !== "string") return false;
  if (typeof value.correct !== "number") return false;
  if (!Array.isArray(value.options) || !value.options.every((option) => typeof option === "string")) return false;
  return true;
}
