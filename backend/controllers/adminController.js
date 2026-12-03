import { User } from "../models/User.js";
import { Profile } from "../models/Profile.js";
import { Skills } from "../models/Skills.js";
import { RoadmapProgress } from "../models/RoadmapProgress.js";
import { Resume } from "../models/Resume.js";

/**
 * @route   GET /api/admin/overview
 * @desc    Get aggregate platform metrics for admin dashboard
 * @access  Private (Admin only)
 */
export const getAdminOverview = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: "student" });
    const verifiedStudents = await User.countDocuments({ role: "student", isEmailVerified: true });
    const unverifiedStudents = await User.countDocuments({ role: "student", isEmailVerified: false });
    const activeStudents = await User.countDocuments({ role: "student", isActive: true });
    const deactivatedStudents = await User.countDocuments({ role: "student", isActive: false });

    // Aggregation of popular target roles from Profile
    const targetRolesBreakdown = await Profile.aggregate([
      { $match: { targetRole: { $exists: true, $ne: "" } } },
      { $group: { _id: "$targetRole", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    // Total resumes saved
    const totalResumes = await Resume.countDocuments({});

    // Recent registered students
    const recentStudents = await User.find({ role: "student" })
      .sort({ createdAt: -1 })
      .limit(6)
      .select("name email isEmailVerified isActive createdAt");

    res.status(200).json({
      success: true,
      metrics: {
        totalStudents,
        verifiedStudents,
        unverifiedStudents,
        activeStudents,
        deactivatedStudents,
        totalResumes,
        targetRolesBreakdown: targetRolesBreakdown.map((r) => ({
          role: r._id,
          count: r.count,
        })),
        recentStudents,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/students
 * @desc    Get paginated/searchable list of all student accounts
 * @access  Private (Admin only)
 */
export const getAdminStudents = async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 20, status = "all" } = req.query;

    const query = { role: "student" };

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { email: regex }];
    }

    if (status === "active") query.isActive = true;
    if (status === "deactivated") query.isActive = false;
    if (status === "unverified") query.isEmailVerified = false;
    if (status === "verified") query.isEmailVerified = true;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [students, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .select("name email role isEmailVerified isActive createdAt"),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      students,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/students/:id/status
 * @desc    Toggle student active/deactivated status
 * @access  Private (Admin only)
 */
export const toggleStudentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await User.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student account not found." });
    }

    if (student.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Administrative accounts cannot be deactivated through this interface.",
      });
    }

    student.isActive = !student.isActive;
    await student.save();

    res.status(200).json({
      success: true,
      message: `Account for ${student.name} is now ${student.isActive ? "active" : "deactivated"}.`,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        isActive: student.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/students/:id/details
 * @desc    View a student's full profile and roadmap progress (Read-only for Admin audit)
 * @access  Private (Admin only)
 */
export const getStudentDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await User.findById(id).select("-password -otpHash -resetPasswordTokenHash");
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found." });
    }

    const [profile, skills, roadmap, resume] = await Promise.all([
      Profile.findOne({ user: id }),
      Skills.findOne({ user: id }),
      RoadmapProgress.findOne({ user: id }),
      Resume.findOne({ user: id }).select("personal.fullName education experience projects"),
    ]);

    res.status(200).json({
      success: true,
      student,
      profile: profile || null,
      skills: (skills && skills.skills) || [],
      roadmap: roadmap || null,
      resumePreview: resume || null,
    });
  } catch (error) {
    next(error);
  }
};
