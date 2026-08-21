import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import StarRating from "../components/StarRating";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
    api.get(`/reviews/product/${id}`).then((res) => setReviews(res.data));
  }, [id]);

  if (!product) return <div className="container">Loading...</div>;

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="container">
      <div style={{ display: "flex", gap: 30, marginTop: 20, flexWrap: "wrap" }}>
        <img src={product.imageUrl} alt={product.name} style={{ width: 350, height: 350, objectFit: "cover", borderRadius: 10 }} />
        <div style={{ flex: 1, minWidth: 280 }}>
          <h2>{product.name}</h2>
          <p>
            <StarRating value={product.ratingAverage} /> ({product.ratingCount} reviews)
          </p>
          <p className="price" style={{ fontSize: "1.4rem" }}>${product.price.toFixed(2)}</p>
          <p>{product.description}</p>
          <p>Sold by: <strong>{product.store?.name}</strong></p>
          <p>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>

          <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "16px 0" }}>
            <input
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              style={{ width: 70, margin: 0 }}
            />
            <button onClick={handleAdd} disabled={product.stock === 0}>
              {added ? "Added ✓" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>

      <h3 style={{ marginTop: 40 }}>Reviews</h3>
      {reviews.length === 0 && <p>No reviews yet.</p>}
      {reviews.map((r) => (
        <div key={r._id} style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
          <strong>{r.buyer?.name}</strong> <StarRating value={r.rating} />
          <p>{r.comment}</p>
        </div>
      ))}
    </div>
  );
}
