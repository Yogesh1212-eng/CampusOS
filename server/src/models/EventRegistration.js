const mongoose = require("mongoose");

const eventRegistrationSchema = new mongoose.Schema(
    {
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        ticketCode: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        qrDataUrl: {
            type: String,
            required: true
        },
        studentDetails: {
            rollNumber: { type: String, default: "", trim: true },
            branch: { type: String, default: "", trim: true },
            year: { type: String, default: "", trim: true },
            phone: { type: String, default: "", trim: true }
        },
        status: {
            type: String,
            enum: ["registered", "checked_in", "cancelled"],
            default: "registered"
        },
        checkedInAt: {
            type: Date,
            default: null
        },
        checkedInBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate registration for the same event by the same user
eventRegistrationSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("EventRegistration", eventRegistrationSchema);