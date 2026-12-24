import express from "express";

import {
  registerUser,
  loginUser,
} from "../controllers/authController.js";

import {
  resetAdminPassword,
} from "../controllers/resetAdminController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Temporary development-only route
router.post("/reset-admin-password", resetAdminPassword);

router.get("/profile", protect, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;