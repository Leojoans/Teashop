// D:\tea\frontend\src\pages\admin\Dashboard.jsx  (REPLACES the previous file)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_BASE } from "../../config";

export default function Dashboard() {
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/stats", { auth: "admin" }).then(setStats).catch((e) => setError(e.message));
  }, []);

  const cards = stats && [
    ["Pending reviews", stats.pendingReviews, "reviews", stats.pendingReviews > 0],
    ...(stats.enquiriesEnabled
      ? [
          ["New enquiries", stats.newEnquiries, "enquiries", stats.newEnquiries > 0],
          ["Unread messages", stats.unreadMessages, "messages", stats.unreadMessages > 0],
        ]
      : []),
    ["Customers", stats.customers, "customers"],
    ["Products", stats.products, "products"],
    ["Categories", stats.categories, "categories"],
    ["Banners", stats.banners, "banners"],
    ["Blogs", stats.blogs, "blogs"],
    ["Shop photos", stats.photos, "gallery"],
  ];

  return (
    <>
      <h2>Dashboard</h2>
      <p>Welcome back, {admin?.name}.</p>
      {error && <div className="alert">{error}</div>}
      {!stats && !error && <p>Loading...</p>}
      {cards && (
        <div className="stat-grid">
          {cards.map(([label, value, path, alert]) => (
            <Link key={label} to={`${ADMIN_BASE}/${path}`} className={alert ? "stat-card needs" : "stat-card"}>
              <span>{label}</span>
              <strong>{value}</strong>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}