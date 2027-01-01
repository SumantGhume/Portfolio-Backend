import express from "express";
import rateLimit from "express-rate-limit";
import Message from "../models/Message.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many messages submitted from this IP. Please try again shortly.",
  },
});

// Public contact form submission
router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const saved = await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: (subject || "Portfolio Inquiry").trim(),
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Message received! I will get back to you soon.",
      data: { id: saved._id },
    });
  } catch (err) {
    next(err);
  }
});

// Admin inbox
router.get("/", protect, adminOnly, async (_req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", protect, adminOnly, async (req, res, next) => {
  try {
    const read = req.body.read !== undefined ? Boolean(req.body.read) : true;
    const msg = await Message.findByIdAndUpdate(req.params.id, { read }, { new: true });
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }
    res.json({ success: true, data: msg });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const msg = await Message.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }
    res.json({ success: true, message: "Message deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
