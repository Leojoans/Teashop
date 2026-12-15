// D:\tea\frontend\src\components\BlogCard.jsx
import { Link } from "react-router-dom";
import { imgUrl } from "../utils/image";
import { formatDate } from "../utils/date";

export default function BlogCard({ blog }) {
  const link = `/blogs/${blog.slug}`;
  return (
    <div className="blog-card">
      <Link to={link}>
        {blog.coverImage ? (
          <img src={imgUrl(blog.coverImage)} alt={blog.title} />
        ) : (
          <div className="cat-placeholder">📝</div>
        )}
      </Link>
      <div className="prod-body">
        <small>{formatDate(blog.publishedAt || blog.createdAt)}</small>
        <h3><Link to={link}>{blog.title}</Link></h3>
        <p>{blog.excerpt}</p>
        <Link to={link}>Read more →</Link>
      </div>
    </div>
  );
}