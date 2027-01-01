import mongoose from "mongoose";

const techItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Technology name is required"],
      trim: true,
    },
    group: {
      type: String,
      enum: [
        "Language",
        "Frontend",
        "Backend",
        "Database",
        "AI & LLM",
        "Cloud & DevOps",
        "API & Integration",
        "Tool",
      ],
      default: "Language",
    },
    proficiency: {
      type: Number,
      min: 0,
      max: 100,
      default: 80,
    },
    color: {
      type: String,
      default: "#38bdf8",
    },
    icon: {
      type: String,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.TechItem || mongoose.model("TechItem", techItemSchema);
