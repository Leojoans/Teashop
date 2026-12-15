// D:\tea\frontend\src\components\ReviewsSection.jsx  (REPLACES the previous file)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import ReviewCard from "./ReviewCard";

export default function ReviewsSection() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/reviews?limit=3").then((d) => setItems(d.reviews)).catch(() => setItems([]));
  }, []);

  return (
    <div className="band-leaf">
      <section className="container section">
        <div className="section-head">
          <h2>What our customers say</h2>
          <Link to="/reviews">{items.length ? "Read all reviews" : "Write a review"}</Link>
        </div>
        {items.length === 0 ? (
          <p>No reviews yet. Be the first to share your experience.</p>
        ) : (
          <div className="review-grid">
            {items.map((r) => <ReviewCard key={r._id} review={r} />)}
          </div>
        )}
      </section>
    </div>
  );
}