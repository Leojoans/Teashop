// D:\tea\frontend\src\pages\public\BlogDetail.jsx  (REPLACES the previous file - adds page title)
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";
import { formatDate } from "../../utils/date";
import usePageTitle from "../../hooks/usePageTitle";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  usePageTitle(blog?.title, blog?.excerpt);

  useEffect(() => {
    setBlog(null);
    setError("");
    api(`/blogs/${slug}`).then(setBlog).catch((e) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container section">
        <p>{error}</p>
        <Link to="/blogs">Back to blog</Link>
      </div>
    );
  }
  if (!blog) return <div className="container section">Loading...</div>;

  return (
    <div className="container section article">
      <Link to="/blogs">← All posts</Link>
      <h1>{blog.title}</h1>
      <p className="meta">{formatDate(blog.publishedAt || blog.createdAt)} · {blog.author}</p>
      {blog.coverImage && <img className="article-cover" src={imgUrl(blog.coverImage)} alt={blog.title} />}
      {/* content is plain text: blank line = new paragraph */}
      <div className="pre">{blog.content}</div>
    </div>
  );
}