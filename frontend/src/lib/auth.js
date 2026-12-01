const TOKEN_KEY = "quizup_token";
const USER_KEY = "quizup_user_id";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function setUserId(id) {
  localStorage.setItem(USER_KEY, id);
}

export function getUserId() {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(USER_KEY);
  if (stored) return stored;
  const token = getToken();
  if (!token) return null;
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const payload = JSON.parse(atob(segment.replace(/-/g, "+").replace(/_/g, "/")));
    if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") return null;
    return payload.sub;
  } catch {
    return null;
  }
}

export function apiUrl(path) {
  const configured = import.meta.env.VITE_API_URL;
  const base = (configured ?? "http://localhost:5000").replace(/\/$/, "");
  return `${base}${path}`;
}

export async function signupRequest(body) {
  return authRequest("/api/auth/signup", body);
}

export async function loginRequest(body) {
  return authRequest("/api/auth/login", body);
}

async function authRequest(path, body) {
  let response;
  try {
    response = await fetch(apiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach the server. Is the API running?");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = messageFrom(data);
    throw new Error(message ?? "Something went wrong.");
  }
  if (!isAuthSuccess(data)) {
    throw new Error("Something went wrong.");
  }
  return data;
}

export async function apiFetch(path, options = {}) {
  const headers = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const init = { method: options.method ?? "GET", headers };
  if (options.body !== undefined) init.body = JSON.stringify(options.body);
  let response;
  try {
    response = await fetch(apiUrl(path), init);
  } catch {
    throw new Error("Could not reach the server. Is the API running?");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(messageFrom(data) ?? "Something went wrong.");
  return data;
}

function messageFrom(data) {
  if (!data || typeof data !== "object" || !("message" in data)) return undefined;
  return typeof data.message === "string" ? data.message : undefined;
}

function isAuthSuccess(data) {
  if (!data || typeof data !== "object") return false;
  if (typeof data.token !== "string") return false;
  if (!data.user || typeof data.user !== "object") return false;
  const user = data.user;
  return typeof user.id === "string" && typeof user.username === "string" && typeof user.email === "string";
}
