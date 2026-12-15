// D:\tea\frontend\src\pages\admin\Products.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";
import { formatPrice } from "../../utils/price";

const empty = {
  name: "", category: "", description: "", price: "", priceNote: "", weight: "",
  featured: false, available: true, status: "active",
};

export default function Products() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [oldImages, setOldImages] = useState([]); // images kept while editing
  const [files, setFiles] = useState([]);
  const [fileKey, setFileKey] = useState(0);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api("/products/admin/all", { auth: "admin" })
      .then(setItems)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => {
    load();
    api("/categories/admin/all", { auth: "admin" }).then(setCategories).catch(() => {});
  }, []);

  const reset = () => {
    setForm(empty); setOldImages([]); setFiles([]); setEditId(null); setFileKey((k) => k + 1);
  };

  const startEdit = (p) => {
    setForm({
      name: p.name, category: p.category?._id || "", description: p.description || "",
      price: p.price ?? "", priceNote: p.priceNote || "", weight: p.weight || "",
      featured: p.featured, available: p.available, status: p.status,
    });
    setOldImages(p.images || []);
    setFiles([]);
    setFileKey((k) => k + 1);
    setEditId(p._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (oldImages.length + files.length > 5) {
      return setMsg({ type: "error", text: "Maximum 5 images per product" });
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (editId) fd.append("keepImages", JSON.stringify(oldImages));
    files.forEach((f) => fd.append("images", f));

    setSaving(true);
    try {
      await api(editId ? `/products/${editId}` : "/products", {
        method: editId ? "PUT" : "POST", body: fd, auth: "admin",
      });
      setMsg({ type: "ok", text: editId ? "Product updated" : "Product added" });
      reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api(`/products/${p._id}`, { method: "DELETE", auth: "admin" });
      setMsg({ type: "ok", text: "Product deleted" });
      if (editId === p._id) reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const check = (k) => (e) => setForm({ ...form, [k]: e.target.checked });

  return (
    <>
      <h2>Products</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}
      {categories.length === 0 && <div className="alert">Add a category first (Categories menu).</div>}

      <form onSubmit={submit} className="form-grid crud-form">
        <h3>{editId ? "Edit Product" : "Add Product"}</h3>
        <label>Product name<input required value={form.name} onChange={set("name")} /></label>
        <label>Category
          <select required value={form.category} onChange={set("category")}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        <label>Description<textarea rows={4} value={form.description} onChange={set("description")} /></label>
        <label>Price in ₹ (optional, leave empty for "Price on request")
          <input type="number" min="0" value={form.price} onChange={set("price")} />
        </label>
        <label>Price note (example: per 250 g)<input value={form.priceNote} onChange={set("priceNote")} /></label>
        <label>Weight (example: 250 g)<input value={form.weight} onChange={set("weight")} /></label>
        <label className="check"><input type="checkbox" checked={form.featured} onChange={check("featured")} /> Show in Featured section on home page</label>
        <label className="check"><input type="checkbox" checked={form.available} onChange={check("available")} /> Available</label>
        <label>Status
          <select value={form.status} onChange={set("status")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive (hidden)</option>
          </select>
        </label>

        {oldImages.length > 0 && (
          <div>
            <small>Current images (click x to remove)</small>
            <div className="img-row">
              {oldImages.map((img) => (
                <div className="img-box" key={img}>
                  <img src={imgUrl(img)} alt="" />
                  <button type="button" onClick={() => setOldImages(oldImages.filter((i) => i !== img))}>x</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <label>Add images (max 5 total, jpg/png/webp, 3 MB each)
          <input key={fileKey} type="file" multiple accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFiles(Array.from(e.target.files))} />
        </label>

        <div className="row">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Add product"}</button>
          {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <table className="table">
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Flags</th><th>Actions</th></tr></thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan="6">No products yet.</td></tr>}
          {items.map((p) => (
            <tr key={p._id}>
              <td>{p.images[0] ? <img className="thumb" src={imgUrl(p.images[0])} alt="" /> : "-"}</td>
              <td>{p.name}</td>
              <td>{p.category?.name || "-"}</td>
              <td>{formatPrice(p)}</td>
              <td>
                <span className={`badge ${p.status}`}>{p.status}</span>{" "}
                {p.featured && <span className="badge active">featured</span>}{" "}
                {!p.available && <span className="badge inactive">unavailable</span>}
              </td>
              <td className="row">
                <button className="btn btn-outline small" onClick={() => startEdit(p)}>Edit</button>
                <button className="btn btn-danger small" onClick={() => remove(p)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}