import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, fetchApi, storeToken } from "../../api/client";

type LoginResponse = {
  token: string;
  user?: {
    id: string;
    email: string;
    role: string;
  };
};

export function LoginPage({
  onLogin,
}: {
  onLogin?: (role: string | null) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetchApi<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      storeToken.set(res.token);
      if (onLogin) {
        onLogin(res.user?.role ?? null);
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? `${err.status}: ${err.message}`
          : "Invalid email or password."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2 className="auth-title">Log in</h2>
      <p className="auth-subtitle">
        Sign in with your university email and password.
      </p>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@shu.ac.uk"
            required
            autoComplete="email"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Log in"}
        </button>
      </form>

      {error && <p className="auth-alert auth-alert-error">{error}</p>}

      <p className="auth-footer">
        <Link to="/forgot-password" className="auth-back-link">
          Forgot password?
        </Link>
        </p>
        
       
    </section>
  );
}