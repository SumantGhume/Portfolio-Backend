import express from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";
import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";

const router = express.Router();

// Upload an image (Cloudinary when configured; base64 data-URL fallback otherwise for zero-friction dev/Vercel)
router.post("/image", protect, adminOnly, uploadImage.single("image"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file to upload.",
      });
    }

    if (isCloudinaryConfigured()) {
      const result = await uploadBufferToCloudinary(req.file.buffer, req.file.mimetype);
      return res.status(201).json({
        success: true,
        message: "Image uploaded to Cloudinary.",
        data: result,
      });
    }

    // Fallback: validated inline data URL (keep <= 2.5MB to fit comfortably in MongoDB documents)
    if (req.file.size > 2.5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message:
          "Cloudinary is not configured yet, so inline image uploads are limited to 2.5 MB. Compress the image or add Cloudinary credentials in backend .env.",
      });
    }

    const base64 = req.file.buffer.toString("base64");
    const dataUrl = `data:${req.file.mimetype};base64,${base64}`;

    res.status(201).json({
      success: true,
      message: "Image processed (stored inline; configure Cloudinary for CDN hosting).",
      data: {
        url: dataUrl,
        publicId: "",
        storage: "inline",
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
