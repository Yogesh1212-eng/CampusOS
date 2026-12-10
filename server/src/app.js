const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");

const app = express();

const clubRoutes = require("./routes/clubRoutes");
const eventRoutes = require("./routes/eventRoutes");
const noticeRoutes = require("./routes/noticeRoutes");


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

module.exports = app;