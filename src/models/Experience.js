import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Experience", "Education", "Publication", "Achievement", "Project"],
      default: "Experience",
    },
    year: {
      type: String,
      required: [true, "Year/date range is required"],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    organization: {
      type: String,
      default: "",
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    badge: {
      type: String,
      default: "",
      trim: true,
    },
    color: {
      type: String,
      default: "#38bdf8",
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Experience || mongoose.model("Experience", experienceSchema);
