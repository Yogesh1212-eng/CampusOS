const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Notice title is required"],
            trim: true
        },
        content: {
            type: String,
            required: [true, "Notice description/content is required"],
            trim: true
        },
        category: {
            type: String,
            enum: [
                "Exam & AKTU",
                "Academic",
                "Placement",
                "Events & Cultural",
                "Hostel & Admin",
                "General"
            ],
            default: "General"
        },
        targetAudience: {
            type: String,
            enum: ["All", "Students", "Faculty"],
            default: "All"
        },
        isPinned: {
            type: Boolean,
            default: false
        },
        attachmentUrl: {
            type: String,
            default: "",
            trim: true
        },
        postedBy: {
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

module.exports = mongoose.model("Notice", noticeSchema);