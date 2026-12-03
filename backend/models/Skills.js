import mongoose from "mongoose";

const skillItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    default: "Developer Tools",
    trim: true,
  },
  proficiency: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced"],
    default: "Intermediate",
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const skillsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    skills: [skillItemSchema],
  },
  {
    timestamps: true,
  }
);

export const Skills = mongoose.model("Skills", skillsSchema);
