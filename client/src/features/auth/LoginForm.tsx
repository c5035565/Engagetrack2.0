import { useState, type FormEvent } from "react";
import { ApiError, fetchApi, storeToken } from "../../api/client";
import "./LoginForm.css";

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: "Student" | "Lecturer" | "Admin";
}

interface LoginResponse {
  token: string;
  user: AuthUser;
}

interface LoginFormProps {
  onSuccess: (user: AuthUser) => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetchApi<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      storeToken.set(response.token);
      localStorage.setItem("engagetrack.user", JSON.stringify(response.user));
      onSuccess(response.user);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("An unexpected error occurred. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-card">
      <h2 className="login-card__heading">Login</h2>

      <form className="login-form" onSubmit={handleSubmit}>
        <label className="login-form__field">
          <span>Email</span>
          <input
            className="login-form__input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@shu.ac.uk"
          />
        </label>

        <label className="login-form__field">
          <span>Password</span>
          <input
            className="login-form__input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {errorMessage && (
          <p role="alert" className="login-form__error">
            {errorMessage}
          </p>
        )}

        <button type="submit" disabled={submitting} className="login-form__submit">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </section>
  );
}