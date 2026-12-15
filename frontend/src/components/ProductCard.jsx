// D:\tea\frontend\src\components\ProductCard.jsx
import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { openWhatsApp } from "../utils/whatsapp";
import { imgUrl } from "../utils/image";
import { formatPrice } from "../utils/price";

export default function ProductCard({ product }) {
  const { settings } = useSettings();
  const link = `/products/${product.slug}`;

  const enquire = () =>
    openWhatsApp(
      settings.whatsappNumber,
      `Hi, I would like to enquire about ${product.name}.\n${window.location.origin}${link}`
    );

  return (
    <div className="prod-card">
      <Link to={link}>
        {product.images?.[0] ? (
          <img src={imgUrl(product.images[0])} alt={product.name} />
        ) : (
          <div className="cat-placeholder">🍵</div>
        )}
      </Link>
      <div className="prod-body">
        {product.category?.name && <small>{product.category.name}</small>}
        <h3><Link to={link}>{product.name}</Link></h3>
        <p className="price">{formatPrice(product)}</p>
        {!product.available && <p className="out">Currently unavailable</p>}
        <div className="row">
          <Link to={link} className="btn btn-outline small">View</Link>
          <button className="btn btn-wa small" onClick={enquire}>Enquire on WhatsApp</button>
        </div>
      </div>
    </div>
  );
}