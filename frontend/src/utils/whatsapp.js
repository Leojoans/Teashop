// D:\tea\frontend\src\utils\whatsapp.js
export const whatsappLink = (number, message = "") =>
  `https://wa.me/${String(number || "").replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export const openWhatsApp = (number, message) => {
  if (!number) {
    alert("WhatsApp number is not set yet.");
    return;
  }
  window.open(whatsappLink(number, message), "_blank", "noopener");
};