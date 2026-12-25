import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request ? "Server is currently unreachable. Please try again shortly." : "Registration failed")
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
              Join a house of <span>rare artistry</span>
            </h1>
            <p>
              Collect handcrafted pieces or transform your account into an artisan boutique in moments.
            </p>
          </div>
          <div className="auth-perks">
            <span>✦ Seamless multi-boutique shopping bag</span>
            <span>✦ Become a seller anytime with one step</span>
            <span>✦ Direct artisan storytelling &amp; reviews</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <span className="eyebrow">New Patron</span>
          <h2>Create Account</h2>
          <div className="gold-divider-left" />

          <form onSubmit={handleSubmit}>
            {error && <p className="error">{error}</p>}
            <label className="field-label" htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
            <label className="field-label" htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <label className="field-label" htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already a member? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
