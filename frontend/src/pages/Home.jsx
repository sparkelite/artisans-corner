import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import BrandLogo from "../components/BrandLogo";
import { formatINR } from "../utils/currency";

const CATEGORIES = [
  "All",
  "Pottery & Ceramics",
  "Textiles & Silk",
  "Jewelry & Metals",
  "Brass & Decor",
  "Woodcraft",
  "Leather Goods",
  "Fine Art & Paintings",
  "Candles & Fragrance",
];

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
  const [activeQuery, setActiveQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async (q = activeQuery, cat = category, pg = page) => {
    setLoading(true);
    setError("");
    try {
      const params = { page: pg, limit: 12 };
      if (q) params.search = q;
      if (cat && cat !== "All") params.category = cat;
      const { data } = await api.get("/products", { params });
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      setError("Our atelier server is momentarily unreachable. Please try again in a few seconds.");
      setProducts([]);
      setTotal(0);
      setPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(activeQuery, category, page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuery, category, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveQuery(search.trim());
  };

  const handleCategory = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-logo">
            <BrandLogo size={76} />
          </div>
          <div>
            <span className="eyebrow eyebrow-light">India's Royal Handmade Collective</span>
          </div>
          <h1>
            Curated <span>Handcrafted</span> Treasures
          </h1>
          <div className="gold-divider" />
          <p>
            Discover heirloom pottery, Kanchipuram silk, antique brassware, jewelry, and authentic Indian crafts direct from master artisans.
          </p>

          <form onSubmit={handleSearch} className="search-bar">
            <input
              placeholder="Search vases, Kanchipuram silk, brass lamps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Explore</button>
          </form>

          <div className="hero-pillars">
            <span>✦ 100% Handmade</span>
            <span>✦ Direct From Artisans</span>
            <span>✦ Pan-India Dispatch</span>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="category-strip" role="tablist" aria-label="Product categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`category-pill ${category === cat ? "active" : ""}`}
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="section-header">
          <div>
            <span className="eyebrow">Gallery</span>
            <h2>{category === "All" ? "Featured Pieces" : category}</h2>
          </div>
          {!loading && !error && (
            <span className="section-count">
              {total} {total === 1 ? "piece" : "pieces"}
            </span>
          )}
        </div>

        {error && (
          <div className="error-box">
            <p className="error-title">Server Unreachable</p>
            <p className="error">{error}</p>
            <button type="button" onClick={() => fetchProducts(activeQuery, category, page)}>
              Retry Connection
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <ProductSkeleton key={n} />
            ))}
          </div>
        ) : (
          !error && (
            <>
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
                        <span className="price">{formatINR(p.price)}</span>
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

              {pages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => p - 1);
                      window.scrollTo({ top: 320, behavior: "smooth" });
                    }}
                  >
                    ← Prev
                  </button>
                  <span className="pagination-info">
                    Page <strong>{page}</strong> of {pages}
                  </span>
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={page >= pages}
                    onClick={() => {
                      setPage((p) => p + 1);
                      window.scrollTo({ top: 320, behavior: "smooth" });
                    }}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )
        )}
      </div>
    </>
  );
}
