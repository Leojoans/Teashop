// D:\tea\backend\controllers\settingController.js  (REPLACES the previous file)
import ShopSetting from "../models/ShopSetting.js";

const TEXT_FIELDS = [
  "shopName", "tagline", "phone", "whatsappNumber", "email", "address", "openingHours",
  "facebook", "instagram", "youtube", "aboutText", "aboutImage",
];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// PUBLIC: get shop settings (creates defaults on first call)
export const getSettings = async (req, res) => {
  try {
    let settings = await ShopSetting.findOne();
    if (!settings) settings = await ShopSetting.create({});
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Failed to load settings", error: error.message });
  }
};

// ADMIN: update shop settings
export const updateSettings = async (req, res) => {
  try {
    const b = req.body;
    const data = {};

    TEXT_FIELDS.forEach((f) => {
      if (b[f] !== undefined) data[f] = String(b[f]).trim();
    });
    if (data.whatsappNumber) data.whatsappNumber = data.whatsappNumber.replace(/\D/g, "");

    // opening hours
    for (const f of ["openTime", "closeTime"]) {
      if (b[f] !== undefined) {
        const v = String(b[f]).trim();
        if (v && !TIME.test(v)) return res.status(400).json({ message: `${f} must look like 05:30 or 19:30` });
        data[f] = v;
      }
    }
    if (b.closedDays !== undefined) {
      if (!Array.isArray(b.closedDays)) return res.status(400).json({ message: "closedDays must be a list" });
      data.closedDays = [...new Set(b.closedDays.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))];
    }

    // location
    for (const [f, min, max] of [["latitude", -90, 90], ["longitude", -180, 180]]) {
      if (b[f] !== undefined) {
        const v = String(b[f]).trim();
        if (v && (Number.isNaN(Number(v)) || Number(v) < min || Number(v) > max)) {
          return res.status(400).json({ message: `${f} is not a valid number` });
        }
        data[f] = v;
      }
    }
    if (b.mapLink !== undefined) {
      const v = String(b.mapLink).trim();
      if (v && !/^https:\/\//i.test(v)) return res.status(400).json({ message: "Map link must start with https://" });
      data.mapLink = v;
    }
    if (b.mapEmbedUrl !== undefined) {
      const v = String(b.mapEmbedUrl).trim();
      if (v && !v.startsWith("https://www.google.com/maps/embed")) {
        return res.status(400).json({ message: "Embed link must start with https://www.google.com/maps/embed" });
      }
      data.mapEmbedUrl = v;
    }

    let settings = await ShopSetting.findOne();
    if (!settings) settings = new ShopSetting();
    Object.assign(settings, data);
    await settings.save();

    res.json({ message: "Settings updated", settings });
  } catch (error) {
    res.status(500).json({ message: "Failed to update settings", error: error.message });
  }
};