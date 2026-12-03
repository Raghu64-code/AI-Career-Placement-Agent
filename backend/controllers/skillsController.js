import { Skills } from "../models/Skills.js";

/**
 * @route   GET /api/skills
 * @desc    Get student's skills inventory
 * @access  Private
 */
export const getSkills = async (req, res, next) => {
  try {
    let doc = await Skills.findOne({ user: req.user._id });
    if (!doc) {
      doc = await Skills.create({ user: req.user._id, skills: [] });
    }

    res.status(200).json({
      success: true,
      skills: doc.skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/skills
 * @desc    Bulk sync / replace student's skills list
 * @access  Private
 */
export const syncSkills = async (req, res, next) => {
  try {
    const { skills = [] } = req.body;

    if (!Array.isArray(skills)) {
      return res.status(400).json({
        success: false,
        message: "Skills must be provided as an array.",
      });
    }

    const validProficiencies = ["Beginner", "Intermediate", "Advanced"];

    // Clean and validate each skill
    const cleanedSkills = skills
      .filter((s) => s && typeof s.name === "string" && s.name.trim().length > 0)
      .map((s) => ({
        name: s.name.trim(),
        category: (s.category && String(s.category).trim()) || "Developer Tools",
        proficiency: validProficiencies.includes(s.proficiency) ? s.proficiency : "Intermediate",
        updatedAt: new Date(),
      }));

    const doc = await Skills.findOneAndUpdate(
      { user: req.user._id },
      { $set: { skills: cleanedSkills } },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Skills updated successfully.",
      skills: doc.skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/skills
 * @desc    Add a single new skill
 * @access  Private
 */
export const addSkill = async (req, res, next) => {
  try {
    const { name, category = "Developer Tools", proficiency = "Intermediate" } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Skill name is required.",
      });
    }

    const trimmedName = name.trim();
    const validProficiencies = ["Beginner", "Intermediate", "Advanced"];
    const safeProficiency = validProficiencies.includes(proficiency) ? proficiency : "Intermediate";

    let doc = await Skills.findOne({ user: req.user._id });
    if (!doc) {
      doc = await Skills.create({ user: req.user._id, skills: [] });
    }

    // Check if skill already exists (case-insensitive)
    const exists = doc.skills.some(
      (s) => s.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        message: `Skill "${trimmedName}" already exists in your inventory.`,
      });
    }

    doc.skills.push({
      name: trimmedName,
      category: category.trim(),
      proficiency: safeProficiency,
      updatedAt: new Date(),
    });

    await doc.save();

    res.status(201).json({
      success: true,
      message: `Skill "${trimmedName}" added.`,
      skills: doc.skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/skills/:skillId
 * @desc    Update proficiency of an existing skill
 * @access  Private
 */
export const updateSkillProficiency = async (req, res, next) => {
  try {
    const { skillId } = req.params;
    const { proficiency } = req.body;

    const validProficiencies = ["Beginner", "Intermediate", "Advanced"];
    if (!validProficiencies.includes(proficiency)) {
      return res.status(400).json({
        success: false,
        message: "Proficiency must be Beginner, Intermediate, or Advanced.",
      });
    }

    const doc = await Skills.findOne({ user: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: "Skills record not found." });
    }

    const skillItem = doc.skills.id(skillId);
    if (!skillItem) {
      return res.status(404).json({ success: false, message: "Skill not found." });
    }

    skillItem.proficiency = proficiency;
    skillItem.updatedAt = new Date();
    await doc.save();

    res.status(200).json({
      success: true,
      message: "Skill proficiency updated.",
      skills: doc.skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/skills/:skillId
 * @desc    Delete a skill from inventory
 * @access  Private
 */
export const deleteSkill = async (req, res, next) => {
  try {
    const { skillId } = req.params;

    const doc = await Skills.findOne({ user: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: "Skills record not found." });
    }

    doc.skills = doc.skills.filter((s) => s._id.toString() !== skillId && s.name !== skillId);
    await doc.save();

    res.status(200).json({
      success: true,
      message: "Skill removed.",
      skills: doc.skills,
    });
  } catch (error) {
    next(error);
  }
};
