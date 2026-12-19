
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowRight } from "lucide-react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      "If an account exists with that email, a password recovery link has been requested. Check your inbox and spam folder."
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-brand">
          ComBox
        </Link>

        <span className="auth-eyebrow">ACCOUNT RECOVERY</span>

        <h1>Forgot your password?</h1>

        <p className="auth-description">
          Enter the email address associated with your ComBox account.
          We'll send you a link to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="recoveryEmail">Email address</label>

          <input
            id="recoveryEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          {error && <p className="auth-error">{error}</p>}

          {message && <p className="auth-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Requesting link..." : "Send recovery link"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="auth-switch">
          Remembered your password?{" "}
          <Link to="/signin">Back to sign in</Link>
        </p>

      </div>
    </main>
  );
}

export default ForgotPassword;
