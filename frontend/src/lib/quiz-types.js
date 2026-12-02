import { useEffect, useState } from "react";
import { apiFetch } from "./auth";
import { QUIZ_CHANGE_EVENT } from "./saved-quizzes";

export const TYPE_CHANGE_EVENT = "quizup-types-changed";

export function useQuizTypes({ search = "", page = 1, all = false } = {}) {
  const [types, setTypes] = useState([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      const load = all ? listAllQuizTypes() : listQuizTypes({ search, page });
      load
        .then((next) => {
          if (cancelled) return;
          setTypes(next.types);
          setPages(next.pages);
          setTotal(next.total);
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
    window.addEventListener(TYPE_CHANGE_EVENT, refresh);
    window.addEventListener(QUIZ_CHANGE_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(TYPE_CHANGE_EVENT, refresh);
      window.removeEventListener(QUIZ_CHANGE_EVENT, refresh);
    };
  }, [search, page, all]);
  return { types, error, ready, pages, total };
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

async function listQuizTypes({ search = "", page = 1 } = {}) {
  const query = new URLSearchParams();
  if (search) query.set("q", search);
  query.set("page", String(page));
  const data = await apiFetch(`/api/categories?${query}`);
  return {
    types: data && typeof data === "object" && Array.isArray(data.categories) ? data.categories.filter(isQuizType) : [],
    page: Number(data?.page) || 1,
    pages: Number(data?.pages) || 1,
    total: Number(data?.total) || 0,
  };
}

async function listAllQuizTypes() {
  const first = await listQuizTypes({ page: 1 });
  const types = [...first.types];
  for (let page = 2; page <= first.pages; page += 1) {
    const next = await listQuizTypes({ page });
    types.push(...next.types);
  }
  return { types, page: 1, pages: 1, total: types.length };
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
