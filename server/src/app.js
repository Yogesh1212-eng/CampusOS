const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./routes/authRoutes");
const clubRoutes = require("./routes/clubRoutes");
const eventRoutes = require("./routes/eventRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const facultyRoutes = require("./routes/facultyRoutes");

const app = express();

// Ensure upload directories exist on fresh cloud deployments (Render)
fs.mkdirSync(path.join(__dirname, "../uploads/academics"), { recursive: true });
fs.mkdirSync(path.join(__dirname, "../uploads/faculty"), { recursive: true });

app.use(
    cors({
        origin: true,
        credentials: true
    })
);
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Health check endpoints
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CampusOS API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Core API routes
app.use("/api/auth", authRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/faculty", facultyRoutes);

module.exports = app;