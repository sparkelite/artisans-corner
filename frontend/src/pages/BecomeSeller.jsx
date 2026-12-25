import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

export default function BecomeSeller() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/vendor/become-seller", { name, description });
      setUser({ ...user, roles: data.roles, store: data.store._id });
      navigate("/dashboard/seller");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request ? "Server is currently unreachable. Please try again shortly." : "Something went wrong")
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
              Showcase your <span>masterwork</span>
            </h1>
            <p>
              Launch your personal storefront and reach patrons who cherish authentic craftsmanship.
            </p>
          </div>
          <div className="auth-perks">
            <span>✦ Dedicated artisan atelier dashboard</span>
            <span>✦ Instant sales &amp; payout analytics</span>
            <span>✦ Effortless image hosting &amp; order control</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <span className="eyebrow">Atelier Onboarding</span>
          <h2>Open Your Boutique</h2>
          <div className="gold-divider-left" />

          <form onSubmit={handleSubmit}>
            {error && <p className="error">{error}</p>}
            <label className="field-label" htmlFor="store-name">Boutique Name</label>
            <input
              id="store-name"
              placeholder="e.g. Royal Terracotta Studio"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <label className="field-label" htmlFor="store-desc">Your Craft Story</label>
            <textarea
              id="store-desc"
              placeholder="Tell patrons about your materials, heritage, and process..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Opening Boutique..." : "Establish Boutique"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
