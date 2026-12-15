// D:\tea\frontend\src\pages\account\Profile.jsx  (REPLACES the previous file - adds change password)
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import ChangePasswordForm from "../../components/ChangePasswordForm";

export default function Profile() {
  const { customer, updateCustomerUser } = useAuth();
  const [form, setForm] = useState({ name: customer.name || "", phone: customer.phone || "" });
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    try {
      const d = await api("/auth/profile", { method: "PUT", body: form, auth: "customer" });
      updateCustomerUser(d.user);
      setMsg({ type: "ok", text: "Profile updated" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <div className="auth-box">
      <h2>My account</h2>
      <p>Email: {customer.email}</p>
      <p><Link to="/account/reviews">My reviews</Link></p>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Full name" required value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Phone" value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <button className="btn btn-primary">Save changes</button>
      </form>
      <hr className="divider" />
      <ChangePasswordForm role="customer" />
      {/* My enquiries is added in Phase 6 */}
    </div>
  );
}