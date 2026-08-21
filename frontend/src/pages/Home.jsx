import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProducts = async (q = "") => {
    setLoading(true);
    const { data } = await api.get("/products", { params: q ? { search: q } : {} });
    setProducts(data.products);
    setLoading(false);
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
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, margin: "20px 0", maxWidth: "none" }}>
        <input
          placeholder="Search handmade products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ margin: 0 }}
        />
        <button type="submit">Search</button>
      </form>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <Link key={p._id} to={`/product/${p._id}`} className="card">
              <img src={p.imageUrl} alt={p.name} />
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
