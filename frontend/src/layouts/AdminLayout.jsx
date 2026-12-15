// D:\tea\frontend\src\layouts\AdminLayout.jsx  (REPLACES the previous file)
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ADMIN_BASE, ADMIN_LOGIN_PATH } from "../config";

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate(ADMIN_LOGIN_PATH);
  };

  return (
    <div className="admin-wrap">
      <aside className="admin-side">
        <h2>Admin</h2>
        <NavLink to={ADMIN_BASE} end>Dashboard</NavLink>
        <NavLink to={`${ADMIN_BASE}/banners`}>Banners</NavLink>
        <NavLink to={`${ADMIN_BASE}/categories`}>Categories</NavLink>
        <NavLink to={`${ADMIN_BASE}/products`}>Products</NavLink>
        <NavLink to={`${ADMIN_BASE}/blogs`}>Blogs</NavLink>
        <NavLink to={`${ADMIN_BASE}/gallery`}>Shop Photos</NavLink>
        <NavLink to={`${ADMIN_BASE}/reviews`}>Reviews</NavLink>
        <NavLink to={`${ADMIN_BASE}/customers`}>Customers</NavLink>
        <NavLink to={`${ADMIN_BASE}/settings`}>Shop Settings</NavLink>
        <NavLink to={`${ADMIN_BASE}/account`}>My Account</NavLink>
        {/* Enquiries and Messages are added in Phase 6 */}
      </aside>
      <div className="admin-main">
        <div className="admin-top">
          <span>Hello, {admin?.name}</span>
          <button className="btn btn-primary small" onClick={handleLogout}>Logout</button>
        </div>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}