// D:\tea\frontend\src\pages\public\Home.jsx  (REPLACES the previous file)
import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { useAuth } from "../../context/AuthContext";
import { openWhatsApp } from "../../utils/whatsapp";
import BannerSlider from "../../components/BannerSlider";
import CategoriesSection from "../../components/CategoriesSection";
import FeaturedProducts from "../../components/FeaturedProducts";
import LatestBlogs from "../../components/LatestBlogs";
import GalleryPreview from "../../components/GalleryPreview";
import ReviewsSection from "../../components/ReviewsSection";

function SteamCup() {
  return (
    <svg className="steam-cup" viewBox="0 0 240 240" aria-hidden="true">
      <path className="steam s1" d="M98 92 C88 72 110 64 100 40" />
      <path className="steam s2" d="M122 94 C112 70 136 60 124 32" />
      <path className="steam s3" d="M146 92 C136 74 156 64 148 44" />
      <ellipse cx="120" cy="208" rx="86" ry="12" fill="#c98f1c" />
      <path d="M52 112 H188 V142 C188 180 158 204 120 204 C82 204 52 180 52 142 Z" fill="#f2f6ee" />
      <path d="M188 126 H202 A20 20 0 0 1 202 166 H186" fill="none" stroke="#f2f6ee" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="120" cy="112" rx="68" ry="10" fill="#e3a72f" />
    </svg>
  );
}

export default function Home() {
  const { settings } = useSettings();
  const { customer } = useAuth();
  const wa = () => openWhatsApp(settings.whatsappNumber, "Hi, I would like to know more about your teas.");

  // shown only while there are no active banners
  const hero = (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>{settings.shopName || "Tea Shop"}</h1>
          <p>{settings.tagline || "Fresh tea, brewed with love"}</p>
          <div className="row">
            <Link to="/products" className="btn btn-brass">Browse products</Link>
            <button className="btn btn-ghost" onClick={wa}>Chat on WhatsApp</button>
          </div>
        </div>
        <SteamCup />
      </div>
    </section>
  );

  return (
    <>
      <BannerSlider fallback={hero} />
      <CategoriesSection />
      <FeaturedProducts />

      {settings.aboutText && (
        <div className="band-white">
          <section className="container section">
            <h2>About us</h2>
            <p className="pre" style={{ maxWidth: 720, fontSize: "1.1rem" }}>{settings.aboutText}</p>
          </section>
        </div>
      )}

      <LatestBlogs />
      <GalleryPreview />
      <ReviewsSection />

      {/* Phase 6: enquiry form + contact section goes here */}
      <section className="container section center">
        <h2>{customer ? "Need something specific?" : "Join us"}</h2>
        <p>
          {customer
            ? "Message us on WhatsApp and we will get back to you."
            : "Create a free account to write reviews and send enquiries."}
        </p>
        {customer ? (
          <button className="btn btn-primary" onClick={wa}>Chat on WhatsApp</button>
        ) : (
          <Link to="/register" className="btn btn-primary">Create account</Link>
        )}
      </section>
    </>
  );
}