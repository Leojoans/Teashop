// D:\tea\frontend\src\utils\shop.js  - opening hours, directions, call and map helpers
const SHOP_TZ = "Asia/Kolkata"; // shop hours are always read in Indian time
const DAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || "").split(":").map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

// "19:30" -> "7:30 PM"
export const fmtTime = (hhmm) => {
  const mins = toMinutes(hhmm);
  if (mins === null) return "";
  const h = Math.floor(mins / 60);
  const m = String(mins % 60).padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};

const nowInShop = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return { day: DAY[get("weekday")], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
};

export const dayName = (dayIndex, lang) =>
  new Date(Date.UTC(2023, 0, 1 + dayIndex)).toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", {
    weekday: "long", timeZone: "UTC",
  });

// returns null when no hours are set, else { open, text }
export function getShopStatus(settings, t, lang) {
  const open = toMinutes(settings.openTime);
  const close = toMinutes(settings.closeTime);
  if (open === null || close === null) return null;

  const closed = settings.closedDays || [];
  const { day, minutes } = nowInShop();
  const yesterday = (day + 6) % 7;
  const overnight = close <= open; // e.g. 6 PM to 2 AM

  const isOpen = overnight
    ? (!closed.includes(day) && minutes >= open) || (!closed.includes(yesterday) && minutes < close)
    : !closed.includes(day) && minutes >= open && minutes < close;

  if (isOpen) {
    return { open: true, text: `${t("status.open")} · ${t("status.closesAt", { time: fmtTime(settings.closeTime) })}` };
  }

  const time = fmtTime(settings.openTime);
  if (closed.includes(day)) {
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (!closed.includes(d)) {
        const when = i === 1 ? t("status.opensTomorrow", { time }) : t("status.opensOn", { day: dayName(d, lang), time });
        return { open: false, text: `${t("status.closedToday")} · ${when}` };
      }
    }
    return { open: false, text: t("status.closedToday") };
  }
  // closed, but today is a normal working day
  if (minutes < open) return { open: false, text: `${t("status.closed")} · ${t("status.opensAt", { time })}` };
  return { open: false, text: `${t("status.closed")} · ${t("status.opensTomorrow", { time })}` };
}

// "5:00 AM - 7:30 PM"  (+ closed days) or the old free text
export function hoursText(settings, t, lang) {
  if (toMinutes(settings.openTime) !== null && toMinutes(settings.closeTime) !== null) {
    const days = (settings.closedDays || []).map((d) => dayName(d, lang)).join(", ");
    const base = `${fmtTime(settings.openTime)} - ${fmtTime(settings.closeTime)}`;
    return days ? `${base} (${t("visit.closedOn", { days })})` : base;
  }
  return settings.openingHours || "";
}

export const callHref = (phone) => (phone ? `tel:${String(phone).replace(/[^\d+]/g, "")}` : "");

// coordinates > address > saved Google Maps link
export function directionsUrl(s) {
  if (s.latitude && s.longitude) {
    return `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`;
  }
  if (s.address) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${s.shopName || ""} ${s.address}`.trim())}`;
  }
  return s.mapLink || "";
}

// the admin may paste the whole <iframe ...> code or only its src
export function embedSrc(value) {
  const v = String(value || "");
  const m = v.match(/src=["']([^"']+)["']/i);
  const src = (m ? m[1] : v).trim();
  return src.startsWith("https://www.google.com/maps/embed") ? src : "";
}