import express from "express";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import Project from "../models/Project.js";
import SkillCategory from "../models/SkillCategory.js";
import TechItem from "../models/TechItem.js";
import Experience from "../models/Experience.js";
import { generateToken, protect, adminOnly } from "../middleware/auth.js";
import {
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILL_CATEGORIES,
  SEED_TECH_ITEMS,
  SEED_EXPERIENCES,
} from "../utils/seedData.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many auth attempts. Please try again later." },
});

// Check whether initial admin setup is required
router.get("/status", async (_req, res, next) => {
  try {
    const userCount = await User.countDocuments();
    res.json({ success: true, needsSetup: userCount === 0 });
  } catch (err) {
    next(err);
  }
});

// One-time admin account creation (only works when zero users exist in DB)
router.post("/setup", authLimiter, async (req, res, next) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Admin account is already configured. Please sign in.",
      });
    }

    const { name, email, password, seedPortfolio = true } = req.body;
    if (!email || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password (minimum 6 characters) are required.",
      });
    }

    const user = await User.create({
      name: (name || "Sumant Ghume").trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "admin",
    });

    if (seedPortfolio) {
      if (!(await Profile.findOne({ singletonKey: "main" }))) {
        await Profile.create(SEED_PROFILE);
      }
      if ((await Project.countDocuments()) === 0) await Project.insertMany(SEED_PROJECTS);
      if ((await SkillCategory.countDocuments()) === 0)
        await SkillCategory.insertMany(SEED_SKILL_CATEGORIES);
      if ((await TechItem.countDocuments()) === 0) await TechItem.insertMany(SEED_TECH_ITEMS);
      if ((await Experience.countDocuments()) === 0)
        await Experience.insertMany(SEED_EXPERIENCES);
    }

    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      message: "Admin account created and portfolio initialized!",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

// Login
router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

// Current authenticated user
router.get("/me", protect, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Change password
router.post("/change-password", protect, adminOnly, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Current password and a new password (min 6 chars) are required.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
});

// Seed missing sample content from admin dashboard
router.post("/seed-defaults", protect, adminOnly, async (_req, res, next) => {
  try {
    const added = {};
    if (!(await Profile.findOne({ singletonKey: "main" }))) {
      await Profile.create(SEED_PROFILE);
      added.profile = 1;
    }
    if ((await Project.countDocuments()) === 0) {
      await Project.insertMany(SEED_PROJECTS);
      added.projects = SEED_PROJECTS.length;
    }
    if ((await SkillCategory.countDocuments()) === 0) {
      await SkillCategory.insertMany(SEED_SKILL_CATEGORIES);
      added.skillCategories = SEED_SKILL_CATEGORIES.length;
    }
    if ((await TechItem.countDocuments()) === 0) {
      await TechItem.insertMany(SEED_TECH_ITEMS);
      added.techItems = SEED_TECH_ITEMS.length;
    }
    if ((await Experience.countDocuments()) === 0) {
      await Experience.insertMany(SEED_EXPERIENCES);
      added.experiences = SEED_EXPERIENCES.length;
    }
    res.json({ success: true, message: "Defaults verified.", added });
  } catch (err) {
    next(err);
  }
});

export default router;
