// D:\tea\frontend\src\utils\price.js
export const formatPrice = (p) => {
  if (p.price !== undefined && p.price !== null && p.price !== "") {
    return `₹${p.price}${p.priceNote ? ` (${p.priceNote})` : ""}`;
  }
  return p.priceNote || "Price on request";
};