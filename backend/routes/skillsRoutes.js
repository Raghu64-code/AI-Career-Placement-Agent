import express from "express";
import {
  getSkills,
  syncSkills,
  addSkill,
  updateSkillProficiency,
  deleteSkill,
} from "../controllers/skillsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All skills routes are user-isolated and protected
router.use(protect);

router.get("/", getSkills);
router.put("/", syncSkills);
router.post("/", addSkill);
router.patch("/:skillId", updateSkillProficiency);
router.delete("/:skillId", deleteSkill);

export default router;
