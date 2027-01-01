import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowRight, Mail, Eye, EyeOff } from "lucide-react";
import "./SignUp.css";

const accountTypes = [
  {
    value: "reader",
    label: "Reader",
    description: "Discover comics, vote and join discussions.",
  },
  {
    value: "creator",
    label: "Creator",
    description: "Build your professional creator portfolio.",
  },
  {
    value: "studio_publisher",
    label: "Studio / Publisher",
    description: "Represent a comic studio or publishing company.",
  },
];

function SignUp() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState("reader");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSignUp(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setConfirmationEmail("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: fullName.trim(),
          account_type: accountType,
        },
        emailRedirectTo: window.location.origin,
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      navigate("/");
    } else {
      setConfirmationEmail(email.trim());

      setMessage(
        "Your account has been created. We have requested a confirmation email. Check your inbox and spam folder."
      );
    }
  }

  async function handleResendConfirmation() {
    if (!confirmationEmail) return;

    setError("");
    setMessage("");
    setResending(true);

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: confirmationEmail,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    setResending(false);

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "Another confirmation email has been requested. Check your inbox and spam folder."
      );
    }
  }

  return (
    <main className="auth-page signup-page">
      <div className="auth-card signup-card">
        <Link to="/" className="auth-brand">
          ComBox
        </Link>

        <span className="auth-eyebrow">JOIN THE COMMUNITY</span>

        <h1>Create your account.</h1>

        <p className="auth-description">
          Join the growing community discovering and supporting Nigerian comics.
        </p>

        <form onSubmit={handleSignUp}>
          <label htmlFor="fullName">Full name</label>

          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            required
          />

          <label htmlFor="signupEmail">Email address</label>

          <input
            id="signupEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <div className="password-field">
            <label htmlFor="signupPassword">Password</label>

            <div className="password-input-wrap">
              <input
                id="signupPassword"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <label htmlFor="accountType">What best describes you?</label>

          <select
            id="accountType"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
            required
          >
            {accountTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>

          <div className="account-type-descriptions">
            {accountTypes
              .filter((type) => type.value === accountType)
              .map((type) => (
                <p key={type.value}>{type.description}</p>
              ))}
          </div>

          {error && <p className="auth-error">{error}</p>}

          {message && <p className="auth-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        {confirmationEmail && (
          <div className="resend-confirmation">
            <p>
              Didn't receive the confirmation email sent to{" "}
              <strong>{confirmationEmail}</strong>?
            </p>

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
        )}

        <p className="auth-switch">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

export default SignUp;