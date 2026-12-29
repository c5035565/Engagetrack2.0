const TOKEN = "engagetrack.token";
export const UNAUTHORIZED_EVENT = "engagetrack:unauthorized";

export const storeToken = {
  get: () => localStorage.getItem(TOKEN),
  set: (token: string) => localStorage.setItem(TOKEN, token),
  clear: () => localStorage.removeItem(TOKEN),
};

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return fetchApi<{ message: string }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  token: string,
  password: string
): Promise<{ message: string }> {
  return fetchApi<{ message: string }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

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
    const error = body?.error;

    if (res.status === 401 && !path.startsWith("/api/auth/login")) {
      if (token && storeToken.get() === token) {
        storeToken.clear();
        localStorage.removeItem("engagetrack.user");
        window.dispatchEvent(
          new CustomEvent(UNAUTHORIZED_EVENT, {
            detail: {
              code: error?.code ?? "UNAUTHENTICATED",
              message:
                error?.code === "SESSION_EXPIRED"
                  ? "Your session has expired due to 30 minutes of inactivity. Please log in again."
                  : "Please log in to continue.",
            },
          })
        );
      }
    }
    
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