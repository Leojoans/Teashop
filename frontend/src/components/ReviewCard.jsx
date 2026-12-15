// D:\tea\frontend\src\components\ReviewCard.jsx
import StarRating from "./StarRating";
import { imgUrl } from "../utils/image";
import { formatDate } from "../utils/date";

export default function ReviewCard({ review }) {
  return (
    <div className="review-card">
      <StarRating value={review.rating} />
      <p className="pre">{review.comment}</p>
      {review.image && <img src={imgUrl(review.image)} alt="Review" />}
      <small>{review.user?.name || "Customer"} · {formatDate(review.createdAt)}</small>
    </div>
  );
}