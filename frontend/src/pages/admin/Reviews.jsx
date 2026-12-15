// D:\tea\frontend\src\pages\admin\Reviews.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import StarRating from "../../components/StarRating";
import { imgUrl } from "../../utils/image";
import { formatDate } from "../../utils/date";

const TABS = ["pending", "approved", "rejected", "all"];
const BADGE = { pending: "inactive", approved: "active", rejected: "rejected" };

export default function Reviews() {
  const [tab, setTab] = useState("pending");
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () =>
    api(`/reviews/admin/all${tab === "all" ? "" : `?status=${tab}`}`, { auth: "admin" })
      .then(setItems)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => { load(); }, [tab]);

  const setStatus = async (r, status) => {
    try {
      await api(`/reviews/admin/${r._id}/status`, { method: "PUT", body: { status }, auth: "admin" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const remove = async (r) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await api(`/reviews/admin/${r._id}`, { method: "DELETE", auth: "admin" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <h2>Customer Reviews</h2>
      {msg.text && <div className="alert">{msg.text}</div>}

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "tab on" : "tab"} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <table className="table">
        <thead><tr><th>Customer</th><th>Rating</th><th>Review</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan="5">No {tab === "all" ? "" : tab} reviews.</td></tr>}
          {items.map((r) => (
            <tr key={r._id}>
              <td>{r.user?.name || "Deleted user"}<br /><small>{r.user?.email}</small><br /><small>{formatDate(r.createdAt)}</small></td>
              <td><StarRating value={r.rating} /></td>
              <td>
                <span className="pre">{r.comment}</span>
                {r.image && <><br /><a href={imgUrl(r.image)} target="_blank" rel="noreferrer"><img className="thumb" src={imgUrl(r.image)} alt="" /></a></>}
              </td>
              <td><span className={`badge ${BADGE[r.status]}`}>{r.status}</span></td>
              <td>
                <div className="row wrap">
                  {r.status !== "approved" && <button className="btn btn-primary small" onClick={() => setStatus(r, "approved")}>Approve</button>}
                  {r.status !== "rejected" && <button className="btn btn-outline small" onClick={() => setStatus(r, "rejected")}>Reject</button>}
                  <button className="btn btn-danger small" onClick={() => remove(r)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}