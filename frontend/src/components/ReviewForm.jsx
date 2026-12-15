// D:\tea\frontend\src\components\ReviewForm.jsx
// New review:   <ReviewForm onDone={(text) => ...} />
// Edit review:  <ReviewForm review={r} onDone={...} onCancel={...} />
import { useState } from "react";
import { api } from "../services/api";
import { StarInput } from "./StarRating";

export default function ReviewForm({ review, onDone, onCancel }) {
  const [rating, setRating] = useState(review?.rating || 0);
  const [comment, setComment] = useState(review?.comment || "");
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!rating) return setError("Please choose a star rating");

    const fd = new FormData();
    fd.append("rating", rating);
    fd.append("comment", comment);
    if (file) fd.append("image", file);
    if (review && removeImage) fd.append("removeImage", "true");

    setSaving(true);
    try {
      await api(review ? `/reviews/${review._id}` : "/reviews", {
        method: review ? "PUT" : "POST", body: fd, auth: "customer",
      });
      if (!review) { setRating(0); setComment(""); setFile(null); setFileKey((k) => k + 1); }
      onDone(
        review
          ? "Review updated. It will be shown again after admin approval."
          : "Thank you! Your review will appear after admin approval."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="form-grid crud-form">
      <h3>{review ? "Edit your review" : "Write a review"}</h3>
      {error && <div className="alert">{error}</div>}
      <label>Your rating <StarInput value={rating} onChange={setRating} /></label>
      <label>Your review ({comment.length}/500)
        <textarea required rows={4} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      {review?.image && !removeImage && (
        <label className="check">
          <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
          Remove my current photo
        </label>
      )}
      <label>Photo (optional, jpg/png/webp, max 3 MB)
        <input key={fileKey} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      <div className="row">
        <button className="btn btn-primary" disabled={saving}>{saving ? "Sending..." : review ? "Update" : "Submit review"}</button>
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}