import { useEffect, useState } from "react";
import { apiFetch } from "./auth";

export async function saveResult(body) {
  const data = await apiFetch("/api/results", { method: "POST", auth: true, body });
  const saved = resultFrom(data, true);
  if (!saved) throw new Error("Something went wrong.");
  return saved;
}

export function useResults(search = "", page = 1) {
  const [results, setResults] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [pages, setPages] = useState(1);
  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams();
    if (search) query.set("q", search);
    query.set("page", String(page));
    apiFetch(`/api/results?${query}`, { auth: true })
      .then((data) => {
        if (cancelled) return;
        setResults(resultsFrom(data));
        setPages(Number(data?.pages) || 1);
        setError("");
        setReady(true);
      })
      .catch((caught) => {
        if (cancelled) return;
        setError(caught instanceof Error ? caught.message : "Something went wrong.");
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [search, page]);
  return { results, ready, error, pages };
}

export function useResult(id) {
  const [result, setResult] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/results/${id}`, { auth: true })
      .then((data) => {
        if (cancelled) return;
        setResult(resultFrom(data, true));
        setError("");
        setReady(true);
      })
      .catch((caught) => {
        if (cancelled) return;
        const message = caught instanceof Error ? caught.message : "Something went wrong.";
        setResult(null);
        setError(message === "Result not found." ? "" : message);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  return { result, ready, error };
}

function resultsFrom(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.results)) return [];
  return data.results.filter((item) => isResult(item, false));
}

function resultFrom(data, withQuestions) {
  if (!data || typeof data !== "object" || !("result" in data)) return null;
  return isResult(data.result, withQuestions) ? data.result : null;
}

function isResult(value, withQuestions) {
  if (!value || typeof value !== "object") return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.quizId !== "string") return false;
  if (typeof value.title !== "string") return false;
  if (typeof value.category !== "string") return false;
  if (typeof value.score !== "number") return false;
  if (typeof value.total !== "number") return false;
  if (typeof value.createdAt !== "string") return false;
  if (withQuestions && (!Array.isArray(value.questions) || !value.questions.every(isAnsweredQuestion))) return false;
  return true;
}

function isAnsweredQuestion(value) {
  if (!value || typeof value !== "object") return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.text !== "string") return false;
  if (typeof value.correct !== "number") return false;
  if (typeof value.picked !== "number") return false;
  if (!Array.isArray(value.options) || !value.options.every((option) => typeof option === "string")) return false;
  return true;
}
