// D:\tea\frontend\src\components\ChangePasswordForm.jsx
// <ChangePasswordForm role="customer" />   or   <ChangePasswordForm role="admin" />
import { useState } from "react";
import { api } from "../services/api";

export default function ChangePasswordForm({ role }) {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (form.newPassword.length < 8) {
      return setMsg({ type: "error", text: "New password must be at least 8 characters" });
    }
    if (form.newPassword !== form.confirm) {
      return setMsg({ type: "error", text: "The two new passwords do not match" });
    }
    setSaving(true);
    try {
      await api("/auth/change-password", {
        method: "PUT",
        auth: role,
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
      setMsg({ type: "ok", text: "Password changed successfully" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="form-grid">
      <h3>Change password</h3>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}
      <input type="password" placeholder="Current password" required autoComplete="current-password"
        value={form.currentPassword} onChange={set("currentPassword")} />
      <input type="password" placeholder="New password (min 8 characters)" required autoComplete="new-password"
        value={form.newPassword} onChange={set("newPassword")} />
      <input type="password" placeholder="Repeat new password" required autoComplete="new-password"
        value={form.confirm} onChange={set("confirm")} />
      <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Change password"}</button>
    </form>
  );
}