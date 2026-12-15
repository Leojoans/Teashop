// D:\tea\frontend\src\components\MobileActionBar.jsx  - Call / Directions / WhatsApp on phones
import { useSettings } from "../context/SettingsContext";
import { useLang } from "../context/LanguageContext";
import { callHref, directionsUrl } from "../utils/shop";
import { openWhatsApp } from "../utils/whatsapp";

export default function MobileActionBar() {
  const { settings: s } = useSettings();
  const { t } = useLang();
  const dir = directionsUrl(s);

  return (
    <nav className="mobile-bar" aria-label="Quick actions">
      {s.phone && <a className="mb-btn" href={callHref(s.phone)}>📞 {t("mobile.call")}</a>}
      {dir && <a className="mb-btn" href={dir} target="_blank" rel="noreferrer">📍 {t("mobile.directions")}</a>}
      <button className="mb-btn mb-wa" onClick={() => openWhatsApp(s.whatsappNumber, "Hi, I would like to know more about your teas.")}>
        💬 {t("mobile.whatsapp")}
      </button>
    </nav>
  );
}