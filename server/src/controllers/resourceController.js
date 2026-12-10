const Resource = require("../models/Resource");

// ========================================
// GET ALL ACADEMIC RESOURCES (WITH SECTION & FILTERS)
// ========================================
const getAllResources = async (req, res) => {
    try {
        const {
            section = "",
            branch = "",
            semester = "",
            materialType = "",
            search = ""
        } = req.query;

        const filter = { isActive: true };

        if (section && section !== "All") {
            filter.section = section;
        }

        if (branch && branch !== "All") {
            filter.branch = branch;
        }

        if (semester && semester !== "All") {
            filter.semester = semester;
        }

        if (materialType && materialType !== "All") {
            filter.materialType = materialType;
        }

        if (search.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { subjectName: { $regex: search.trim(), $options: "i" } },
                { subjectCode: { $regex: search.trim(), $options: "i" } },
                { description: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const resources = await Resource.find(filter)
            .populate("uploadedBy", "name email role")
            .sort({ isFeatured: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: resources.length,
            resources
        });
    } catch (error) {
        console.error("Get Resources Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching academic resources"
        });
    }
};

// ========================================
// CREATE ACADEMIC RESOURCE (LOCAL FILE OR DRIVE LINK)
// ========================================
const createResource = async (req, res) => {
    try {
        const allowedRoles = ["faculty", "admin", "super_admin"];
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only Faculty, Admin, or Super Admin can upload resources"
            });
        }

        const {
            section,
            title,
            subjectName,
            subjectCode,
            branch,
            semester,
            materialType,
            fileUrl,
            description,
            isFeatured
        } = req.body;

        let resolvedFileUrl = (fileUrl || "").trim();
        let resolvedFileName = "";

        // If user uploaded a file from their computer via multipart/form-data
        if (req.file) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            resolvedFileUrl = `${baseUrl}/uploads/academics/${req.file.filename}`;
            resolvedFileName = req.file.originalname;
        }

        if (!title || !resolvedFileUrl) {
            return res.status(400).json({
                success: false,
                message: "Title and either a local file or Google Drive link are required"
            });
        }

        const resolvedSection = section || "Study Materials";
        const defaultSubject =
            resolvedSection === "Time Table"
                ? "Class & Semester Schedule"
                : resolvedSection === "Results & Marks"
                ? materialType || "Exam Result Sheet"
                : "General Subject";

        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const currentUserId = (req.user._id || req.user.id || "").toString();

        const resource = await Resource.create({
            section: resolvedSection,
            title: title.trim(),
            subjectName: (subjectName || defaultSubject).trim(),
            subjectCode: (subjectCode || "").trim().toUpperCase(),
            branch: branch || "CSE",
            semester: semester || "All",
            materialType: materialType || "Lecture Notes",
            fileUrl: resolvedFileUrl,
            fileName: resolvedFileName,
            description: (description || "").trim(),
            isFeatured: isSystemAdmin ? Boolean(isFeatured === true || isFeatured === "true") : false,
            uploadedBy: currentUserId
        });

        const populated = await Resource.findById(resource._id).populate(
            "uploadedBy",
            "name email role"
        );

        return res.status(201).json({
            success: true,
            message: "Uploaded successfully to Academic Hub",
            resource: populated
        });
    } catch (error) {
        console.error("Create Resource Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while uploading resource"
        });
    }
};

// ========================================
// UPDATE ACADEMIC RESOURCE
// ========================================
const updateResource = async (req, res) => {
    try {
        const { id } = req.params;
        const resource = await Resource.findById(id);

        if (!resource || !resource.isActive) {
            return res.status(404).json({
                success: false,
                message: "Resource not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isOwnerFaculty =
            req.user.role === "faculty" &&
            resource.uploadedBy.toString() === currentUserId;

        if (!isSystemAdmin && !isOwnerFaculty) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to edit this resource"
            });
        }

        const {
            section,
            title,
            subjectName,
            subjectCode,
            branch,
            semester,
            materialType,
            fileUrl,
            description,
            isFeatured
        } = req.body;

        if (section !== undefined) resource.section = section;
        if (title !== undefined) resource.title = title.trim();
        if (subjectName !== undefined) resource.subjectName = subjectName.trim();
        if (subjectCode !== undefined)
            resource.subjectCode = subjectCode.trim().toUpperCase();
        if (branch !== undefined) resource.branch = branch;
        if (semester !== undefined) resource.semester = semester;
        if (materialType !== undefined) resource.materialType = materialType;
        if (description !== undefined) resource.description = description.trim();

        if (req.file) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            resource.fileUrl = `${baseUrl}/uploads/academics/${req.file.filename}`;
            resource.fileName = req.file.originalname;
        } else if (fileUrl !== undefined && fileUrl.trim()) {
            resource.fileUrl = fileUrl.trim();
        }

        if (isFeatured !== undefined && isSystemAdmin) {
            resource.isFeatured = Boolean(isFeatured === true || isFeatured === "true");
        }

        await resource.save();

        const updated = await Resource.findById(resource._id).populate(
            "uploadedBy",
            "name email role"
        );

        return res.status(200).json({
            success: true,
            message: "Resource updated successfully",
            resource: updated
        });
    } catch (error) {
        console.error("Update Resource Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating resource"
        });
    }
};

// ========================================
// INCREMENT DOWNLOAD / VIEW COUNTER
// ========================================
const trackResourceAccess = async (req, res) => {
    try {
        const { id } = req.params;
        const resource = await Resource.findByIdAndUpdate(
            id,
            { $inc: { downloadsCount: 1 } },
            { new: true }
        );

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found"
            });
        }

        return res.status(200).json({
            success: true,
            downloadsCount: resource.downloadsCount
        });
    } catch (error) {
        console.error("Track Resource Access Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// ========================================
// DELETE ACADEMIC RESOURCE
// ========================================
const deleteResource = async (req, res) => {
    try {
        const { id } = req.params;
        const resource = await Resource.findById(id);

        if (!resource || !resource.isActive) {
            return res.status(404).json({
                success: false,
                message: "Resource not found"
            });
        }

        const currentUserId = (req.user._id || req.user.id || "").toString();
        const isSystemAdmin = ["admin", "super_admin"].includes(req.user.role);
        const isOwnerFaculty =
            req.user.role === "faculty" &&
            resource.uploadedBy.toString() === currentUserId;

        if (!isSystemAdmin && !isOwnerFaculty) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this resource"
            });
        }

        resource.isActive = false;
        await resource.save();

        return res.status(200).json({
            success: true,
            message: "Resource removed successfully"
        });
    } catch (error) {
        console.error("Delete Resource Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting resource"
        });
    }
};

module.exports = {
    getAllResources,
    createResource,
    updateResource,
    trackResourceAccess,
    deleteResource
};