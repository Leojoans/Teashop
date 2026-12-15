// D:\tea\frontend\src\pages\admin\Gallery.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api("/gallery/admin/all", { auth: "admin" })
      .then(setPhotos)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => { load(); }, []);

  const upload = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (files.length === 0) return setMsg({ type: "error", text: "Please choose at least one image" });
    if (files.length > 10) return setMsg({ type: "error", text: "Maximum 10 images at a time" });

    const fd = new FormData();
    fd.append("title", title);
    files.forEach((f) => fd.append("images", f));

    setSaving(true);
    try {
      await api("/gallery", { method: "POST", body: fd, auth: "admin" });
      setMsg({ type: "ok", text: `${files.length} photo(s) uploaded` });
      setFiles([]); setTitle(""); setFileKey((k) => k + 1);
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (p) => {
    try {
      await api(`/gallery/${p._id}`, {
        method: "PUT", auth: "admin",
        body: { status: p.status === "active" ? "inactive" : "active" },
      });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const remove = async (p) => {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await api(`/gallery/${p._id}`, { method: "DELETE", auth: "admin" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <h2>Shop Photos</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}

      <form onSubmit={upload} className="form-grid crud-form">
        <h3>Upload photos</h3>
        <label>Caption (optional, applied to all selected photos)
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>Images (up to 10 at a time, jpg/png/webp, 3 MB each)
          <input key={fileKey} type="file" multiple accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFiles(Array.from(e.target.files))} />
        </label>
        <div className="row">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Uploading..." : "Upload"}</button>
        </div>
      </form>

      {photos.length === 0 ? (
        <p>No photos yet.</p>
      ) : (
        <div className="admin-photos">
          {photos.map((p) => (
            <div className="admin-photo" key={p._id}>
              <img src={imgUrl(p.image)} alt="" className={p.status === "inactive" ? "dim" : ""} />
              <small>{p.title || "No caption"}</small>
              <div className="row">
                <button className="btn btn-outline small" onClick={() => toggle(p)}>
                  {p.status === "active" ? "Hide" : "Show"}
                </button>
                <button className="btn btn-danger small" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}