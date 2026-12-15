// D:\tea\frontend\src\components\LatestBlogs.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import BlogCard from "./BlogCard";

export default function LatestBlogs() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/blogs?limit=3").then((d) => setItems(d.blogs)).catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="container section">
      <div className="section-head">
        <h2>From Our Blog</h2>
        <Link to="/blogs">View all</Link>
      </div>
      <div className="blog-grid">
        {items.map((b) => <BlogCard key={b._id} blog={b} />)}
      </div>
    </section>
  );
}