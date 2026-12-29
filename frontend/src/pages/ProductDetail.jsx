import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/StarRating";
import { formatINR } from "../utils/currency";

// Lets a buyer pick a star rating by clicking. Purely presentational + onClick.
function StarPicker({ value, onChange }) {
  return (
    <div style={{ fontSize: "1.8rem", cursor: "pointer", userSelect: "none" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => onChange(n)}
          style={{ color: n <= value ? "#d99a2b" : "#ddd" }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Review form state
  const [eligibleOrderId, setEligibleOrderId] = useState(null); // paid order containing this product, if any
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = () => {
    api.get(`/reviews/product/${id}`).then((res) => setReviews(res.data)).catch(() => {});
  };

  useEffect(() => {
    setLoadError("");
    api.get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setLoadError("Could not load product. Please try again later."));
    loadReviews();
  }, [id]);

  // Verified-purchase check: does this buyer have a PAID order containing this product?
  useEffect(() => {
    if (!user) return;
    api.get("/orders/mine").then((res) => {
      const paidOrder = res.data.find(
        (o) => o.paymentStatus === "paid" && o.items.some((i) => String(i.product) === id)
      );
      if (paidOrder) setEligibleOrderId(paidOrder._id);
    }).catch(() => {});
  }, [user, id]);

  useEffect(() => {
    if (!user || !reviews.length) return;
    setAlreadyReviewed(reviews.some((r) => r.buyer?._id === user._id));
  }, [reviews, user]);

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    if (!rating) return setReviewError("Please select a star rating");
    setSubmitting(true);
    try {
      await api.post("/reviews", { productId: id, orderId: eligibleOrderId, rating, comment });
      setRating(0);
      setComment("");
      setAlreadyReviewed(true);
      loadReviews();
      api.get(`/products/${id}`).then((res) => setProduct(res.data)); // refresh average rating
    } catch (err) {
      setReviewError(err.response?.data?.message || "Could not submit review");
    }
    setSubmitting(false);
  };

  if (loadError) return <div className="container"><div className="error-box"><p className="error">{loadError}</p></div></div>;
  if (!product) return <div className="container"><p>Loading...</p></div>;

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="container">
      <div className="product-detail">
        <img src={product.imageUrl} alt={product.name} className="product-detail-img" />
        <div className="product-detail-info">
          <h2>{product.name}</h2>
          <p>
            <StarRating value={product.ratingAverage} /> ({product.ratingCount} reviews)
          </p>
          <p className="price" style={{ fontSize: "1.4rem" }}>{formatINR(product.price)}</p>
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

      {/* Verified-purchase review form */}
      <div style={{ marginTop: 24 }}>
        {!user && <p style={{ color: "#777" }}>Log in and purchase this product to leave a review.</p>}

        {user && alreadyReviewed && (
          <p style={{ color: "#5a8a4a" }}>✓ You've already reviewed this product. Thanks for your feedback!</p>
        )}

        {user && !alreadyReviewed && !eligibleOrderId && (
          <p style={{ color: "#777" }}>
            Only buyers who have purchased this product can leave a review.
          </p>
        )}

        {user && !alreadyReviewed && eligibleOrderId && (
          <form onSubmit={submitReview} style={{ maxWidth: 420, margin: 0 }}>
            <h4>Leave a Review</h4>
            {reviewError && <p className="error">{reviewError}</p>}
            <label style={{ fontSize: "0.9rem" }}>Your rating</label>
            <StarPicker value={rating} onChange={setRating} />
            <textarea
              placeholder="Share your experience with this product..."
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ marginTop: 10 }}
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
