const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
    {
        section: {
            type: String,
            enum: ["Study Materials", "Time Table", "Results & Marks"],
            default: "Study Materials"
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
        branch: {
            type: String,
            default: "CSE",
            trim: true
        },
        semester: {
            type: String,
            default: "All",
            trim: true
        },
        materialType: {
            type: String,
            enum: [
                "Lecture Notes",
                "AKTU PYQs",
                "Quantum",
                "AKTU PYQs / Quantum",
                "Lab Manual",
                "Syllabus",
                "Assignment & Question Bank",
                "Semester / Year Time Table",
                "Quiz Result",
                "CATE/CAPE Result (Internal Sessional)",
                "PUT Marks"
            ],
            default: "Lecture Notes"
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