
import multer from "multer";
import path from "path";

const ALLOWED = [".jpg", ".jpeg", ".png", ".webp"];

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(
      file.originalname
    ).toLowerCase();

    if (!ALLOWED.includes(extension)) {
      return cb(
        new Error(
          "Only jpg, jpeg, png or webp images are allowed"
        )
      );
    }

    cb(null, true);
  },
});

const handle = (res, next) => (err) => {
  if (err) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each image must be 3 MB or smaller"
        : err.code === "LIMIT_UNEXPECTED_FILE"
        ? "Too many images (maximum 5)"
        : err.message;

    return res.status(400).json({ message });
  }

  next();
};

export const uploadSingle = (folder, field = "image") =>
  (req, res, next) => {
    upload.single(field)(req, res, handle(res, next));
  };

export const uploadMany = (
  folder,
  field = "images",
  max = 5
) => (req, res, next) => {
  upload.array(field, max)(req, res, handle(res, next));
};
