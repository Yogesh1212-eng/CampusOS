const Club = require("../models/Club");
const User = require("../models/User");

// ========================================
// GET ALL CLUBS (PUBLIC / FILTERABLE)
// ========================================

const getAllClubs = async (req, res) => {
    try {
        const { category = "", search = "", recruitmentOpen } = req.query;
        const filter = { isActive: true };

        if (category && category !== "All") {
            filter.category = category;
        }

        if (recruitmentOpen === "true") {
            filter["recruitment.isOpen"] = true;
        }

        if (search.trim()) {
            filter.$or = [
                { name: { $regex: search.trim(), $options: "i" } },
                { tagline: { $regex: search.trim(), $options: "i" } },
                { description: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const clubs = await Club.find(filter)
            .populate("clubAdmin", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: clubs.length,
            clubs
        });
    } catch (error) {
        console.error("Get All Clubs Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching clubs"
        });
    }
};

// ========================================
// GET SINGLE CLUB BY SLUG OR ID
// ========================================

const getClubBySlugOrId = async (req, res) => {
    try {
        const { identifier } = req.params;
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);

        const club = await Club.findOne(
            isObjectId ? { _id: identifier } : { slug: identifier.toLowerCase() }
        ).populate("clubAdmin", "name email role");

        if (!club || !club.isActive) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
            });
        }

        return res.status(200).json({
            success: true,
            club
        });
    } catch (error) {
        console.error("Get Club Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching club details"
        });
    }
};

// ========================================
// GET MY ASSIGNED CLUB (FOR CLUB ADMIN)
// ========================================

const getMyAssignedClub = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const club = await Club.findOne({
            clubAdmin: userId,
            isActive: true
        }).populate("clubAdmin", "name email role");

        if (!club) {
            return res.status(404).json({
                success: false,
                message: "No club is currently assigned to your account"
            });
        }

        return res.status(200).json({
            success: true,
            club
        });
    } catch (error) {
        console.error("Get My Club Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching your assigned club"
        });
    }
};

// ========================================
// CREATE CLUB (ADMIN / SUPER ADMIN ONLY)
// ========================================

const createClub = async (req, res) => {
    try {
        const {
            name,
            tagline,
            description,
            category,
            logo,
            coverImage,
            clubAdminId,
            clubLeader,
            teamMembers,
            pastEvents,
            recruitment,
            socialLinks
        } = req.body;

        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "Club name and description are required"
            });
        }

        const existingClub = await Club.findOne({
            name: { $regex: `^${name.trim()}$`, $options: "i" }
        });

        if (existingClub) {
            return res.status(409).json({
                success: false,
                message: "A club with this name already exists"
            });
        }

        let assignedAdmin = null;
        if (clubAdminId) {
            const adminUser = await User.findById(clubAdminId);
            if (!adminUser) {
                return res.status(404).json({
                    success: false,
                    message: "Assigned Club Admin user not found"
                });
            }
            if (adminUser.role === "student") {
                adminUser.role = "club_admin";
                await adminUser.save();
            }
            assignedAdmin = adminUser._id;
        }

        const club = await Club.create({
            name: name.trim(),
            tagline: tagline || "",
            description: description.trim(),
            category: category || "Technical",
            logo: logo || "",
            coverImage: coverImage || "",
            clubAdmin: assignedAdmin,
            clubLeader: clubLeader || {},
            teamMembers: teamMembers || [],
            pastEvents: pastEvents || [],
            recruitment: recruitment || {},
            socialLinks: socialLinks || {}
        });

        const populatedClub = await Club.findById(club._id).populate(
            "clubAdmin",
            "name email role"
        );

        return res.status(201).json({
            success: true,
            message: "Club created successfully",
            club: populatedClub
        });
    } catch (error) {
        console.error("Create Club Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while creating club"
        });
    }
};

// ========================================
// UPDATE CLUB (OWNER CLUB_ADMIN OR ADMIN/SUPER_ADMIN)
// ========================================

const updateClub = async (req, res) => {
    try {
        const { id } = req.params;
        const club = await Club.findById(id);

        if (!club || !club.isActive) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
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
                message: "You are not authorized to edit this club"
            });
        }

        const allowedFields = [
            "name",
            "tagline",
            "description",
            "category",
            "logo",
            "coverImage",
            "clubLeader",
            "teamMembers",
            "pastEvents",
            "recruitment",
            "achievements",
            "gallery",
            "socialLinks",
            "stats"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                club[field] = req.body[field];
            }
        });

        if (isSystemAdmin && req.body.clubAdminId !== undefined) {
            if (!req.body.clubAdminId) {
                club.clubAdmin = null;
            } else {
                const newAdmin = await User.findById(req.body.clubAdminId);
                if (!newAdmin) {
                    return res.status(404).json({
                        success: false,
                        message: "Target user for Club Admin not found"
                    });
                }
                if (newAdmin.role === "student") {
                    newAdmin.role = "club_admin";
                    await newAdmin.save();
                }
                club.clubAdmin = newAdmin._id;
            }
        }

        await club.save();

        const updatedClub = await Club.findById(club._id).populate(
            "clubAdmin",
            "name email role"
        );

        return res.status(200).json({
            success: true,
            message: "Club updated successfully",
            club: updatedClub
        });
    } catch (error) {
        console.error("Update Club Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating club"
        });
    }
};

// ========================================
// DELETE / ARCHIVE CLUB (ADMIN / SUPER ADMIN)
// ========================================

const deleteClub = async (req, res) => {
    try {
        const { id } = req.params;
        const club = await Club.findById(id);

        if (!club) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
            });
        }

        club.isActive = false;
        await club.save();

        return res.status(200).json({
            success: true,
            message: "Club removed from directory"
        });
    } catch (error) {
        console.error("Delete Club Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting club"
        });
    }
};

module.exports = {
    getAllClubs,
    getClubBySlugOrId,
    getMyAssignedClub,
    createClub,
    updateClub,
    deleteClub
};