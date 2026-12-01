import { useEffect, useState } from "react";
import { apiFetch } from "./auth";
import { QUIZ_CHANGE_EVENT } from "./saved-quizzes";

export const TYPE_CHANGE_EVENT = "quizup-types-changed";

export function useQuizTypes() {
  const [types, setTypes] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      listQuizTypes()
        .then((next) => {
          if (cancelled) return;
          setTypes(next);
          setError("");
        })
        .catch((caught) => {
          if (cancelled) return;
          setError(caught instanceof Error ? caught.message : "Something went wrong.");
        });
    };
    refresh();
    window.addEventListener(TYPE_CHANGE_EVENT, refresh);
    window.addEventListener(QUIZ_CHANGE_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(TYPE_CHANGE_EVENT, refresh);
      window.removeEventListener(QUIZ_CHANGE_EVENT, refresh);
    };
  }, []);
  return { types, error };
}

export async function addQuizType(name) {
  const data = await apiFetch("/api/categories", { method: "POST", auth: true, body: { name } });
  const created = categoryFrom(data);
  if (!created) throw new Error("Something went wrong.");
  window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
  return created;
}

export async function renameQuizType(id, name) {
  const data = await apiFetch(`/api/categories/${id}`, { method: "PATCH", auth: true, body: { name } });
  const renamed = categoryFrom(data);
  if (!renamed) throw new Error("Something went wrong.");
  window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
  window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
  return renamed;
}

export async function deleteQuizType(id) {
  await apiFetch(`/api/categories/${id}`, { method: "DELETE", auth: true });
  window.dispatchEvent(new Event(TYPE_CHANGE_EVENT));
}

async function listQuizTypes() {
  const data = await apiFetch("/api/categories");
  if (!data || typeof data !== "object" || !Array.isArray(data.categories)) return [];
  return data.categories.filter(isQuizType);
}

function categoryFrom(data) {
  if (!data || typeof data !== "object" || !("category" in data)) return null;
  return isQuizType(data.category) ? data.category : null;
}

function isQuizType(value) {
  if (!value || typeof value !== "object") return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.name !== "string" || !value.name.trim()) return false;
  if (typeof value.builtIn !== "boolean") return false;
  if (value.authorId !== null && typeof value.authorId !== "string") return false;
  return true;
}
