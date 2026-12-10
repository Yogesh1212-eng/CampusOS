const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const router = express.Router();
const {
    getAllFaculty,
    upsertFacultyProfile
} = require("../controllers/facultyController");
const { protect } = require("../middleware/authMiddleware");

const uploadDir = path.join(__dirname, "../../uploads/faculty");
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
    limits: { fileSize: 10 * 1024 * 1024 }
});

router.get("/", getAllFaculty);
router.put("/profile", protect, upload.single("photo"), upsertFacultyProfile);

module.exports = router;