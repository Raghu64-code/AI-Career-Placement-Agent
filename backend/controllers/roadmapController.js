import { RoadmapProgress } from "../models/RoadmapProgress.js";
import { Profile } from "../models/Profile.js";

/**
 * @route   GET /api/roadmap
 * @desc    Get roadmap progress and custom tasks for logged-in student
 * @access  Private
 */
export const getRoadmap = async (req, res, next) => {
  try {
    let roadmap = await RoadmapProgress.findOne({ user: req.user._id });

  
    if (!roadmap) {
      // Look up targetRole from Profile if available
      const profile = await Profile.findOne({ user: req.user._id });
      const targetRole = (profile && profile.targetRole) || "";

      roadmap = await RoadmapProgress.create({
        user: req.user._id,
        targetRole,
        completedTasks: [],
        customTasks: [],
      });
    }

    res.status(200).json({
      success: true,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/roadmap
 * @desc    Full sync of completedTasks and customTasks
 * @access  Private
 */
export const syncRoadmap = async (req, res, next) => {
  try {
    const { completedTasks = [], customTasks = [] } = req.body;

    const safeCompletedTasks = Array.isArray(completedTasks)
      ? completedTasks.map((t) => String(t).trim()).filter(Boolean)
      : [];

    const safeCustomTasks = Array.isArray(customTasks)
      ? customTasks.map((ct) => ({
          id: String(ct.id || Date.now()),
          title: String(ct.title || "").trim(),
          relatedSkill: String(ct.relatedSkill || "General").trim(),
          priority: ["High", "Medium", "Low"].includes(ct.priority) ? ct.priority : "Medium",
          completed: Boolean(ct.completed),
          createdAt: ct.createdAt ? new Date(ct.createdAt) : new Date(),
        }))
      : [];

    const roadmap = await RoadmapProgress.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          completedTasks: safeCompletedTasks,
          customTasks: safeCustomTasks,
        },
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Roadmap progress synchronized.",
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/roadmap/toggle
 * @desc    Toggle a standard task completed/incomplete
 * @access  Private
 */
export const toggleStandardTask = async (req, res, next) => {
  try {
    const { taskId } = req.body;
    if (!taskId) {
      return res.status(400).json({ success: false, message: "Task ID is required." });
    }

    let roadmap = await RoadmapProgress.findOne({ user: req.user._id });
    if (!roadmap) {
      roadmap = await RoadmapProgress.create({
        user: req.user._id,
        completedTasks: [],
        customTasks: [],
      });
    }

    const index = roadmap.completedTasks.indexOf(taskId);
    if (index > -1) {
      roadmap.completedTasks.splice(index, 1);
    } else {
      roadmap.completedTasks.push(taskId);
    }

    await roadmap.save();

    res.status(200).json({
      success: true,
      completedTasks: roadmap.completedTasks,
      isCompleted: index === -1,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/roadmap/custom
 * @desc    Add a custom learning task
 * @access  Private
 */
export const addCustomTask = async (req, res, next) => {
  try {
    const { title, relatedSkill = "General", priority = "Medium" } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Task title is required." });
    }

    let roadmap = await RoadmapProgress.findOne({ user: req.user._id });
    if (!roadmap) {
      roadmap = await RoadmapProgress.create({
        user: req.user._id,
        completedTasks: [],
        customTasks: [],
      });
    }

    const newTask = {
      id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: title.trim(),
      relatedSkill: relatedSkill.trim(),
      priority: ["High", "Medium", "Low"].includes(priority) ? priority : "Medium",
      completed: false,
      createdAt: new Date(),
    };

    roadmap.customTasks.unshift(newTask);
    await roadmap.save();

    res.status(201).json({
      success: true,
      message: "Custom task added.",
      customTasks: roadmap.customTasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/roadmap/custom/:id/toggle
 * @desc    Toggle custom task status
 * @access  Private
 */
export const toggleCustomTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const roadmap = await RoadmapProgress.findOne({ user: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: "Roadmap not found." });
    }

    const task = roadmap.customTasks.find((t) => t.id === id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Custom task not found." });
    }

    task.completed = !task.completed;
    await roadmap.save();

    res.status(200).json({
      success: true,
      customTasks: roadmap.customTasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/roadmap/custom/:id
 * @desc    Delete custom task
 * @access  Private
 */
export const deleteCustomTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const roadmap = await RoadmapProgress.findOne({ user: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: "Roadmap not found." });
    }

    roadmap.customTasks = roadmap.customTasks.filter((t) => t.id !== id);
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: "Task removed.",
      customTasks: roadmap.customTasks,
    });
  } catch (error) {
    next(error);
  }
};
