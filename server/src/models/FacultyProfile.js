const mongoose = require("mongoose");

const facultyProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        photoUrl: {
            type: String,
            default: "",
            trim: true
        },
        designation: {
            type: String,
            default: "Assistant Professor",
            trim: true
        },
        department: {
            type: String,
            enum: [
                "Administration & Leadership",
                "Computer Science & Engineering (CSE)",
                "AI & Machine Learning",
                "Information Technology (IT)",
                "Electronics & Communication (ECE)",
                "Electrical Engineering (EE)",
                "Mechanical Engineering (ME)",
                "Civil Engineering",
                "Applied Sciences & Humanities",
                "Management & Computer Applications"
            ],
            default: "Computer Science & Engineering (CSE)"
        },
        subjectsTaught: {
            type: String,
            default: "Data Structures, Algorithms & Core Engineering",
            trim: true
        },
        timing: {
            type: String,
            default: "09:00 AM – 05:00 PM",
            trim: true
        },
        cabinLocation: {
            type: String,
            default: "BBDNIIT 3rd Floor, Right Wing",
            trim: true
        },
        experience: {
            type: String,
            default: "5+ Years Experience",
            trim: true
        },
        isAvailableForMentoring: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("FacultyProfile", facultyProfileSchema);