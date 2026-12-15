// D:\tea\frontend\src\components\RouteTitle.jsx
// Sets a title for every static page. Product and blog detail pages set their own.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { upsertMeta } from "../hooks/usePageTitle";
import { ADMIN_BASE, ADMIN_LOGIN_PATH } from "../config";

const TITLES = {
  "/products": "Products",
  "/blogs": "Blog",
  "/gallery": "Shop photos",
  "/reviews": "Customer reviews",
  "/login": "Login",
  "/register": "Create account",
  "/account": "My account",
  "/account/reviews": "My reviews",
};

export default function RouteTitle() {
  const { pathname } = useLocation();
  const { settings } = useSettings();
  const shop = settings.shopName || "Tea Shop";

  useEffect(() => {
    const isAdmin = pathname.startsWith(ADMIN_BASE) || pathname === ADMIN_LOGIN_PATH;

    // never let search engines index the admin area
    upsertMeta("name", "robots", isAdmin ? "noindex, nofollow" : "index, follow");

    if (pathname.startsWith("/products/") || pathname.startsWith("/blogs/")) return; // set by the page itself

    let title;
    if (isAdmin) title = `Admin | ${shop}`;
    else if (pathname === "/") title = settings.tagline ? `${shop} - ${settings.tagline}` : shop;
    else if (pathname.startsWith("/categories")) title = `Categories | ${shop}`;
    else title = TITLES[pathname] ? `${TITLES[pathname]} | ${shop}` : `Page not found | ${shop}`;

    document.title = title;
    if (!isAdmin) {
      const desc = settings.tagline || `Welcome to ${shop}`;
      upsertMeta("name", "description", desc);
      upsertMeta("property", "og:title", title);
      upsertMeta("property", "og:description", desc);
    }
  }, [pathname, shop, settings.tagline]);

  return null;
}