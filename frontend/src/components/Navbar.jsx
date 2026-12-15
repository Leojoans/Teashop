// D:\tea\frontend\src\components\Navbar.jsx  (REPLACES the previous file)
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";

export default function Navbar() {
  const { customer, logoutCustomer } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);
  const handleLogout = () => {
    logoutCustomer();
    navigate("/");
  };
  const name = settings.shopName || "Tea Shop";

  return (
    <header className={scrolled ? "navbar scrolled" : "navbar"}>
      <div className="nav-pill">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark">{name.charAt(0).toUpperCase()}</span>
          <span>{name}</span>
        </Link>

        <button className="nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>

        <div className={open ? "nav-menu open" : "nav-menu"}>
          <nav className="nav-links" onClick={close}>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/categories">Categories</NavLink>
            <NavLink to="/products">Products</NavLink>
            <NavLink to="/blogs">Blogs</NavLink>
            <NavLink to="/gallery">Gallery</NavLink>
            <NavLink to="/reviews">Reviews</NavLink>
            {/* Contact is added in Phase 6 */}
          </nav>

          <div className="nav-actions" onClick={close}>
            {customer ? (
              <>
                <Link to="/account" className="btn btn-outline small">My Account</Link>
                <button className="btn btn-primary small" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline small">Login</Link>
                <Link to="/register" className="btn btn-primary small">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}