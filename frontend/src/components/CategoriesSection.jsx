// D:\tea\frontend\src\components\CategoriesSection.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import CategoryCard from "./CategoryCard";

export default function CategoriesSection({ limit = 6 }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/categories").then(setItems).catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="container section">
      <div className="section-head">
        <h2>Our Tea Categories</h2>
        <Link to="/categories">View all</Link>
      </div>
      <div className="cat-grid">
        {items.slice(0, limit).map((c) => <CategoryCard key={c._id} category={c} />)}
      </div>
    </section>
  );
}