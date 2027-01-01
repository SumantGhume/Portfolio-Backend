import multer from "multer";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (ALLOWED_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error("Unsupported file type. Upload JPEG, PNG, WebP, or GIF images.");
    err.statusCode = 400;
    cb(err, false);
  }
}

export const uploadImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 4 * 1024 * 1024, // 4MB max (Vercel request payload safe)
  },
});
