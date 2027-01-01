import express from "express";
import TechItem from "../models/TechItem.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const items = await TechItem.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await TechItem.create({
      name: req.body.name,
      group: req.body.group || "Language",
      proficiency: Math.min(100, Math.max(0, Number(req.body.proficiency) || 80)),
      color: req.body.color || "#38bdf8",
      icon: req.body.icon || "",
      order: Number(req.body.order) || 0,
    });
    res.status(201).json({ success: true, message: "Technology added.", data: item });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await TechItem.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: req.body.name,
          group: req.body.group,
          proficiency: Math.min(100, Math.max(0, Number(req.body.proficiency) || 80)),
          color: req.body.color,
          icon: req.body.icon,
          order: Number(req.body.order) || 0,
        },
      },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ success: false, message: "Technology not found." });
    }
    res.json({ success: true, message: "Technology updated.", data: item });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const item = await TechItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Technology not found." });
    }
    res.json({ success: true, message: "Technology deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
