// D:\tea\backend\middleware\uploadMiddleware.js  (REPLACES the Phase 2 file - adds uploadMany)
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_ROOT = path.join(__dirname, "..", "uploads");
const ALLOWED = [".jpg", ".jpeg", ".png", ".webp"];

const makeUpload = (folder) => {
  const dir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, dir),
      filename: (req, file, cb) =>
        cb(null, crypto.randomBytes(12).toString("hex") + path.extname(file.originalname).toLowerCase()),
    }),
    limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB per image
    fileFilter: (req, file, cb) => {
      const ok = ALLOWED.includes(path.extname(file.originalname).toLowerCase());
      cb(ok ? null : new Error("Only jpg, jpeg, png or webp images are allowed"), ok);
    },
  });
};

const handle = (res, next) => (err) => {
  if (err) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "Each image must be 3 MB or smaller"
      : err.code === "LIMIT_UNEXPECTED_FILE" ? "Too many images (maximum 5)"
      : err.message;
    return res.status(400).json({ message });
  }
  next();
};

// one image  -> req.file
export const uploadSingle = (folder, field = "image") => (req, res, next) =>
  makeUpload(folder).single(field)(req, res, handle(res, next));

// many images -> req.files
export const uploadMany = (folder, field = "images", max = 5) => (req, res, next) =>
  makeUpload(folder).array(field, max)(req, res, handle(res, next));