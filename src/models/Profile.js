import mongoose from "mongoose";

const socialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    icon: { type: String, default: "link" },
  },
  { _id: false }
);

const statSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const passionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: "sparkles" },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "main",
      unique: true,
    },
    brandName: { type: String, default: "Sumant Ghume", trim: true },
    fullName: { type: String, default: "Sumant Ghume", trim: true },
    roleBadge: {
      type: String,
      default: "Full-Stack & Enterprise Integration Engineer",
      trim: true,
    },
    headlinePrefix: { type: String, default: "Architecting", trim: true },
    headlineHighlight: { type: String, default: "scalable digital", trim: true },
    headlineSuffix: { type: String, default: "experiences", trim: true },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
    aboutSubtitle: {
      type: String,
      default: "",
      trim: true,
    },
    location: { type: String, default: "Pune, Maharashtra, India", trim: true },
    email: { type: String, default: "sumantghume12@gmail.com", trim: true },
    phone: { type: String, default: "+91 8055910040", trim: true },
    profileImage: { type: String, default: "/images/profile.png" },
    signatureImage: { type: String, default: "/images/signature.png" },
    resumeUrl: { type: String, default: "" },
    calendlyUrl: { type: String, default: "" },
    availableForWork: { type: Boolean, default: true },
    availabilityTitle: { type: String, default: "Open to opportunities" },
    availabilityText: {
      type: String,
      default:
        "Available for full-time engineering roles, API integration consulting, and impactful freelance builds.",
    },
    heroTechPills: {
      type: [String],
      default: ["React", "Node.js", "TypeScript", "MongoDB", "SAP CPI", "Gemini AI"],
    },
    stats: { type: [statSchema], default: [] },
    socials: { type: [socialSchema], default: [] },
    passions: { type: [passionSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.Profile || mongoose.model("Profile", profileSchema);
