import { useEffect, useState } from "react";
import api from "../api/axios";
import { formatINR } from "../utils/currency";

const emptyForm = { name: "", description: "", price: "", category: "", stock: 1, image: null };

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  // Store profile editing
  const [store, setStore] = useState(null);
  const [storeForm, setStoreForm] = useState({ name: "", description: "" });
  const [storeSaved, setStoreSaved] = useState(false);
  const [storeError, setStoreError] = useState("");

  const loadStore = async () => {
    try {
      const { data } = await api.get("/vendor/me/store");
      setStore(data);
      setStoreForm({ name: data.name, description: data.description || "" });
    } catch {
      setStoreError("Could not load store details.");
    }
  };

  const handleStoreSubmit = async (e) => {
    e.preventDefault();
    setStoreError("");
    setStoreSaved(false);
    try {
      const { data } = await api.put("/vendor/me/store", storeForm);
      setStore(data);
      setStoreSaved(true);
      setTimeout(() => setStoreSaved(false), 2000);
    } catch (err) {
      setStoreError(err.response?.data?.message || "Could not update store");
    }
  };

  const loadProducts = async () => {
    try {
      const { data } = await api.get("/products/vendor/mine");
      setProducts(data);
    } catch {
      setError("Could not load your products.");
    }
  };

  const loadAnalytics = async () => {
    try {
      const { data } = await api.get("/vendor/me/analytics");
      setAnalytics(data);
    } catch {
      setAnalytics(null);
    }
  };

  useEffect(() => {
    loadStore();
    loadProducts();
    loadAnalytics();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? files[0] : value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== "") fd.append(k, v);
    });

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } });
      }
      resetForm();
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock, image: null });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <span className="eyebrow">Artisan Atelier</span>
          <h2>Seller Dashboard</h2>
        </div>
      </div>

      <div className="summary-box" style={{ maxWidth: 500 }}>
        <h3>Store Profile</h3>
        <form onSubmit={handleStoreSubmit} style={{ maxWidth: "none", margin: 0, padding: 0, background: "none" }}>
          {storeError && <p className="error">{storeError}</p>}
          <input
            placeholder="Store Name"
            value={storeForm.name}
            onChange={(e) => setStoreForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <textarea
            placeholder="Store Description"
            rows={3}
            value={storeForm.description}
            onChange={(e) => setStoreForm((f) => ({ ...f, description: e.target.value }))}
          />
          <button type="submit">{storeSaved ? "Saved ✓" : "Save Store Details"}</button>
        </form>
      </div>

      {analytics && (
        <div className="summary-box" style={{ maxWidth: 500 }}>
          <h3>Sales Overview</h3>
          <p>Total Sales: <strong>{formatINR(analytics.totalSales)}</strong></p>
          <p>Total Earnings (after commission): <strong>{formatINR(analytics.totalEarnings)}</strong></p>
          <p>Orders: <strong>{analytics.orderCount}</strong></p>
          {analytics.salesHistory.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Month</th><th>Sales</th><th>Payout</th></tr></thead>
                <tbody>
                  {analytics.salesHistory.map((m) => (
                    <tr key={m.month}><td>{m.month}</td><td>{formatINR(m.sales)}</td><td>{formatINR(m.payout)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <h3 style={{ marginTop: 30 }}>{editingId ? "Edit Product" : "Add New Product"}</h3>
      <form onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}
        <input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" rows={3} value={form.description} onChange={handleChange} required />
        <input name="price" type="number" step="0.01" placeholder="Price (₹)" value={form.price} onChange={handleChange} required />
        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} />
        <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} required />
        <input name="image" type="file" accept="image/*" onChange={handleChange} {...(!editingId && { required: true })} />
        <div style={{ display: "flex", gap: 10 }}>
          <button type="submit">{editingId ? "Update Product" : "Add Product"}</button>
          {editingId && <button type="button" className="btn-outline" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      <h3 style={{ marginTop: 30 }}>My Products</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><img src={p.imageUrl} alt={p.name} style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 4 }} /></td>
                <td>{p.name}</td>
                <td>{formatINR(p.price)}</td>
                <td>{p.stock}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn-outline" onClick={() => handleEdit(p)} style={{ marginRight: 8 }}>Edit</button>
                  <button className="btn-outline" onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
