// D:\tea\frontend\src\hooks\usePageTitle.js
// Sets the browser tab title and the search / share description for a page.
import { useEffect } from "react";
import { useSettings } from "../context/SettingsContext";

export const upsertMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content || "");
};

export default function usePageTitle(title, description) {
  const { settings } = useSettings();
  const shop = settings.shopName || "Tea Shop";

  useEffect(() => {
    if (!title) return;
    const desc = (description || settings.tagline || "").replace(/\s+/g, " ").trim();
    document.title = `${title} | ${shop}`;
    upsertMeta("name", "description", desc);
    upsertMeta("property", "og:title", `${title} | ${shop}`);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:type", "website");
  }, [title, description, shop, settings.tagline]);
}