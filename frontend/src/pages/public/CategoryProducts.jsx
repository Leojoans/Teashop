// D:\tea\frontend\src\pages\public\CategoryProducts.jsx  (REPLACES Phase 2 placeholder)
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../services/api";
import ProductCard from "../../components/ProductCard";

export default function CategoryProducts() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setCategory(null);
    setProducts(null);
    api(`/categories/${slug}`).then(setCategory).catch((e) => setError(e.message));
    api(`/products?category=${slug}&limit=50`).then((d) => setProducts(d.products)).catch(() => setProducts([]));
  }, [slug]);

  if (error) {
    return (
      <div className="container section">
        <p>{error}</p>
        <Link to="/categories">Back to categories</Link>
      </div>
    );
  }
  if (!category) return <div className="container section">Loading...</div>;

  return (
    <div className="container section">
      <Link to="/categories">← All categories</Link>
      <h2>{category.name}</h2>
      {category.description && <p>{category.description}</p>}
      {products === null ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products in this category yet.</p>
      ) : (
        <div className="prod-grid">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}