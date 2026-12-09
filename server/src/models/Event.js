const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Event title is required"],
            trim: true
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true
        },
        description: {
            type: String,
            required: [true, "Event description is required"],
            trim: true
        },
        category: {
            type: String,
            enum: [
                "Hackathon",
                "Workshop",
                "Tech Talk",
                "Cultural Fest",
                "Competition",
                "Sports",
                "Seminar",
                "Other"
            ],
            default: "Workshop"
        },
        bannerImage: {
            type: String,
            default: ""
        },
        club: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Club",
            required: [true, "Hosting club is required"]
        },
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        date: {
            type: Date,
            required: [true, "Event date is required"]
        },
        time: {
            type: String,
            required: [true, "Event time is required"],
            trim: true
        },
        venue: {
            type: String,
            required: [true, "Event venue is required"],
            trim: true
        },
        maxSeats: {
            type: Number,
            default: 0 // 0 means unlimited seats
        },
        registeredCount: {
            type: Number,
            default: 0
        },
        registrationDeadline: {
            type: Date,
            default: null
        },
        isRegistrationOpen: {
            type: Boolean,
            default: true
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

eventSchema.pre("save", function () {
    if (this.isModified("title") || !this.slug) {
        const baseSlug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
        this.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
});

module.exports = mongoose.model("Event", eventSchema);