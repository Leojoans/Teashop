// D:\tea\frontend\src\components\CategoryCard.jsx
import { Link } from "react-router-dom";
import { imgUrl } from "../utils/image";

export default function CategoryCard({ category }) {
  return (
    <Link to={`/categories/${category.slug}`} className="cat-card">
      {category.image ? (
        <img src={imgUrl(category.image)} alt={category.name} />
      ) : (
        <div className="cat-placeholder">🍵</div>
      )}
      <h3>{category.name}</h3>
    </Link>
  );
}