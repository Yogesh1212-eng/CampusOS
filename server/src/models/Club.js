const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Club name is required"],
            unique: true,
            trim: true
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true
        },
        tagline: {
            type: String,
            default: "",
            trim: true
        },
        description: {
            type: String,
            required: [true, "Club description is required"],
            trim: true
        },
        category: {
            type: String,
            enum: [
                "Technical",
                "Developer Community",
                "Cultural",
                "Drama & Theatre",
                "Music & Dance",
                "Fashion & Beauty",
                "Sports",
                "Literary",
                "Social & E-Cell",
                "Other"
            ],
            default: "Technical"
        },
        logo: {
            type: String,
            default: ""
        },
        coverImage: {
            type: String,
            default: ""
        },
        clubAdmin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        clubLeader: {
            name: { type: String, default: "", trim: true },
            roleTitle: { type: String, default: "President / Lead", trim: true },
            email: { type: String, default: "", trim: true },
            phone: { type: String, default: "", trim: true }
        },
        teamMembers: [
            {
                name: { type: String, required: true, trim: true },
                position: { type: String, required: true, trim: true },
                phone: { type: String, default: "", trim: true },
                avatar: { type: String, default: "" }
            }
        ],
        pastEvents: [
            {
                title: { type: String, required: true, trim: true },
                date: { type: String, default: "", trim: true },
                description: { type: String, default: "", trim: true },
                photos: [{ type: String }]
            }
        ],
        recruitment: {
            isOpen: { type: Boolean, default: false },
            title: { type: String, default: "", trim: true },
            description: { type: String, default: "", trim: true },
            applyLink: { type: String, default: "", trim: true },
            deadline: { type: Date, default: null }
        },
        achievements: [
            {
                title: { type: String, required: true, trim: true },
                year: { type: String, default: "" },
                description: { type: String, default: "" }
            }
        ],
        gallery: [
            {
                type: {
                    type: String,
                    enum: ["image", "video"],
                    default: "image"
                },
                url: { type: String, required: true },
                caption: { type: String, default: "" }
            }
        ],
        socialLinks: {
            instagram: { type: String, default: "" },
            linkedin: { type: String, default: "" },
            github: { type: String, default: "" },
            website: { type: String, default: "" },
            youtube: { type: String, default: "" }
        },
        stats: {
            membersCount: { type: Number, default: 0 },
            eventsHosted: { type: Number, default: 0 }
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

clubSchema.pre("save", function () {
    if (this.isModified("name") || !this.slug) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
    }
});

module.exports = mongoose.model("Club", clubSchema);