const express = require("express");
const router = express.Router();
const {
    getAllNotices,
    createNotice,
    updateNotice,
    togglePinNotice,
    deleteNotice
} = require("../controllers/noticeController");
const { protect } = require("../middleware/authMiddleware");

const checkNoticeRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "Access denied: insufficient role permissions"
        });
    }
    next();
};

// Public read route
router.get("/", getAllNotices);

// Faculty, Admin & Super Admin only
router.post(
    "/",
    protect,
    checkNoticeRoles("faculty", "admin", "super_admin"),
    createNotice
);
router.patch(
    "/:id",
    protect,
    checkNoticeRoles("faculty", "admin", "super_admin"),
    updateNotice
);
router.patch(
    "/:id/pin",
    protect,
    checkNoticeRoles("admin", "super_admin"),
    togglePinNotice
);
router.delete(
    "/:id",
    protect,
    checkNoticeRoles("faculty", "admin", "super_admin"),
    deleteNotice
);

module.exports = router;