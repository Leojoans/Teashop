// D:\tea\frontend\src\components\FeaturedProducts.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/products?featured=true&limit=8")
      .then((d) => setItems(d.products))
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="container section">
      <div className="section-head">
        <h2>Featured Teas</h2>
        <Link to="/products">View all products</Link>
      </div>
      <div className="prod-grid">
        {items.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
}