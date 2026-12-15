// D:\tea\frontend\src\components\TopBar.jsx  - open/closed badge, phone, directions, language
import { useSettings } from "../context/SettingsContext";
import { useLang } from "../context/LanguageContext";
import useShopStatus from "../hooks/useShopStatus";
import { callHref, directionsUrl } from "../utils/shop";
import LangSwitch from "./LangSwitch";

export default function TopBar() {
  const { settings: s } = useSettings();
  const { t } = useLang();
  const status = useShopStatus();
  const dir = directionsUrl(s);

  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <div className="topbar-left">
          {status && (
            <span className={status.open ? "status-chip open" : "status-chip closed"}>
              <i aria-hidden="true" />
              {status.text}
            </span>
          )}
        </div>
        <div className="topbar-right">
          {s.phone && <a className="tb-link tb-desktop" href={callHref(s.phone)}>{t("top.call")}: {s.phone}</a>}
          {dir && <a className="tb-link tb-desktop" href={dir} target="_blank" rel="noreferrer">{t("top.directions")}</a>}
          <LangSwitch />
        </div>
      </div>
    </div>
  );
}