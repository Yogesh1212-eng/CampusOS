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
            required: [true, "Resource title is required"],
            trim: true
        },
        subjectName: {
            type: String,
            default: "General / All Subjects",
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
            enum: [
                "All Branches",
                "First Year (Common)",
                "CSE",
                "AI & ML",
                "IT",
                "ECE",
                "EE",
                "ME",
                "Civil",
                "MBA / MCA"
            ],
            default: "CSE"
        },
        semester: {
            type: String,
            enum: [
                "All",
                "1st Sem",
                "2nd Sem",
                "3rd Sem",
                "4th Sem",
                "5th Sem",
                "6th Sem",
                "7th Sem",
                "8th Sem"
            ],
            default: "All"
        },
        materialType: {
            type: String,
            enum: [
                "Lecture Notes",
                "AKTU PYQs / Quantum",
                "Lab Manual",
                "Syllabus",
                "Assignment & Question Bank",
                "Semester / Year Time Table",
                "Quiz Result",
                "CAT Result (Internal Sessional)",
                "PUT Marks"
            ],
            default: "Lecture Notes"
        },
        fileUrl: {
            type: String,
            required: [true, "File upload or resource URL is required"],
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
        isFeatured: {
            type: Boolean,
            default: false
        },
        downloadsCount: {
            type: Number,
            default: 0
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Resource", resourceSchema);