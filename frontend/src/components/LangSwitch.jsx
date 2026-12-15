// D:\tea\frontend\src\components\LangSwitch.jsx
import { useLang } from "../context/LanguageContext";

export default function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} lang="en">EN</button>
      <button className={lang === "ta" ? "on" : ""} onClick={() => setLang("ta")} lang="ta">தமிழ்</button>
    </div>
  );
}