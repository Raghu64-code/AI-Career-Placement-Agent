import mongoose from "mongoose";

const customTaskSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  relatedSkill: {
    type: String,
    default: "General",
    trim: true,
  },
  priority: {
    type: String,
    enum: ["High", "Medium", "Low"],
    default: "Medium",
  },
  completed: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const roadmapProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    targetRole: {
      type: String,
      default: "",
      trim: true,
    },
    completedTasks: [
      {
        type: String,
        trim: true,
      },
    ],
    customTasks: [customTaskSchema],
  },
  {
    timestamps: true,
  }
);

export const RoadmapProgress = mongoose.model("RoadmapProgress", roadmapProgressSchema);
