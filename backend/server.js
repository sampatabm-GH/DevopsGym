
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const {
    authenticateToken,
    requireRole
} = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication APIs
app.use("/api/auth", authRoutes);

// Dashboard APIs
app.use("/api/dashboard", dashboardRoutes);

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to IRONCORE FITNESS API"
    });
});

// Database health check
app.get("/api/health", async (req, res) => {

    try {

        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.json({
            status: "Success",
            message: "Backend connected to MySQL",
            database: rows[0].database_name
        });

    } catch (error) {

        console.error("Database connection error:", error.message);

        res.status(500).json({
            status: "Error",
            message: "Database connection failed"
        });

    }
});

// Get all members with membership details
// Admin authentication required
app.get(
    "/api/members",
    authenticateToken,
    requireRole("Admin"),
    async (req, res) => {

        try {

            const [rows] = await db.query(`
                SELECT
                    m.member_id,
                    m.name,
                    m.email,
                    m.phone,
                    m.status,
                    ms.plan,
                    ms.monthly_price,
                    ms.payment_status,
                    ms.membership_status
                FROM members m
                LEFT JOIN memberships ms
                    ON m.member_id = ms.member_id
                ORDER BY m.member_id
            `);

            res.json(rows);

        } catch (error) {

            console.error("Members API error:", error.message);

            res.status(500).json({
                status: "Error",
                message: "Unable to retrieve members"
            });

        }
    }
);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `IRONCORE FITNESS API running at http://localhost:${PORT}`
    );
});
