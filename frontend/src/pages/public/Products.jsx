// D:\tea\frontend\src\pages\public\Products.jsx
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../services/api";
import ProductCard from "../../components/ProductCard";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const category = params.get("category") || "";
  const search = params.get("search") || "";

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/categories").then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({ page, limit: 12 });
    if (category) q.set("category", category);
    if (search) q.set("search", search);
    api(`/products?${q}`)
      .then(setData)
      .catch(() => setData({ products: [], pages: 0, total: 0 }))
      .finally(() => setLoading(false));
  }, [page, category, search]);

  const setFilter = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  return (
    <div className="container section">
      <h2>Our Products</h2>

      <div className="filters">
        <form onSubmit={(e) => { e.preventDefault(); setFilter({ search: searchInput.trim(), page: "" }); }}>
          <input placeholder="Search teas..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          <button className="btn btn-primary">Search</button>
        </form>
        <select value={category} onChange={(e) => setFilter({ category: e.target.value, page: "" })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : data.products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div className="prod-grid">
          {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-outline small" disabled={page <= 1} onClick={() => setFilter({ page: String(page - 1) })}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn btn-outline small" disabled={page >= data.pages} onClick={() => setFilter({ page: String(page + 1) })}>Next</button>
        </div>
      )}
    </div>
  );
}