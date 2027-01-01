import "dotenv/config";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import Project from "../models/Project.js";
import SkillCategory from "../models/SkillCategory.js";
import TechItem from "../models/TechItem.js";
import Experience from "../models/Experience.js";
import {
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILL_CATEGORIES,
  SEED_TECH_ITEMS,
  SEED_EXPERIENCES,
} from "../utils/seedData.js";

async function seed() {
  try {
    await connectDB();
    console.log("Connected to MongoDB. Seeding portfolio...");

    // 1. Admin user
    const adminEmail = (process.env.ADMIN_EMAIL || "sumantghume12@gmail.com").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe@12345";
    const adminName = process.env.ADMIN_NAME || "Sumant Ghume";

    const existingUser = await User.findOne({ email: adminEmail });
    if (!existingUser) {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: "admin",
      });
      console.log(`Created admin user: ${adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail} (skipping password overwrite)`);
    }

    // 2. Profile (upsert only if missing)
    const existingProfile = await Profile.findOne({ singletonKey: "main" });
    if (!existingProfile) {
      await Profile.create(SEED_PROFILE);
      console.log("Seeded profile.");
    } else {
      console.log("Profile already exists (skipping).");
    }

    // 3. Projects
    if ((await Project.countDocuments()) === 0) {
      await Project.insertMany(SEED_PROJECTS);
      console.log(`Seeded ${SEED_PROJECTS.length} projects.`);
    } else {
      console.log("Projects already exist (skipping).");
    }

    // 4. Skill Categories
    if ((await SkillCategory.countDocuments()) === 0) {
      await SkillCategory.insertMany(SEED_SKILL_CATEGORIES);
      console.log(`Seeded ${SEED_SKILL_CATEGORIES.length} skill categories.`);
    } else {
      console.log("Skill categories already exist (skipping).");
    }

    // 5. Tech / Programming Languages
    if ((await TechItem.countDocuments()) === 0) {
      await TechItem.insertMany(SEED_TECH_ITEMS);
      console.log(`Seeded ${SEED_TECH_ITEMS.length} tech items.`);
    } else {
      console.log("Tech items already exist (skipping).");
    }

    // 6. Experiences / Journey
    if ((await Experience.countDocuments()) === 0) {
      await Experience.insertMany(SEED_EXPERIENCES);
      console.log(`Seeded ${SEED_EXPERIENCES.length} journey items.`);
    } else {
      console.log("Experiences already exist (skipping).");
    }

    console.log("Seed complete!");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
}

seed();
