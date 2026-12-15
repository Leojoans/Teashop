// D:\tea\frontend\src\components\GalleryPreview.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { imgUrl } from "../utils/image";

export default function GalleryPreview() {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    api("/gallery?limit=6").then(setPhotos).catch(() => setPhotos([]));
  }, []);

  if (photos.length === 0) return null;

  return (
    <section className="container section">
      <div className="section-head">
        <h2>Our Shop</h2>
        <Link to="/gallery">View all photos</Link>
      </div>
      <div className="photo-grid">
        {photos.map((p) => (
          <Link to="/gallery" key={p._id}>
            <img src={imgUrl(p.image)} alt={p.title || "Shop photo"} />
          </Link>
        ))}
      </div>
    </section>
  );
}