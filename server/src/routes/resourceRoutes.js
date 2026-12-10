const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const router = express.Router();
const {
    getAllResources,
    createResource,
    updateResource,
    trackResourceAccess,
    deleteResource
} = require("../controllers/resourceController");
const { protect } = require("../middleware/authMiddleware");

// Ensure uploads/academics folder exists
const uploadDir = path.join(__dirname, "../../uploads/academics");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        cb(null, `${Date.now()}-${safeName}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024 } // 25 MB max
});

const checkResourceRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "Access denied: insufficient role permissions"
        });
    }
    next();
};

// Public read & access-counter routes
router.get("/", getAllResources);
router.patch("/:id/access", trackResourceAccess);

// Faculty, Admin & Super Admin only (supports both file upload & JSON link)
router.post(
    "/",
    protect,
    checkResourceRoles("faculty", "admin", "super_admin"),
    upload.single("file"),
    createResource
);
router.patch(
    "/:id",
    protect,
    checkResourceRoles("faculty", "admin", "super_admin"),
    upload.single("file"),
    updateResource
);
router.delete(
    "/:id",
    protect,
    checkResourceRoles("faculty", "admin", "super_admin"),
    deleteResource
);

module.exports = router;