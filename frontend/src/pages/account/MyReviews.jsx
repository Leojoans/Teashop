// D:\tea\frontend\src\pages\account\MyReviews.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import StarRating from "../../components/StarRating";
import ReviewForm from "../../components/ReviewForm";
import { imgUrl } from "../../utils/image";
import { formatDate } from "../../utils/date";

const BADGE = { pending: "inactive", approved: "active", rejected: "rejected" };

export default function MyReviews() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () =>
    api("/reviews/mine", { auth: "customer" })
      .then(setItems)
      .catch((e) => { setItems([]); setMsg({ type: "error", text: e.message }); });

  useEffect(() => { load(); }, []);

  const remove = async (r) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await api(`/reviews/${r._id}`, { method: "DELETE", auth: "customer" });
      setMsg({ type: "ok", text: "Review deleted" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <div className="container section">
      <h2>My Reviews</h2>
      <p><Link to="/account">← My account</Link> · <Link to="/reviews">Write a new review</Link></p>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}

      {items === null ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>You have not written any reviews yet.</p>
      ) : (
        items.map((r) =>
          editing === r._id ? (
            <ReviewForm key={r._id} review={r}
              onCancel={() => setEditing(null)}
              onDone={(text) => { setEditing(null); setMsg({ type: "ok", text }); load(); }} />
          ) : (
            <div className="review-card mine" key={r._id}>
              <div className="row">
                <StarRating value={r.rating} />
                <span className={`badge ${BADGE[r.status]}`}>{r.status}</span>
              </div>
              <p className="pre">{r.comment}</p>
              {r.image && <img src={imgUrl(r.image)} alt="Review" />}
              <small>{formatDate(r.createdAt)}</small>
              <div className="row">
                <button className="btn btn-outline small" onClick={() => setEditing(r._id)}>Edit</button>
                <button className="btn btn-danger small" onClick={() => remove(r)}>Delete</button>
              </div>
            </div>
          )
        )
      )}
    </div>
  );
}