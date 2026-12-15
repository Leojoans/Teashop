// D:\tea\frontend\src\components\VisitSection.jsx  - address, hours, buttons and map
import { useSettings } from "../context/SettingsContext";
import { useLang } from "../context/LanguageContext";
import useShopStatus from "../hooks/useShopStatus";
import { callHref, directionsUrl, embedSrc, hoursText } from "../utils/shop";

export default function VisitSection() {
  const { settings: s } = useSettings();
  const { t, lang } = useLang();
  const status = useShopStatus();
  const dir = directionsUrl(s);
  const map = embedSrc(s.mapEmbedUrl);
  const hours = hoursText(s, t, lang);

  if (!s.address && !s.phone && !hours && !map && !dir) return null;

  return (
    <section className="container section">
      <h2>{t("visit.title")}</h2>
      <div className="visit-grid">
        <div className="visit-info">
          {status && (
            <span className={status.open ? "status-chip open big" : "status-chip closed big"}><i aria-hidden="true" />{status.text}</span>
          )}
          {s.address && <p><strong>{t("visit.address")}</strong><br />{s.address}</p>}
          {hours && <p><strong>{t("visit.hours")}</strong><br />{hours}</p>}
          {s.phone && <p><strong>{t("visit.phone")}</strong><br />{s.phone}</p>}
          <div className="row wrap">
            {dir && <a className="btn btn-primary" href={dir} target="_blank" rel="noreferrer">{t("visit.directions")}</a>}
            {s.phone && <a className="btn btn-outline" href={callHref(s.phone)}>{t("visit.call")}</a>}
          </div>
        </div>
        {map && (
          <iframe className="visit-map" title="Map" src={map} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
        )}
      </div>
    </section>
  );
}