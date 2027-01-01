import express from "express";
import SkillCategory from "../models/SkillCategory.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const categories = await SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const category = await SkillCategory.create({
      title: req.body.title,
      description: req.body.description || "",
      icon: req.body.icon || "Code2",
      accentColor: req.body.accentColor || "#38bdf8",
      order: Number(req.body.order) || 0,
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
    });
    res.status(201).json({ success: true, message: "Skill category created.", data: category });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const category = await SkillCategory.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          icon: req.body.icon,
          accentColor: req.body.accentColor,
          order: Number(req.body.order) || 0,
          skills: Array.isArray(req.body.skills) ? req.body.skills : [],
        },
      },
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ success: false, message: "Skill category not found." });
    }
    res.json({ success: true, message: "Skill category updated.", data: category });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const category = await SkillCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Skill category not found." });
    }
    res.json({ success: true, message: "Skill category deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
