const User = require("../models/User");
const FacultyProfile = require("../models/FacultyProfile");

// Institutional seniority rank for automatic top-down ordering
const getDesignationRank = (designation = "") => {
    const d = designation.toLowerCase().trim();
    if (d.includes("director")) return 1;
    if (d.includes("dean")) return 2;
    if (d.includes("hod") || d.includes("head of department")) return 3;
    if (d.includes("proctor")) return 4;
    if (d.includes("associate professor")) return 6;
    if (d.includes("assistant professor")) return 7;
    if (d.includes("professor")) return 5;
    return 8;
};

// ========================================
// GET ALL FACULTY MEMBERS + PROFILES (SORTED BY HIERARCHY & FILTERED)
// ========================================
const getAllFaculty = async (req, res) => {
    try {
        const {
            department = "",
            designation = "",
            search = ""
        } = req.query;

        const facultyUsers = await User.find({ role: "faculty" }).select(
            "name email role createdAt"
        );

        const profiles = await FacultyProfile.find({
            user: { $in: facultyUsers.map((u) => u._id) }
        });

        const profileMap = new Map(
            profiles.map((p) => [p.user.toString(), p])
        );

        let directory = facultyUsers.map((u) => {
            const prof = profileMap.get(u._id.toString());
            const currentDesignation = prof?.designation || "Assistant Professor";
            return {
                _id: u._id,
                name: u.name,
                email: u.email,
                photoUrl: prof?.photoUrl || "",
                designation: currentDesignation,
                rank: getDesignationRank(currentDesignation),
                department:
                    prof?.department || "Computer Science & Engineering (CSE)",
                subjectsTaught:
                    prof?.subjectsTaught ||
                    "Data Structures, Algorithms & Core Engineering",
                timing: prof?.timing || "09:00 AM – 05:00 PM",
                cabinLocation:
                    prof?.cabinLocation || "BBDNIIT 3rd Floor, Right Wing",
                experience: prof?.experience || "5+ Years Experience",
                isAvailableForMentoring:
                    prof?.isAvailableForMentoring !== undefined
                        ? prof.isAvailableForMentoring
                        : true
            };
        });

        // Sort strictly by seniority: Director -> Dean -> HOD -> Proctor -> Professor -> Assoc. Prof -> Asst. Prof -> Others
        directory.sort((a, b) => {
            if (a.rank !== b.rank) return a.rank - b.rank;
            return a.name.localeCompare(b.name);
        });

        if (department && department !== "All") {
            directory = directory.filter((f) => f.department === department);
        }

        if (designation && designation !== "All") {
            const targetPos = designation.toLowerCase();
            directory = directory.filter((f) => {
                const d = f.designation.toLowerCase();
                if (targetPos === "director") return d.includes("director");
                if (targetPos === "dean") return d.includes("dean");
                if (targetPos === "hod")
                    return d.includes("hod") || d.includes("head of department");
                if (targetPos === "proctor") return d.includes("proctor");
                if (targetPos === "professor")
                    return (
                        d.includes("professor") &&
                        !d.includes("associate") &&
                        !d.includes("assistant")
                    );
                if (targetPos === "associate professor")
                    return d.includes("associate professor");
                if (targetPos === "assistant professor")
                    return d.includes("assistant professor");
                return d.includes(targetPos);
            });
        }

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            directory = directory.filter(
                (f) =>
                    f.name.toLowerCase().includes(q) ||
                    f.designation.toLowerCase().includes(q) ||
                    f.department.toLowerCase().includes(q) ||
                    f.subjectsTaught.toLowerCase().includes(q) ||
                    f.cabinLocation.toLowerCase().includes(q) ||
                    f.experience.toLowerCase().includes(q)
            );
        }

        return res.status(200).json({
            success: true,
            count: directory.length,
            faculty: directory
        });
    } catch (error) {
        console.error("Get Faculty Directory Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while loading faculty directory"
        });
    }
};

// ========================================
// UPSERT FACULTY PROFILE + PHOTO UPLOAD / DELETE
// ========================================
const upsertFacultyProfile = async (req, res) => {
    try {
        const targetUserId = (
            req.body.userId ||
            req.user._id ||
            req.user.id ||
            ""
        ).toString();
        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);

        if (
            !isSystemAdmin &&
            !(req.user.role === "faculty" && targetUserId === currentUserId)
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own faculty profile"
            });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser || targetUser.role !== "faculty") {
            return res.status(404).json({
                success: false,
                message: "Faculty account not found"
            });
        }

        const {
            name,
            designation,
            department,
            subjectsTaught,
            timing,
            cabinLocation,
            experience,
            isAvailableForMentoring,
            removePhoto
        } = req.body;

        if (name && name.trim()) {
            targetUser.name = name.trim();
            await targetUser.save();
        }

        const updateFields = {
            user: targetUserId
        };

        if (designation !== undefined)
            updateFields.designation = designation.trim();
        if (department !== undefined) updateFields.department = department;
        if (subjectsTaught !== undefined)
            updateFields.subjectsTaught = subjectsTaught.trim();
        if (timing !== undefined) updateFields.timing = timing.trim();
        if (cabinLocation !== undefined)
            updateFields.cabinLocation = cabinLocation.trim();
        if (experience !== undefined)
            updateFields.experience = experience.trim();
        if (isAvailableForMentoring !== undefined) {
            updateFields.isAvailableForMentoring = Boolean(
                isAvailableForMentoring === true ||
                    isAvailableForMentoring === "true"
            );
        }

        if (req.file) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            updateFields.photoUrl = `${baseUrl}/uploads/faculty/${req.file.filename}`;
        } else if (removePhoto === true || removePhoto === "true") {
            updateFields.photoUrl = "";
        }

        const updatedProfile = await FacultyProfile.findOneAndUpdate(
            { user: targetUserId },
            updateFields,
            { returnDocument: "after", upsert: true }
        );

        return res.status(200).json({
            success: true,
            message: "Faculty profile updated successfully",
            profile: updatedProfile
        });
    } catch (error) {
        console.error("Upsert Faculty Profile Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating faculty profile"
        });
    }
};

module.exports = {
    getAllFaculty,
    upsertFacultyProfile
};