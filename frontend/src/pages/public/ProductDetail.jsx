// D:\tea\frontend\src\pages\public\ProductDetail.jsx  (REPLACES the previous file - adds page title)
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../services/api";
import { useSettings } from "../../context/SettingsContext";
import { openWhatsApp } from "../../utils/whatsapp";
import { imgUrl } from "../../utils/image";
import { formatPrice } from "../../utils/price";
import usePageTitle from "../../hooks/usePageTitle";

export default function ProductDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [product, setProduct] = useState(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");

  usePageTitle(product?.name, product?.description?.slice(0, 155));

  useEffect(() => {
    setProduct(null);
    setActive(0);
    setError("");
    api(`/products/${slug}`).then(setProduct).catch((e) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container section">
        <p>{error}</p>
        <Link to="/products">Back to products</Link>
      </div>
    );
  }
  if (!product) return <div className="container section">Loading...</div>;

  const enquire = () =>
    openWhatsApp(
      settings.whatsappNumber,
      `Hi, I would like to enquire about ${product.name}.\n${window.location.href}`
    );

  return (
    <div className="container section">
      <Link to="/products">← All products</Link>
      <div className="detail">
        <div>
          {product.images.length ? (
            <>
              <img className="detail-main" src={imgUrl(product.images[active])} alt={product.name} />
              <div className="detail-thumbs">
                {product.images.map((img, i) => (
                  <img key={img} src={imgUrl(img)} alt="" className={i === active ? "on" : ""} onClick={() => setActive(i)} />
                ))}
              </div>
            </>
          ) : (
            <div className="cat-placeholder detail-main">🍵</div>
          )}
        </div>
        <div>
          {product.category && (
            <Link to={`/categories/${product.category.slug}`}><small>{product.category.name}</small></Link>
          )}
          <h2>{product.name}</h2>
          <p className="price big">{formatPrice(product)}</p>
          {product.weight && <p>Weight: {product.weight}</p>}
          {!product.available && <p className="out">Currently unavailable</p>}
          <p className="pre">{product.description}</p>
          <button className="btn btn-wa" onClick={enquire}>Enquire on WhatsApp</button>
        </div>
      </div>
    </div>
  );
}