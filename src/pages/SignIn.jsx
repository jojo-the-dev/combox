
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, Mail } from "lucide-react";
import "./SignIn.css";

function SignIn() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSignIn(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    navigate("/");
  }

  async function handleResendConfirmation() {
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setError("");
    setMessage("");
    setResending(true);

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "A new confirmation email has been requested. Check your inbox and spam folder."
      );
    }

    setResending(false);
  }

  if (user) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>You're already signed in.</h1>
          <Link to="/">Return to ComBox</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-brand">
          ComBox
        </Link>

        <span className="auth-eyebrow">WELCOME BACK</span>

        <h1>Good to see you again.</h1>

        <p className="auth-description">
          Sign in to your ComBox account and reconnect with
          the Nigerian comics community.
        </p>

        <form onSubmit={handleSignIn}>

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          {error && (
            <p className="auth-error">{error}</p>
          )}

          {message && (
            <p className="auth-success">{message}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <div className="resend-confirmation">
          <p>Haven't confirmed your email address?</p>

          <button
            type="button"
            onClick={handleResendConfirmation}
            disabled={resending}
          >
            <Mail size={16} />
            {resending
              ? "Requesting email..."
              : "Resend confirmation email"}
          </button>
        </div>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup">Join ComBox</Link>
        </p>

      </div>
    </main>
  );
}

export default SignIn;
