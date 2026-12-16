const TOKEN = "engagetrack.token";
export const UNAUTHORIZED_EVENT = "engagetrack:unauthorized";

export const storeToken = {
  get: () => localStorage.getItem(TOKEN),
  set: (token: string) => localStorage.setItem(TOKEN, token),
  clear: () => localStorage.removeItem(TOKEN),
};

export class ApiError extends Error {
  status: number;
  code: string;
  details: { field: string; message: string }[];

  constructor(
    status: number,
    code: string,
    message: string,
    details: { field: string; message: string }[] = []
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function fetchApi<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = storeToken.get();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(path, { ...options, headers });
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/api/auth/login")) {
      storeToken.clear();
      localStorage.removeItem("engagetrack.user");
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    const error = body?.error;
    throw new ApiError(
      res.status,
      error?.code ?? "UNKNOWN",
      error?.message ?? `Request failed (${res.status})`,
      error?.details ?? []
    );
  }

  return body as T;
}

export function getCurrentUser(): { userId: number; role: "Student" | "Lecturer" | "Admin" } | null {
  const token = storeToken.get();
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return { userId: payload.userId, role: payload.role };
  } catch {
    return null;
  }
}