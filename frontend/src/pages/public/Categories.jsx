// D:\tea\frontend\src\pages\public\Categories.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import CategoryCard from "../../components/CategoryCard";

export default function Categories() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api("/categories").then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div className="container section">
      <h2>Tea Categories</h2>
      {items === null ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No categories yet.</p>
      ) : (
        <div className="cat-grid">
          {items.map((c) => <CategoryCard key={c._id} category={c} />)}
        </div>
      )}
    </div>
  );
}