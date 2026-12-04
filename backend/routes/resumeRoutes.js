import express from "express";
import { getResume, updateResume } from "../controllers/resumeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All resume routes are user-isolated and protected
router.use(protect);

router.get("/", getResume);
router.put("/", updateResume);

export default router;
  
