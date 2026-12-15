// D:\tea\frontend\src\context\LanguageContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext({ lang: "en", setLang: () => {}, t: (k) => k });

const saved = () => {
  try {
    const v = localStorage.getItem("tea_lang");
    return v === "ta" ? "ta" : "en";
  } catch {
    return "en";
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(saved);

  useEffect(() => {
    document.documentElement.lang = lang; // also switches the Tamil font (see phase8-additions.css)
  }, [lang]);

  const setLang = (l) => {
    setLangState(l);
    try { localStorage.setItem("tea_lang", l); } catch { /* ignore */ }
  };

  // t("status.closesAt", { time: "7:30 PM" })
  const t = (key, vars) => {
    let text = translations[lang]?.[key] ?? translations.en[key] ?? key;
    if (vars) Object.entries(vars).forEach(([k, v]) => { text = text.replaceAll(`{${k}}`, v); });
    return text;
  };

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);