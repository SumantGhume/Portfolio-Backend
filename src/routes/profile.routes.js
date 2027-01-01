import express from "express";
import Profile from "../models/Profile.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const profile = await Profile.findOne({ singletonKey: "main" }).lean();
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

router.put("/", protect, adminOnly, async (req, res, next) => {
  try {
    const allowedFields = [
      "brandName",
      "fullName",
      "roleBadge",
      "headlinePrefix",
      "headlineHighlight",
      "headlineSuffix",
      "bio",
      "aboutSubtitle",
      "location",
      "email",
      "phone",
      "profileImage",
      "signatureImage",
      "resumeUrl",
      "calendlyUrl",
      "availableForWork",
      "availabilityTitle",
      "availabilityText",
      "heroTechPills",
      "stats",
      "socials",
      "passions",
    ];

    const update = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    }

    const profile = await Profile.findOneAndUpdate(
      { singletonKey: "main" },
      { $set: { ...update, singletonKey: "main" } },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, message: "Profile updated.", data: profile });
  } catch (err) {
    next(err);
  }
});

export default router;
