import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import "./ResetPassword.css";

function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkRecoverySession() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setError("We could not verify your recovery link.");
      }

      setReady(Boolean(session));
      setChecking(false);
    }

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setReady(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (password.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // End this recovery session before returning to Sign In.
    const { error: signOutError } = await supabase.auth.signOut({
      scope: "local",
    });

    setLoading(false);

    if (signOutError) {
      setError(
        "Your password was changed, but we could not end the recovery session. Please sign out before signing in again."
      );
      return;
    }

    navigate("/signin", {
      replace: true,
      state: { passwordUpdated: true },
    });
  }

  if (checking) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <p>Verifying your password recovery link...</p>
        </div>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <Link to="/" className="auth-brand">
            ComBox
          </Link>

          <h1>Recovery link unavailable</h1>

          <p className="auth-description">
            This link may have expired or already been used. Request a new
            password recovery link to continue.
          </p>

          <Link to="/forgot-password" className="recovery-link">
            Request another link
          </Link>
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

        <span className="auth-eyebrow">NEW PASSWORD</span>

        <h1>Reset your password.</h1>

        <p className="auth-description">
          Choose a new password for your ComBox account.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="password-field">
            <label htmlFor="newPassword">New password</label>

            <div className="password-input-wrap">
              <input
                id="newPassword"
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

          <div className="password-field">
            <label htmlFor="confirmPassword">Confirm new password</label>

            <div className="password-input-wrap">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your new password again"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                aria-pressed={showConfirmPassword}
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Updating password..." : "Update password"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </main>
  );
}

export default ResetPassword;