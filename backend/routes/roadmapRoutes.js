import express from "express";
import {
  getRoadmap,
  syncRoadmap,
  toggleStandardTask,
  addCustomTask,
  toggleCustomTask,
  deleteCustomTask,
} from "../controllers/roadmapController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All roadmap routes are user-isolated and protected
router.use(protect);

router.get("/", getRoadmap);
router.put("/", syncRoadmap);
router.post("/toggle", toggleStandardTask);
router.post("/custom", addCustomTask);
router.patch("/custom/:id/toggle", toggleCustomTask);
router.delete("/custom/:id", deleteCustomTask);

export default router;
