const crypto = require("crypto");
const QRCode = require("qrcode");
const Event = require("../models/Event");
const EventRegistration = require("../models/EventRegistration");
const Club = require("../models/Club");

// ========================================
// GET ALL EVENTS (PUBLIC / FILTERABLE)
// ========================================

const getAllEvents = async (req, res) => {
    try {
        const { category = "", search = "", clubId = "", upcoming } = req.query;
        const filter = { isActive: true };

        if (category && category !== "All") {
            filter.category = category;
        }

        if (clubId) {
            filter.club = clubId;
        }

        if (upcoming === "true") {
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            filter.date = { $gte: todayStart };
        }

        if (search.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { description: { $regex: search.trim(), $options: "i" } },
                { venue: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const events = await Event.find(filter)
            .populate("club", "name slug logo category")
            .populate("organizer", "name email role")
            .sort({ date: 1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            events
        });
    } catch (error) {
        console.error("Get All Events Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching events"
        });
    }
};

// ========================================
// GET SINGLE EVENT BY SLUG OR ID
// ========================================

const getEventBySlugOrId = async (req, res) => {
    try {
        const { identifier } = req.params;
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);

        const event = await Event.findOne(
            isObjectId ? { _id: identifier } : { slug: identifier.toLowerCase() }
        )
            .populate("club", "name slug logo category clubAdmin")
            .populate("organizer", "name email role");

        if (!event || !event.isActive) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            event
        });
    } catch (error) {
        console.error("Get Event Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching event details"
        });
    }
};

// ========================================
// CREATE EVENT (CLUB_ADMIN FOR OWN CLUB, OR ADMIN/SUPER_ADMIN)
// ========================================

const createEvent = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            bannerImage,
            clubId,
            date,
            time,
            venue,
            maxSeats,
            registrationDeadline,
            isRegistrationOpen
        } = req.body;

        if (!title || !description || !clubId || !date || !time || !venue) {
            return res.status(400).json({
                success: false,
                message: "Title, description, club, date, time, and venue are required"
            });
        }

        const club = await Club.findById(clubId);
        if (!club || !club.isActive) {
            return res.status(404).json({
                success: false,
                message: "Hosting club not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isAssignedClubAdmin =
            req.user.role === "club_admin" &&
            club.clubAdmin &&
            club.clubAdmin.toString() === currentUserId;

        if (!isSystemAdmin && !isAssignedClubAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to host events for this club"
            });
        }

        const event = await Event.create({
            title: title.trim(),
            description: description.trim(),
            category: category || "Workshop",
            bannerImage: bannerImage || "",
            club: club._id,
            organizer: currentUserId,
            date,
            time: time.trim(),
            venue: venue.trim(),
            maxSeats: Number(maxSeats) || 0,
            registrationDeadline: registrationDeadline || null,
            isRegistrationOpen:
                isRegistrationOpen !== undefined ? Boolean(isRegistrationOpen) : true
        });

        const populatedEvent = await Event.findById(event._id)
            .populate("club", "name slug logo category")
            .populate("organizer", "name email role");

        return res.status(201).json({
            success: true,
            message: "Event published successfully",
            event: populatedEvent
        });
    } catch (error) {
        console.error("Create Event Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while creating event"
        });
    }
};

// ========================================
// UPDATE EVENT (ORGANIZER CLUB_ADMIN OR ADMIN/SUPER_ADMIN)
// ========================================

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id).populate("club");

        if (!event || !event.isActive) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isAssignedClubAdmin =
            req.user.role === "club_admin" &&
            event.club &&
            event.club.clubAdmin &&
            event.club.clubAdmin.toString() === currentUserId;

        if (!isSystemAdmin && !isAssignedClubAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to edit this event"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "bannerImage",
            "date",
            "time",
            "venue",
            "maxSeats",
            "registrationDeadline",
            "isRegistrationOpen"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                event[field] = req.body[field];
            }
        });

        await event.save();

        const updatedEvent = await Event.findById(event._id)
            .populate("club", "name slug logo category")
            .populate("organizer", "name email role");

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event: updatedEvent
        });
    } catch (error) {
        console.error("Update Event Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating event"
        });
    }
};

// ========================================
// DELETE / ARCHIVE EVENT
// ========================================

const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id).populate("club");

        if (!event || !event.isActive) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isAssignedClubAdmin =
            req.user.role === "club_admin" &&
            event.club &&
            event.club.clubAdmin &&
            event.club.clubAdmin.toString() === currentUserId;

        if (!isSystemAdmin && !isAssignedClubAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this event"
            });
        }

        event.isActive = false;
        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event removed successfully"
        });
    } catch (error) {
        console.error("Delete Event Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting event"
        });
    }
};

// ========================================
// REGISTER FOR EVENT + GENERATE QR TICKET
// ========================================

const registerForEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUserId = (req.user._id || req.user.id || "").toString();
        const { rollNumber = "", branch = "", year = "", phone = "" } = req.body;

        const event = await Event.findById(id).populate("club", "name");
        if (!event || !event.isActive) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (!event.isRegistrationOpen) {
            return res.status(400).json({
                success: false,
                message: "Registrations are closed for this event"
            });
        }

        if (
            event.registrationDeadline &&
            new Date() > new Date(event.registrationDeadline)
        ) {
            return res.status(400).json({
                success: false,
                message: "Registration deadline has passed"
            });
        }

        if (event.maxSeats > 0 && event.registeredCount >= event.maxSeats) {
            return res.status(400).json({
                success: false,
                message: "All seats for this event are full"
            });
        }

        const existingReg = await EventRegistration.findOne({
            event: event._id,
            user: currentUserId
        });

        if (existingReg) {
            return res.status(409).json({
                success: false,
                message: "You are already registered for this event",
                registration: existingReg
            });
        }

        const randomHex = crypto.randomBytes(4).toString("hex").toUpperCase();
        const ticketCode = `BBD-${event._id.toString().slice(-4).toUpperCase()}-${randomHex}`;

        const qrPayload = JSON.stringify({
            ticketCode,
            eventId: event._id.toString(),
            userId: currentUserId
        });

        const qrDataUrl = await QRCode.toDataURL(qrPayload, {
            width: 320,
            margin: 2,
            color: {
                dark: "#0f172a",
                light: "#ffffff"
            }
        });

        const registration = await EventRegistration.create({
            event: event._id,
            user: currentUserId,
            ticketCode,
            qrDataUrl,
            studentDetails: {
                rollNumber: rollNumber.trim(),
                branch: branch.trim(),
                year: year.trim(),
                phone: phone.trim()
            }
        });

        event.registeredCount += 1;
        await event.save();

        const populatedReg = await EventRegistration.findById(registration._id)
            .populate("event", "title date time venue category bannerImage")
            .populate("user", "name email role");

        return res.status(201).json({
            success: true,
            message: "Registration successful! QR Entry Pass generated.",
            registration: populatedReg
        });
    } catch (error) {
        console.error("Event Registration Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during event registration"
        });
    }
};

// ========================================
// GET LOGGED-IN USER'S REGISTRATIONS & QR PASSES
// ========================================

const getMyRegistrations = async (req, res) => {
    try {
        const currentUserId = (req.user._id || req.user.id || "").toString();

        const registrations = await EventRegistration.find({
            user: currentUserId
        })
            .populate({
                path: "event",
                select: "title slug date time venue category bannerImage club",
                populate: { path: "club", select: "name logo" }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        console.error("Get My Registrations Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching your event passes"
        });
    }
};

// ========================================
// VERIFY & CHECK-IN QR TICKET (SCANNER ENDPOINT)
// ========================================

const verifyAndCheckInTicket = async (req, res) => {
    try {
        const { qrData, ticketCode: directCode } = req.body;
        let resolvedCode = (directCode || "").trim().toUpperCase();

        if (!resolvedCode && qrData) {
            try {
                const parsed = JSON.parse(qrData);
                resolvedCode = (parsed.ticketCode || "").trim().toUpperCase();
            } catch {
                resolvedCode = String(qrData).trim().toUpperCase();
            }
        }

        if (!resolvedCode) {
            return res.status(400).json({
                success: false,
                message: "Invalid QR code or ticket code"
            });
        }

        const registration = await EventRegistration.findOne({
            ticketCode: resolvedCode
        })
            .populate({
                path: "event",
                populate: { path: "club", select: "name clubAdmin" }
            })
            .populate("user", "name email role");

        if (!registration || !registration.event) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found or invalid pass"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isAssignedClubAdmin =
            req.user.role === "club_admin" &&
            registration.event.club &&
            registration.event.club.clubAdmin &&
            registration.event.club.clubAdmin.toString() === currentUserId;

        if (!isSystemAdmin && !isAssignedClubAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to scan tickets for this event"
            });
        }

        if (registration.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "This ticket has been cancelled",
                registration
            });
        }

        if (registration.status === "checked_in") {
            return res.status(409).json({
                success: false,
                alreadyCheckedIn: true,
                message: `Already checked in at ${new Date(
                    registration.checkedInAt
                ).toLocaleTimeString()}`,
                registration
            });
        }

        registration.status = "checked_in";
        registration.checkedInAt = new Date();
        registration.checkedInBy = currentUserId;
        await registration.save();

        return res.status(200).json({
            success: true,
            message: "Entry Verified! Attendee checked in successfully.",
            registration
        });
    } catch (error) {
        console.error("Verify QR Ticket Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while verifying QR ticket"
        });
    }
};

// ========================================
// GET EVENT ATTENDEES LIST (ORGANIZER / ADMIN)
// ========================================

const getEventAttendees = async (req, res) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id).populate("club", "clubAdmin");

        if (!event || !event.isActive) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isAssignedClubAdmin =
            req.user.role === "club_admin" &&
            event.club &&
            event.club.clubAdmin &&
            event.club.clubAdmin.toString() === currentUserId;

        if (!isSystemAdmin && !isAssignedClubAdmin) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view attendees for this event"
            });
        }

        const attendees = await EventRegistration.find({ event: event._id })
            .populate("user", "name email role")
            .sort({ createdAt: -1 });

        const checkedInCount = attendees.filter(
            (a) => a.status === "checked_in"
        ).length;

        return res.status(200).json({
            success: true,
            totalRegistered: attendees.length,
            checkedInCount,
            attendees
        });
    } catch (error) {
        console.error("Get Event Attendees Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching event attendees"
        });
    }
};

module.exports = {
    getAllEvents,
    getEventBySlugOrId,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    getMyRegistrations,
    verifyAndCheckInTicket,
    getEventAttendees
};