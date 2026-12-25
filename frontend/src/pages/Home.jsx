import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import BrandLogo from "../components/BrandLogo";

function ProductSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <div className="card-media skeleton" />
      <div className="card-body">
        <div className="skeleton" style={{ height: 22, width: "78%" }} />
        <div className="skeleton" style={{ height: 14, width: "45%", marginTop: 8 }} />
        <div className="skeleton" style={{ height: 18, width: "35%", marginTop: 10 }} />
      </div>
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async (q = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/products", { params: q ? { search: q } : {} });
      setProducts(data.products || []);
    } catch {
      setError("Our atelier server is momentarily unreachable. It may be waking up from sleep — please try again in a few seconds.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(search);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-logo">
            <BrandLogo size={76} />
          </div>
          <div>
            <span className="eyebrow eyebrow-light">The Royal Craft Collection</span>
          </div>
          <h1>
            Curated <span>Handcrafted</span> Treasures
          </h1>
          <div className="gold-divider" />
          <p>
            Discover heirloom-grade pottery, textiles, jewelry, and bespoke artistry crafted by independent masters.
          </p>

          <form onSubmit={handleSearch} className="search-bar">
            <input
              placeholder="Search vases, handloom silk, brassware..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Explore</button>
          </form>

          <div className="hero-pillars">
            <span>✦ Authentic Makers</span>
            <span>✦ Verified Provenance</span>
            <span>✦ Worldwide Dispatch</span>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Gallery</span>
            <h2>Featured Pieces</h2>
          </div>
          {!loading && !error && (
            <span className="section-count">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
          )}
        </div>

        {error && (
          <div className="error-box">
            <p className="error-title">Server Unreachable</p>
            <p className="error">{error}</p>
            <button type="button" onClick={() => fetchProducts(search)}>
              Retry Connection
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid">
            {[1, 2, 3, 4].map((n) => (
              <ProductSkeleton key={n} />
            ))}
          </div>
        ) : (
          !error && (
            <div className="grid">
              {products.map((p) => (
                <Link key={p._id} to={`/product/${p._id}`} className="card">
                  <div className="card-media">
                    <img src={p.imageUrl} alt={p.name} loading="lazy" />
                  </div>
                  <div className="card-body">
                    <span className="card-title">{p.name}</span>
                    <div className="card-meta">
                      <span className="card-store">{p.store?.name || "Atelier"}</span>
                      <span className="price">${p.price.toFixed(2)}</span>
                    </div>
                  </div>
                </Link>
              ))}
              {!products.length && (
                <p style={{ color: "var(--ink-muted)", gridColumn: "1 / -1", textAlign: "center", padding: "32px 0" }}>
                  No handcrafted pieces matched your search.
                </p>
              )}
            </div>
          )
        )}
      </div>
    </>
  );
}
