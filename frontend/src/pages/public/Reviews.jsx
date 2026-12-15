// D:\tea\frontend\src\pages\public\Reviews.jsx
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ReviewCard from "../../components/ReviewCard";
import ReviewForm from "../../components/ReviewForm";

export default function Reviews() {
  const { customer } = useAuth();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const [data, setData] = useState({ reviews: [], pages: 0 });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    api(`/reviews?page=${page}&limit=9`)
      .then(setData)
      .catch(() => setData({ reviews: [], pages: 0 }))
      .finally(() => setLoading(false));
  }, [page]);

  const go = (p) => setParams(p > 1 ? { page: String(p) } : {});

  return (
    <div className="container section">
      <h2>Customer Reviews</h2>

      {customer ? (
        <div className="review-form-wrap">
          {notice && <div className="alert ok">{notice}</div>}
          <ReviewForm onDone={setNotice} />
          <p><Link to="/account/reviews">See my reviews</Link></p>
        </div>
      ) : (
        <p className="login-note">
          <Link to="/login" state={{ from: "/reviews" }}>Login</Link> or <Link to="/register">register</Link> to write a review.
        </p>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : data.reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <div className="review-grid">
          {data.reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
        </div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-outline small" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn btn-outline small" disabled={page >= data.pages} onClick={() => go(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}