// D:\tea\frontend\src\App.jsx  (REPLACES the previous file - adds RouteTitle, Customers, Account)
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import { CustomerRoute, AdminRoute } from "./components/ProtectedRoute";
import RouteTitle from "./components/RouteTitle";
import { ADMIN_BASE, ADMIN_LOGIN_PATH } from "./config";

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import Home from "./pages/public/Home";
import Categories from "./pages/public/Categories";
import CategoryProducts from "./pages/public/CategoryProducts";
import Products from "./pages/public/Products";
import ProductDetail from "./pages/public/ProductDetail";
import Blogs from "./pages/public/Blogs";
import BlogDetail from "./pages/public/BlogDetail";
import Gallery from "./pages/public/Gallery";
import Reviews from "./pages/public/Reviews";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLogin from "./pages/auth/AdminLogin";
import Profile from "./pages/account/Profile";
import MyReviews from "./pages/account/MyReviews";
import Dashboard from "./pages/admin/Dashboard";
import Settings from "./pages/admin/Settings";
import AdminBanners from "./pages/admin/Banners";
import AdminCategories from "./pages/admin/Categories";
import AdminProducts from "./pages/admin/Products";
import AdminBlogs from "./pages/admin/Blogs";
import AdminGallery from "./pages/admin/Gallery";
import AdminReviews from "./pages/admin/Reviews";
import AdminCustomers from "./pages/admin/Customers";
import AdminAccount from "./pages/admin/Account";

function NotFound() {
  return (
    <div className="auth-box">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary">Go to home</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <RouteTitle />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:slug" element={<CategoryProducts />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:slug" element={<ProductDetail />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogDetail />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/account" element={<CustomerRoute><Profile /></CustomerRoute>} />
              <Route path="/account/reviews" element={<CustomerRoute><MyReviews /></CustomerRoute>} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path={ADMIN_LOGIN_PATH} element={<AdminLogin />} />
            <Route path={ADMIN_BASE} element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="banners" element={<AdminBanners />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="blogs" element={<AdminBlogs />} />
              <Route path="gallery" element={<AdminGallery />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="settings" element={<Settings />} />
              <Route path="account" element={<AdminAccount />} />
            </Route>
          </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}