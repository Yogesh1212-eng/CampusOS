const express = require("express");
const router = express.Router();

const {
    getAllClubs,
    getClubBySlugOrId,
    getMyAssignedClub,
    createClub,
    updateClub,
    deleteClub
} = require("../controllers/clubController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Public Club Directory Routes
router.get("/", getAllClubs);

// Protected Club Admin Route (Must stay BEFORE /:identifier)
router.get(
    "/me/assigned",
    protect,
    authorizeRoles("club_admin", "admin", "super_admin"),
    getMyAssignedClub
);

router.get("/:identifier", getClubBySlugOrId);

// Protected Create / Update / Delete Routes
router.post(
    "/",
    protect,
    authorizeRoles("admin", "super_admin"),
    createClub
);

router.patch(
    "/:id",
    protect,
    authorizeRoles("club_admin", "admin", "super_admin"),
    updateClub
);

router.delete(
    "/:id",
    protect,
    authorizeRoles("admin", "super_admin"),
    deleteClub
);

module.exports = router;