const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");

const app = express();

const clubRoutes = require("./routes/clubRoutes");
const eventRoutes = require("./routes/eventRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const path = require("path");
const facultyRoutes = require("./routes/facultyRoutes");


app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CampusOS API is running"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/faculty", facultyRoutes);


module.exports = app;