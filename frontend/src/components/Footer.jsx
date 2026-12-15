// D:\tea\frontend\src\components\Footer.jsx  (REPLACES the previous file)
import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

export default function Footer() {
  const { settings: s } = useSettings();
  const social = [
    ["Instagram", s.instagram],
    ["Facebook", s.facebook],
    ["YouTube", s.youtube],
  ].filter(([, url]) => url);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>{s.shopName || "Tea Shop"}</h3>
          <p>{s.tagline}</p>
          {s.address && <p>{s.address}</p>}
        </div>

        <div>
          <h4>Explore</h4>
          <div className="footer-links">
            <Link to="/categories">Categories</Link>
            <Link to="/products">Products</Link>
            <Link to="/blogs">Blogs</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/reviews">Reviews</Link>
          </div>
        </div>

        <div>
          <h4>Visit and call</h4>
          {s.phone && <p>Phone: {s.phone}</p>}
          {s.email && <p>Email: {s.email}</p>}
          {s.openingHours && <p>Open: {s.openingHours}</p>}
        </div>

        <div>
          <h4>Follow</h4>
          {social.length === 0 ? (
            <p>Social links appear here once added in Shop Settings.</p>
          ) : (
            <div className="footer-links">
              {social.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} {s.shopName || "Tea Shop"}. All rights reserved.</div>
    </footer>
  );
}