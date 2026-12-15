// D:\tea\frontend\src\hooks\useShopStatus.js  - live open / closed status, refreshed every minute
import { useEffect, useState } from "react";
import { useSettings } from "../context/SettingsContext";
import { useLang } from "../context/LanguageContext";
import { getShopStatus } from "../utils/shop";

export default function useShopStatus() {
  const { settings } = useSettings();
  const { t, lang } = useLang();
  const [, tick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 60000);
    return () => clearInterval(id);
  }, []);

  return getShopStatus(settings, t, lang);
}