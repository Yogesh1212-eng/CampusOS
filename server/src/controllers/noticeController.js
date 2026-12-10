const Notice = require("../models/Notice");

// ========================================
// GET ALL NOTICES (PINNED FIRST + FILTERS)
// ========================================
const getAllNotices = async (req, res) => {
    try {
        const { category = "", audience = "", search = "" } = req.query;
        const filter = { isActive: true };

        if (category && category !== "All") {
            filter.category = category;
        }

        if (audience && audience !== "All") {
            filter.targetAudience = { $in: ["All", audience] };
        }

        if (search.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { content: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const notices = await Notice.find(filter)
            .populate("postedBy", "name email role")
            .sort({ isPinned: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notices.length,
            notices
        });
    } catch (error) {
        console.error("Get Notices Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching notices"
        });
    }
};

// ========================================
// CREATE NOTICE (FACULTY, ADMIN, SUPER ADMIN ONLY)
// ========================================
const createNotice = async (req, res) => {
    try {
        const allowedPosters = ["faculty", "admin", "super_admin"];
        if (!allowedPosters.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only Faculty, Admin, or Super Admin can publish notices"
            });
        }

        const {
            title,
            content,
            category,
            targetAudience,
            isPinned,
            attachmentUrl
        } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: "Notice title and content are required"
            });
        }

        const canPin = ["admin", "super_admin"].includes(req.user.role);
        const currentUserId = (req.user._id || req.user.id || "").toString();

        const notice = await Notice.create({
            title: title.trim(),
            content: content.trim(),
            category: category || "General",
            targetAudience: targetAudience || "All",
            isPinned: canPin ? Boolean(isPinned) : false,
            attachmentUrl: (attachmentUrl || "").trim(),
            postedBy: currentUserId
        });

        const populated = await Notice.findById(notice._id).populate(
            "postedBy",
            "name email role"
        );

        return res.status(201).json({
            success: true,
            message: "Notice published successfully",
            notice: populated
        });
    } catch (error) {
        console.error("Create Notice Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while creating notice"
        });
    }
};

// ========================================
// UPDATE NOTICE (OWNER FACULTY OR ADMIN / SUPER ADMIN)
// ========================================
const updateNotice = async (req, res) => {
    try {
        const { id } = req.params;
        const notice = await Notice.findById(id);

        if (!notice || !notice.isActive) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isOwnerFaculty =
            req.user.role === "faculty" &&
            notice.postedBy.toString() === currentUserId;

        if (!isSystemAdmin && !isOwnerFaculty) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to edit this notice"
            });
        }

        const { title, content, category, targetAudience, isPinned, attachmentUrl } =
            req.body;

        if (title !== undefined) notice.title = title.trim();
        if (content !== undefined) notice.content = content.trim();
        if (category !== undefined) notice.category = category;
        if (targetAudience !== undefined) notice.targetAudience = targetAudience;
        if (attachmentUrl !== undefined) notice.attachmentUrl = attachmentUrl.trim();
        if (isPinned !== undefined && isSystemAdmin) {
            notice.isPinned = Boolean(isPinned);
        }

        await notice.save();

        const updated = await Notice.findById(notice._id).populate(
            "postedBy",
            "name email role"
        );

        return res.status(200).json({
            success: true,
            message: "Notice updated successfully",
            notice: updated
        });
    } catch (error) {
        console.error("Update Notice Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating notice"
        });
    }
};

// ========================================
// TOGGLE PIN STATUS (ADMIN & SUPER ADMIN ONLY)
// ========================================
const togglePinNotice = async (req, res) => {
    try {
        const { id } = req.params;
        const notice = await Notice.findById(id);

        if (!notice || !notice.isActive) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        notice.isPinned = !notice.isPinned;
        await notice.save();

        const updated = await Notice.findById(notice._id).populate(
            "postedBy",
            "name email role"
        );

        return res.status(200).json({
            success: true,
            message: notice.isPinned ? "Notice pinned to top" : "Notice unpinned",
            notice: updated
        });
    } catch (error) {
        console.error("Toggle Pin Notice Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while pinning notice"
        });
    }
};

// ========================================
// DELETE NOTICE (OWNER FACULTY OR ADMIN / SUPER ADMIN)
// ========================================
const deleteNotice = async (req, res) => {
    try {
        const { id } = req.params;
        const notice = await Notice.findById(id);

        if (!notice || !notice.isActive) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isOwnerFaculty =
            req.user.role === "faculty" &&
            notice.postedBy.toString() === currentUserId;

        if (!isSystemAdmin && !isOwnerFaculty) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this notice"
            });
        }

        notice.isActive = false;
        await notice.save();

        return res.status(200).json({
            success: true,
            message: "Notice removed successfully"
        });
    } catch (error) {
        console.error("Delete Notice Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting notice"
        });
    }
};

module.exports = {
    getAllNotices,
    createNotice,
    updateNotice,
    togglePinNotice,
    deleteNotice
};