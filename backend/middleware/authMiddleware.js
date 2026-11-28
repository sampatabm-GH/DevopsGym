
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const JWT_ISSUER = "ironcore-fitness-api";
const JWT_AUDIENCE = "ironcore-admin";

// Verify administrator authentication
async function authenticateToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token required"
        });
    }

    if (!process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 64) {
        return res.status(500).json({
            message: "Authentication is not configured"
        });
    }

    const token = authHeader.slice(7);

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"],
            issuer: JWT_ISSUER,
            audience: JWT_AUDIENCE
        });

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    const adminId = Number(decoded.sub);

    if (!Number.isSafeInteger(adminId) || adminId <= 0) {
        return res.status(401).json({
            message: "Invalid authentication token"
        });
    }

    try {
        // Verify that the administrator still exists and is active
        const [rows] = await db.execute(
            `SELECT admin_id, full_name, email, role, status
             FROM admins
             WHERE admin_id = ?
             LIMIT 1`,
            [adminId]
        );

        if (rows.length === 0 || rows[0].status !== "Active") {
            return res.status(401).json({
                message: "Administrator account is inactive"
            });
        }

        req.admin = {
            admin_id: rows[0].admin_id,
            full_name: rows[0].full_name,
            email: rows[0].email,
            role: rows[0].role
        };

        next();

    } catch (error) {
        console.error("Authentication database error:", error.message);

        return res.status(500).json({
            message: "Unable to verify administrator"
        });
    }
}

// Check administrator role
function requireRole(...allowedRoles) {

    return (req, res, next) => {

        if (!req.admin ||
            !allowedRoles.includes(req.admin.role)) {

            return res.status(403).json({
                message: "You do not have permission to access this resource"
            });
        }

        next();
    };
}

module.exports = {
    authenticateToken,
    requireRole
};
