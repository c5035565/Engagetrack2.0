import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { requestPasswordReset } from "../../api/client";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await requestPasswordReset(trimmed);
      setMessage(res.message);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <h2 className="auth-title">Forgot Password</h2>
      <p className="auth-subtitle">
        Enter your account email and we will send you a password reset link.
      </p>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@shu.ac.uk"
            required
            autoComplete="email"
          />
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>
      </form>

      {message && <p className="auth-alert auth-alert-success">{message}</p>}
      {error && <p className="auth-alert auth-alert-error">{error}</p>}

      <p className="auth-footer">
        <Link to="/" className="auth-back-link">
          ← Back to home
        </Link>
      </p>
    </section>
  );
}