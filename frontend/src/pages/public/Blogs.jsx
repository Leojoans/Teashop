// D:\tea\frontend\src\pages\public\Blogs.jsx
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../services/api";
import BlogCard from "../../components/BlogCard";

export default function Blogs() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const [data, setData] = useState({ blogs: [], pages: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api(`/blogs?page=${page}&limit=9`)
      .then(setData)
      .catch(() => setData({ blogs: [], pages: 0 }))
      .finally(() => setLoading(false));
  }, [page]);

  const go = (p) => setParams(p > 1 ? { page: String(p) } : {});

  return (
    <div className="container section">
      <h2>Blog</h2>
      {loading ? (
        <p>Loading...</p>
      ) : data.blogs.length === 0 ? (
        <p>No blog posts yet.</p>
      ) : (
        <div className="blog-grid">
          {data.blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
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