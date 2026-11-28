
const express = require("express");
const router = express.Router();

const db = require("../config/db");

const {
    authenticateToken,
    requireRole
} = require("../middleware/authMiddleware");

// GET Dashboard KPI Summary
router.get(
    "/summary",
    authenticateToken,
    requireRole("Admin"),
    async (req, res) => {

        try {

            const [
                [members],
                [activeMemberships],
                [enquiries],
                [pendingPayments]
            ] = await Promise.all([

                db.query(`
                    SELECT COUNT(*) AS total
                    FROM members
                `),

                db.query(`
                    SELECT COUNT(*) AS total
                    FROM memberships
                    WHERE membership_status = 'Active'
                `),

                db.query(`
                    SELECT COUNT(*) AS total
                    FROM enquiries
                `),

                db.query(`
                    SELECT COUNT(*) AS total
                    FROM memberships
                    WHERE payment_status = 'Pending'
                `)

            ]);

            res.json({
                status: "Success",
                data: {
                    totalMembers: Number(members[0].total),
                    activeMemberships: Number(activeMemberships[0].total),
                    totalEnquiries: Number(enquiries[0].total),
                    pendingPayments: Number(pendingPayments[0].total)
                }
            });

        } catch (error) {

            console.error("Dashboard API error:", error.message);

            res.status(500).json({
                status: "Error",
                message: "Unable to retrieve dashboard summary"
            });

        }
    }
);

module.exports = router;
