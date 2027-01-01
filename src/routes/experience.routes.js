import express from "express";
import Experience from "../models/Experience.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const items = await Experience.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await Experience.create({
      type: req.body.type || "Experience",
      year: req.body.year,
      title: req.body.title,
      organization: req.body.organization || "",
      location: req.body.location || "",
      description: req.body.description,
      highlights: Array.isArray(req.body.highlights)
        ? req.body.highlights.filter(Boolean)
        : [],
      badge: req.body.badge || "",
      color: req.body.color || "#38bdf8",
      order: Number(req.body.order) || 0,
    });
    res.status(201).json({ success: true, message: "Journey entry created.", data: item });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await Experience.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          type: req.body.type,
          year: req.body.year,
          title: req.body.title,
          organization: req.body.organization,
          location: req.body.location,
          description: req.body.description,
          highlights: Array.isArray(req.body.highlights)
            ? req.body.highlights.filter(Boolean)
            : [],
          badge: req.body.badge,
          color: req.body.color,
          order: Number(req.body.order) || 0,
        },
      },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ success: false, message: "Journey entry not found." });
    }
    res.json({ success: true, message: "Journey entry updated.", data: item });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await Experience.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Journey entry not found." });
    }
    res.json({ success: true, message: "Journey entry deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
