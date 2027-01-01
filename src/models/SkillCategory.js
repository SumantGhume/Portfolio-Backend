import mongoose from "mongoose";

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: Number, required: true, min: 0, max: 100, default: 80 },
    color: { type: String, default: "#38bdf8" },
    years: { type: String, default: "", trim: true },
  },
  { _id: true }
);

const skillCategorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Category title is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    icon: {
      type: String,
      default: "Code2",
      trim: true,
    },
    accentColor: {
      type: String,
      default: "#38bdf8",
    },
    order: {
      type: Number,
      default: 0,
    },
    skills: {
      type: [skillItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.SkillCategory ||
  mongoose.model("SkillCategory", skillCategorySchema);
