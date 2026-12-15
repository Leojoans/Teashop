// D:\tea\frontend\src\components\BannerSlider.jsx  (REPLACES the previous file)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { imgUrl } from "../utils/image";

const DELAY = 5000; // keep equal to the "fill" animation time in theme.css

// fallback = what to show when there are no active banners
export default function BannerSlider({ fallback = null }) {
  const [banners, setBanners] = useState(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    api("/banners").then(setBanners).catch(() => setBanners([]));
  }, []);

  useEffect(() => {
    if (!banners || banners.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % banners.length), DELAY);
    return () => clearTimeout(timer); // restarts after every change, also after a manual click
  }, [banners, index]);

  if (banners === null) return null;
  if (banners.length === 0) return fallback;

  const go = (n) => setIndex((index + n + banners.length) % banners.length);

  return (
    <section className="slider" aria-roledescription="carousel">
      {banners.map((b, i) => {
        const external = /^https?:\/\//.test(b.buttonLink || "");
        // The artwork stays clean: a caption card shows only if a subtitle or button was added
        const hasCaption = b.subtitle || (b.buttonText && b.buttonLink);
        return (
          <div key={b._id} className={i === index ? "slide on" : "slide"} aria-hidden={i !== index}>
            <img className="slide-img" src={imgUrl(b.image)} alt={b.title} />
            {hasCaption && (
              <div className="slide-caption">
                <h2>{b.title}</h2>
                {b.subtitle && <p>{b.subtitle}</p>}
                {b.buttonText && b.buttonLink &&
                  (external ? (
                    <a className="btn btn-brass small" href={b.buttonLink} target="_blank" rel="noreferrer">{b.buttonText}</a>
                  ) : (
                    <Link className="btn btn-brass small" to={b.buttonLink}>{b.buttonText}</Link>
                  ))}
              </div>
            )}
          </div>
        );
      })}

      {banners.length > 1 && (
        <>
          <button className="slider-arrow left" onClick={() => go(-1)} aria-label="Previous banner">‹</button>
          <button className="slider-arrow right" onClick={() => go(1)} aria-label="Next banner">›</button>
          <div className="slider-segs">
            {banners.map((b, i) => (
              <button key={b._id} className={i === index ? "seg on" : "seg"} onClick={() => setIndex(i)} aria-label={`Banner ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}