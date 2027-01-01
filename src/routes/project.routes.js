import express from "express";
import Project from "../models/Project.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

const router = express.Router();

// Public list (supports ?includeUnpublished=true only when authenticated)
router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.all === "true" ? {} : { published: { $ne: false } };
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    const projects = await Project.find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/all", protect, adminOnly, async (_req, res, next) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).lean();
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      description,
      longDescription,
      image,
      imagePublicId,
      gallery,
      tags,
      category,
      year,
      metrics,
      liveUrl,
      githubUrl,
      featured,
      published,
      order,
    } = req.body;

    const project = await Project.create({
      title,
      description,
      longDescription: longDescription || "",
      image: image || "/images/project-placeholder.png",
      imagePublicId: imagePublicId || "",
      gallery: Array.isArray(gallery) ? gallery.filter(Boolean) : [],
      tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
      category: category || "Full Stack",
      year: year || new Date().getFullYear().toString(),
      metrics: Array.isArray(metrics) ? metrics.filter(Boolean) : [],
      liveUrl: liveUrl || "",
      githubUrl: githubUrl || "",
      featured: Boolean(featured),
      published: published !== false,
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
    });

    res.status(201).json({ success: true, message: "Project created.", data: project });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }

    const oldPublicId = existing.imagePublicId;
    const fields = [
      "title",
      "description",
      "longDescription",
      "image",
      "imagePublicId",
      "gallery",
      "tags",
      "category",
      "year",
      "metrics",
      "liveUrl",
      "githubUrl",
      "featured",
      "published",
      "order",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        existing[field] = req.body[field];
      }
    }

    await existing.save();

    if (
      oldPublicId &&
      req.body.imagePublicId !== undefined &&
      req.body.imagePublicId !== oldPublicId
    ) {
      await deleteFromCloudinary(oldPublicId);
    }

    res.json({ success: true, message: "Project updated.", data: existing });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
    if (project.imagePublicId) {
      await deleteFromCloudinary(project.imagePublicId);
    }
    res.json({ success: true, message: "Project deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
