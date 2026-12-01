const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

import { parseValidationDetail, type FieldErrors } from "@/lib/validation-errors";

export const TOKEN_KEY = "finsight_token";

// Endpoints that create a session or work without one. They never send the
// stored token, and a 401 from them doesn't mean the current session ended.
const PUBLIC_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/demo",
  "/auth/forgot-password",
  "/auth/reset-password",
];

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export class ApiError extends Error {
  status: number;
  /** Per-field messages when the API rejected the input (422). */
  fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = PUBLIC_PATHS.includes(path) ? null : getToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Ignore late 401s that belong to a token we've already replaced
    if (res.status === 401 && token && getToken() === token) {
      onUnauthorized?.();
    }

    const detail = data?.detail ?? data?.message;

    const invalid = parseValidationDetail(detail);
    if (invalid) {
      throw new ApiError(invalid.message, res.status, invalid.fieldErrors);
    }

    // Only plain sentences are shown; any other shape gets a generic message
    throw new ApiError(
      typeof detail === "string" && detail
        ? detail
        : `Request failed with status ${res.status}`,
      res.status
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
