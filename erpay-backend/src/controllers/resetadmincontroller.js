import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const resetAdminPassword = async (req, res) => {
  try {
    const email = "admin@erpay.com";
    const newPassword = "Admin12345";

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Admin password reset successfully",
    });
  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};