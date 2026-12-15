// D:\tea\frontend\src\pages\admin\Settings.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { useSettings } from "../../context/SettingsContext";

const FIELDS = [
  ["shopName", "Shop name"],
  ["tagline", "Tagline"],
  ["phone", "Phone"],
  ["whatsappNumber", "WhatsApp number (digits with country code, e.g. 919876543210)"],
  ["email", "Email"],
  ["address", "Address"],
  ["openingHours", "Opening hours"],
  ["mapEmbedUrl", "Google Map embed URL"],
  ["instagram", "Instagram link"],
  ["facebook", "Facebook link"],
  ["youtube", "YouTube link"],
];

export default function Settings() {
  const { reloadSettings } = useSettings();
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    api("/settings").then(setForm).catch((e) => setMsg({ type: "error", text: e.message }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    try {
      await api("/settings", { method: "PUT", body: form, auth: "admin" });
      await reloadSettings();
      setMsg({ type: "ok", text: "Settings saved" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <h2>Shop Settings</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}
      <form onSubmit={handleSubmit} className="form-grid">
        {FIELDS.map(([key, label]) => (
          <label key={key}>
            {label}
            <input value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <label>
          About text
          <textarea rows={4} value={form.aboutText || ""}
            onChange={(e) => setForm({ ...form, aboutText: e.target.value })} />
        </label>
        <button className="btn btn-primary">Save settings</button>
      </form>
    </>
  );
}