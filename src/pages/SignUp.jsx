
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowRight } from "lucide-react";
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

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState("reader");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: fullName,
          account_type: accountType,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setLoading(false);

    if (data.session) {
      navigate("/");
    } else {
      setMessage(
        "Your account has been created. Check your email to confirm your address before signing in."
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
          Join the growing community discovering and supporting
          Nigerian comics.
        </p>

        <form onSubmit={handleSignUp}>

          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            required
          />

          <label htmlFor="signupEmail">Email address</label>
          <input
            id="signupEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="signupPassword">Password</label>
          <input
            id="signupPassword"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />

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

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/signin">Sign in</Link>
        </p>

      </div>
    </main>
  );
}

export default SignUp;
