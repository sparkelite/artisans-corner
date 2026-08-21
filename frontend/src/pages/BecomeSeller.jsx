import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function BecomeSeller() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const { setUser, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/vendor/become-seller", { name, description });
      // update local user with the new vendor role so the navbar / routes update immediately
      setUser({ ...user, roles: data.roles, store: data.store._id });
      navigate("/dashboard/seller");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Become a Seller</h2>
      <p>Set up your store profile to start listing handcrafted products.</p>
      {error && <p className="error">{error}</p>}
      <input placeholder="Store Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <textarea placeholder="Store Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
      <button type="submit">Create Store</button>
    </form>
  );
}
