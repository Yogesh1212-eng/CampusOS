const express = require("express");
const router = express.Router();
const {
    getAllEvents,
    getEventBySlugOrId,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    getMyRegistrations,
    verifyAndCheckInTicket,
    getEventAttendees
} = require("../controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");

const { protect } = authMiddleware;
const allowRoles =
    authMiddleware.authorizeRoles ||
    authMiddleware.restrictTo ||
    authMiddleware.authorize ||
    ((...roles) => (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action"
            });
        }
        next();
    });

// Public event browsing
router.get("/", getAllEvents);

// Authenticated student & organizer routes (placed before /:identifier)
router.get("/user/my-passes", protect, getMyRegistrations);
router.post(
    "/scan/verify",
    protect,
    allowRoles("club_admin", "admin", "super_admin"),
    verifyAndCheckInTicket
);

router.get("/:identifier", getEventBySlugOrId);

// Student registration
router.post("/:id/register", protect, registerForEvent);

// Organizer / Admin management
router.get(
    "/:id/attendees",
    protect,
    allowRoles("club_admin", "admin", "super_admin"),
    getEventAttendees
);
router.post(
    "/",
    protect,
    allowRoles("club_admin", "admin", "super_admin"),
    createEvent
);
router.patch(
    "/:id",
    protect,
    allowRoles("club_admin", "admin", "super_admin"),
    updateEvent
);
router.delete(
    "/:id",
    protect,
    allowRoles("club_admin", "admin", "super_admin"),
    deleteEvent
);

module.exports = router;