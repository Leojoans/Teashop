// D:\tea\backend\models\ShopSetting.js  (REPLACES the previous file)
import mongoose from "mongoose";

const shopSettingSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: "Tea Shop" },
    tagline: { type: String, default: "Fresh tea, brewed with love" },
    phone: { type: String, default: "" },
    whatsappNumber: { type: String, default: "" }, // digits only with country code, e.g. 919876543210
    email: { type: String, default: "" },
    address: { type: String, default: "" },

    // opening hours (24h "HH:MM", Indian time). closedDays: 0 = Sunday ... 6 = Saturday
    openingHours: { type: String, default: "" }, // old free text, used only if the times below are empty
    openTime: { type: String, default: "" },
    closeTime: { type: String, default: "" },
    closedDays: { type: [Number], default: [] },

    // location
    latitude: { type: String, default: "" },
    longitude: { type: String, default: "" },
    mapLink: { type: String, default: "" },     // Google Maps share link
    mapEmbedUrl: { type: String, default: "" }, // Google Maps "embed" src

    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    youtube: { type: String, default: "" },
    aboutText: { type: String, default: "" },
    aboutImage: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("ShopSetting", shopSettingSchema);