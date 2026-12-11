const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
    {
        section: {
            type: String,
            default: "Study Materials",
            trim: true
        },
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true
        },
        subjectName: {
            type: String,
            default: "General Subject",
            trim: true
        },
        subjectCode: {
            type: String,
            default: "",
            trim: true,
            uppercase: true
        },
        examSession: {
            type: String,
            default: "",
            trim: true
        },
        branch: {
            type: String,
            default: "CSE",
            trim: true
        },
        semester: {
            type: String,
            default: "1st Sem",
            trim: true
        },
        materialType: {
            type: String,
            default: "Lecture Notes",
            trim: true
        },
        fileUrl: {
            type: String,
            required: [true, "File or Drive link is required"],
            trim: true
        },
        fileName: {
            type: String,
            default: "",
            trim: true
        },
        description: {
            type: String,
            default: "",
            trim: true
        },
        downloadsCount: {
            type: Number,
            default: 0
        },
        isFeatured: {
            type: Boolean,
            default: false
        },
        isActive: {
            type: Boolean,
            default: true
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);