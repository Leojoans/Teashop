// D:\tea\frontend\src\pages\public\Gallery.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { imgUrl } from "../../utils/image";

export default function Gallery() {
  const [photos, setPhotos] = useState(null);
  const [open, setOpen] = useState(null); // index of the photo in the lightbox

  useEffect(() => {
    api("/gallery").then(setPhotos).catch(() => setPhotos([]));
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos]);

  return (
    <div className="container section">
      <h2>Shop Photos</h2>
      {photos === null ? (
        <p>Loading...</p>
      ) : photos.length === 0 ? (
        <p>No photos yet.</p>
      ) : (
        <div className="photo-grid">
          {photos.map((p, i) => (
            <img key={p._id} src={imgUrl(p.image)} alt={p.title || "Shop photo"} onClick={() => setOpen(i)} />
          ))}
        </div>
      )}

      {open !== null && photos[open] && (
        <div className="lightbox" onClick={() => setOpen(null)}>
          <button className="lb-btn lb-close" onClick={() => setOpen(null)}>×</button>
          {photos.length > 1 && (
            <>
              <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + photos.length) % photos.length); }}>‹</button>
              <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }}>›</button>
            </>
          )}
          <img src={imgUrl(photos[open].image)} alt="" onClick={(e) => e.stopPropagation()} />
          {photos[open].title && <p className="lb-title">{photos[open].title}</p>}
        </div>
      )}
    </div>
  );
}