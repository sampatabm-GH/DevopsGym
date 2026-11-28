
const express = require("express");
const router = express.Router();

const {
    login,
    registerAdmin,
    getMe
} = require("../controllers/authController");

const {
    authenticateToken,
    requireRole
} = require("../middleware/authMiddleware");

// Public login
router.post("/login", login);

// Protected administrator profile
router.get("/me", authenticateToken, getMe);

// Only an existing Admin can create Admin or Staff accounts
router.post(
    "/register",
    authenticateToken,
    requireRole("Admin"),
    registerAdmin
);

module.exports = router;
