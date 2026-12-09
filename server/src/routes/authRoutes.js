const otpRateLimiter = require("../middleware/otpRateLimiter");
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    sendVerificationOTP,
    verifyEmailOTP,
    forgotPassword,
    resetPassword,
    googleLogin,
    getMe,
    getAllUsers,
    updateUserRole,
    deleteUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Public Auth Routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLogin);

// Protected User Route
router.get("/me", protect, getMe);

// Super Admin User & Role Management
router.get(
    "/users",
    protect,
    authorizeRoles("super_admin"),
    getAllUsers
);

router.patch(
    "/users/:userId/role",
    protect,
    authorizeRoles("super_admin"),
    updateUserRole
);

// OTP & Password Reset Routes
router.post("/send-otp", otpRateLimiter, sendVerificationOTP);
router.post("/verify-otp", otpRateLimiter, verifyEmailOTP);
router.post("/forgot-password", otpRateLimiter, forgotPassword);
router.post("/reset-password", otpRateLimiter, resetPassword);
router.delete("/users/:id", protect, deleteUser);

module.exports = router;