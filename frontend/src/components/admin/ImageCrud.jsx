// D:\tea\frontend\src\components\admin\ImageCrud.jsx
// Reusable admin list + add/edit form with one image (used by Banners and Categories)
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";

/*
 props:
  title       "Banners"
  base        "/banners"  (API path; list uses base + "/admin/all")
  nameKey     "title" | "name"  (shown in the table)
  fields      [[key, label, type]]  type: text | number | textarea | status
  empty       default form values
  imageRequired  true/false
*/
export default function ImageCrud({ title, base, nameKey, fields, empty, imageRequired }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api(`${base}/admin/all`, { auth: "admin" })
      .then(setItems)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => { load(); }, []);

  const reset = () => {
    setForm(empty);
    setFile(null);
    setFileKey((k) => k + 1);
    setEditId(null);
  };

  const startEdit = (item) => {
    const values = {};
    fields.forEach(([key]) => (values[key] = item[key] ?? ""));
    setForm(values);
    setEditId(item._id);
    setFile(null);
    setFileKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (!editId && imageRequired && !file) {
      return setMsg({ type: "error", text: "Please choose an image" });
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      await api(editId ? `${base}/${editId}` : base, {
        method: editId ? "PUT" : "POST",
        body: fd,
        auth: "admin",
      });
      setMsg({ type: "ok", text: editId ? "Updated successfully" : "Added successfully" });
      reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item[nameKey]}"?`)) return;
    setMsg({ type: "", text: "" });
    try {
      await api(`${base}/${item._id}`, { method: "DELETE", auth: "admin" });
      setMsg({ type: "ok", text: "Deleted" });
      if (editId === item._id) reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <h2>{title}</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}

      <form onSubmit={submit} className="form-grid crud-form">
        <h3>{editId ? `Edit ${title.slice(0, -1)}` : `Add ${title.slice(0, -1)}`}</h3>
        {fields.map(([key, label, type]) => (
          <label key={key}>
            {label}
            {type === "textarea" ? (
              <textarea rows={3} value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            ) : type === "status" ? (
              <select value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            ) : (
              <input type={type === "number" ? "number" : "text"} value={form[key] ?? ""}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            )}
          </label>
        ))}
        <label>
          Image (jpg, png, webp - max 3 MB){editId && " - leave empty to keep current"}
          <input key={fileKey} type="file" accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        <div className="row">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Add"}</button>
          {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <table className="table">
        <thead>
          <tr><th>Image</th><th>Name</th><th>Order</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan="5">Nothing added yet.</td></tr>}
          {items.map((item) => (
            <tr key={item._id}>
              <td>{item.image ? <img className="thumb" src={imgUrl(item.image)} alt="" /> : "-"}</td>
              <td>{item[nameKey]}</td>
              <td>{item.displayOrder}</td>
              <td><span className={`badge ${item.status}`}>{item.status}</span></td>
              <td className="row">
                <button className="btn btn-outline small" onClick={() => startEdit(item)}>Edit</button>
                <button className="btn btn-danger small" onClick={() => remove(item)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}