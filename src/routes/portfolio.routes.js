import express from "express";
import Profile from "../models/Profile.js";
import Project from "../models/Project.js";
import SkillCategory from "../models/SkillCategory.js";
import TechItem from "../models/TechItem.js";
import Experience from "../models/Experience.js";
import Message from "../models/Message.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Single aggregated public endpoint for fast initial render
router.get("/", async (_req, res, next) => {
  try {
    const [profile, projects, skillCategories, techItems, experiences] = await Promise.all([
      Profile.findOne({ singletonKey: "main" }).lean(),
      Project.find({ published: { $ne: false } }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean(),
      TechItem.find().sort({ order: 1, createdAt: 1 }).lean(),
      Experience.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);

    res.json({
      success: true,
      data: {
        profile,
        projects,
        skillCategories,
        techItems,
        experiences,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Admin overview counts
router.get("/stats", protect, adminOnly, async (_req, res, next) => {
  try {
    const [projects, skillCategories, techItems, experiences, messages, unreadMessages] =
      await Promise.all([
        Project.countDocuments(),
        SkillCategory.countDocuments(),
        TechItem.countDocuments(),
        Experience.countDocuments(),
        Message.countDocuments(),
        Message.countDocuments({ read: false }),
      ]);

    const skillDocs = await SkillCategory.find().select("skills").lean();
    const totalSkills = skillDocs.reduce((sum, cat) => sum + (cat.skills?.length || 0), 0);

    res.json({
      success: true,
      data: {
        projects,
        skillCategories,
        totalSkills,
        techItems,
        experiences,
        messages,
        unreadMessages,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
