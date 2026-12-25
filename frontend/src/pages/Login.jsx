import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request ? "Server is currently unreachable. Please try again shortly." : "Sign in failed")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-showcase">
          <div className="auth-showcase-inner">
            <BrandLogo size={64} />
            <h1>
              Welcome back to <span>timeless craft</span>
            </h1>
            <p>
              Step inside Artisan's Corner to explore heirloom creations from master makers around the world.
            </p>
          </div>
          <div className="auth-perks">
            <span>✦ Curated independent artisan boutiques</span>
            <span>✦ Verified-purchase ratings &amp; provenance</span>
            <span>✦ Protected checkout &amp; order tracking</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <span className="eyebrow">Member Access</span>
          <h2>Sign In</h2>
          <div className="gold-divider-left" />

          <form onSubmit={handleSubmit}>
            {error && <p className="error">{error}</p>}
            <label className="field-label" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <label className="field-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            New to the House? <Link to="/register">Create an Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
