import express from "express";
import {
  getAdminOverview,
  getAdminStudents,
  toggleStudentStatus,
  getStudentDetails,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// All admin routes require valid authentication AND role === 'admin'
router.use(protect);
router.use(adminOnly);

router.get("/overview", getAdminOverview);
router.get("/students", getAdminStudents);
router.patch("/students/:id/status", toggleStudentStatus);
router.get("/students/:id/details", getStudentDetails);

export default router;
