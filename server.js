const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Green Campus Backend is Running 🌿"
    });
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        project: "Green Campus",
        message: "Backend connected successfully!"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Green Campus Server is Healthy"
    });
});

// Handle Unknown Routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🌿 Green Campus Backend running on port ${PORT}`);
});
