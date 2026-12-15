// D:\tea\frontend\src\pages\admin\Blogs.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";
import { formatDate } from "../../utils/date";

const empty = { title: "", author: "Tea Shop", excerpt: "", content: "", status: "draft" };

export default function Blogs() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api("/blogs/admin/all", { auth: "admin" })
      .then(setItems)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => { load(); }, []);

  const reset = () => {
    setForm(empty); setFile(null); setEditId(null); setFileKey((k) => k + 1);
  };

  const startEdit = async (b) => {
    try {
      const full = await api(`/blogs/admin/${b._id}`, { auth: "admin" }); // includes full content
      setForm({
        title: full.title, author: full.author || "", excerpt: full.excerpt || "",
        content: full.content, status: full.status,
      });
      setEditId(full._id);
      setFile(null);
      setFileKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      await api(editId ? `/blogs/${editId}` : "/blogs", {
        method: editId ? "PUT" : "POST", body: fd, auth: "admin",
      });
      setMsg({ type: "ok", text: editId ? "Blog updated" : "Blog added" });
      reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete "${b.title}"?`)) return;
    try {
      await api(`/blogs/${b._id}`, { method: "DELETE", auth: "admin" });
      setMsg({ type: "ok", text: "Blog deleted" });
      if (editId === b._id) reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h2>Blogs</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}

      <form onSubmit={submit} className="form-grid crud-form">
        <h3>{editId ? "Edit Blog" : "Add Blog"}</h3>
        <label>Title<input required value={form.title} onChange={set("title")} /></label>
        <label>Author<input value={form.author} onChange={set("author")} /></label>
        <label>Short summary (optional - auto-created from the content if empty)
          <textarea rows={2} value={form.excerpt} onChange={set("excerpt")} />
        </label>
        <label>Content (leave a blank line between paragraphs)
          <textarea required rows={10} value={form.content} onChange={set("content")} />
        </label>
        <label>Status
          <select value={form.status} onChange={set("status")}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label>Cover image (jpg, png, webp - max 3 MB){editId && " - leave empty to keep current"}
          <input key={fileKey} type="file" accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        <div className="row">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Add blog"}</button>
          {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <table className="table">
        <thead><tr><th>Cover</th><th>Title</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan="5">No blogs yet.</td></tr>}
          {items.map((b) => (
            <tr key={b._id}>
              <td>{b.coverImage ? <img className="thumb" src={imgUrl(b.coverImage)} alt="" /> : "-"}</td>
              <td>{b.title}</td>
              <td><span className={`badge ${b.status === "published" ? "active" : "inactive"}`}>{b.status}</span></td>
              <td>{formatDate(b.publishedAt || b.createdAt)}</td>
              <td className="row">
                <button className="btn btn-outline small" onClick={() => startEdit(b)}>Edit</button>
                <button className="btn btn-danger small" onClick={() => remove(b)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}