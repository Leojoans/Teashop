// D:\tea\frontend\src\context\SettingsContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const SettingsContext = createContext({ settings: {}, reloadSettings: () => {} });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});

  const reloadSettings = async () => {
    try {
      setSettings(await api("/settings"));
    } catch {
      /* keep defaults if API is down */
    }
  };

  useEffect(() => {
    reloadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, reloadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);