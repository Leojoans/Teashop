// D:\tea\backend\utils\deleteFile.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_ROOT = path.join(__dirname, "..", "uploads");

// relPath example: /uploads/banners/abc.jpg
export const deleteUpload = (relPath) => {
  if (!relPath || !relPath.startsWith("/uploads/")) return;
  const full = path.join(UPLOAD_ROOT, relPath.replace("/uploads/", ""));
  if (full.startsWith(UPLOAD_ROOT)) fs.unlink(full, () => {});
};