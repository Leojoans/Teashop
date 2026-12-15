// D:\tea\frontend\src\components\WhatsAppButton.jsx  (REPLACES the previous file)
import { useSettings } from "../context/SettingsContext";
import { openWhatsApp } from "../utils/whatsapp";

export default function WhatsAppButton() {
  const { settings } = useSettings();
  return (
    <button
      className="whatsapp-float"
      aria-label="Chat on WhatsApp"
      onClick={() => openWhatsApp(settings.whatsappNumber, "Hi, I would like to know more about your teas.")}
    >
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M16.04 3C9.4 3 4 8.4 4 15.03c0 2.12.55 4.19 1.6 6.01L4 29l8.12-1.57a12.02 12.02 0 0 0 3.92.66h.01C22.7 28.1 28 22.7 28 16.07 28 9.4 22.68 3 16.04 3Zm0 22.1h-.01c-1.2 0-2.37-.32-3.4-.93l-.24-.15-4.82.93.96-4.7-.16-.26a9.9 9.9 0 0 1-1.52-5.25c0-5.5 4.5-9.97 10.04-9.97 5.52 0 9.99 4.47 9.99 9.97 0 5.5-4.47 10.36-10.84 10.36Zm5.5-7.45c-.3-.15-1.78-.88-2.06-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.95 1.18-.18.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.63-.93-2.24-.25-.58-.5-.5-.68-.5h-.58c-.2 0-.53.08-.8.38-.28.3-1.06 1.03-1.06 2.5 0 1.48 1.08 2.9 1.23 3.1.15.2 2.1 3.2 5.1 4.5.72.3 1.28.5 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" />
      </svg>
      <span className="wa-label">WhatsApp</span>
    </button>
  );
}