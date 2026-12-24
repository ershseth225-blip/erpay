
import express from "express";

import {
  getLeaves,
  createLeave,
  updateLeave,
  deleteLeave,
} from "../controllers/leaveController.js";

const router = express.Router();

router.get("/", getLeaves);
router.post("/", createLeave);
router.put("/:id", updateLeave);
router.delete("/:id", deleteLeave);

export default router;
