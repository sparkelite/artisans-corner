import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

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
      setError("Could not reach the server. It may be waking up — please try again.");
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
    <div className="container">
      <form onSubmit={handleSearch} className="search-bar">
        <input
          placeholder="Search handmade products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {error && (
        <div className="error-box">
          <p className="error" style={{ marginTop: 0 }}>{error}</p>
          <button type="button" onClick={() => fetchProducts(search)}>Retry</button>
        </div>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : !error && (
        <div className="grid">
          {products.map((p) => (
            <Link key={p._id} to={`/product/${p._id}`} className="card">
              <img src={p.imageUrl} alt={p.name} loading="lazy" />
              <div className="card-body">
                <strong>{p.name}</strong>
                <p className="price">${p.price.toFixed(2)}</p>
                <small>{p.store?.name}</small>
              </div>
            </Link>
          ))}
          {!products.length && <p>No products found.</p>}
        </div>
      )}
    </div>
  );
}
