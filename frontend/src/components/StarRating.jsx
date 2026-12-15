// D:\tea\frontend\src\components\StarRating.jsx
// Display only:  <StarRating value={4} />
export default function StarRating({ value = 0 }) {
  return (
    <span className="stars" title={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? "star on" : "star"}>★</span>
      ))}
    </span>
  );
}

// Clickable stars for forms:  <StarInput value={rating} onChange={setRating} />
export function StarInput({ value, onChange }) {
  return (
    <span className="stars input">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} className={n <= value ? "star on" : "star"}
          onClick={() => onChange(n)} aria-label={`${n} star`}>★</button>
      ))}
    </span>
  );
}