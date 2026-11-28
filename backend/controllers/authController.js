
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const JWT_ISSUER = "ironcore-fitness-api";
const JWT_AUDIENCE = "ironcore-admin";

// ADMIN LOGIN
exports.login = async (req, res) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = req.body.password;

        if (!email || typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find administrator in MySQL
        const [rows] = await db.execute(
            `SELECT admin_id, full_name, email,
                    password_hash, role, status
             FROM admins
             WHERE email = ?
             LIMIT 1`,
            [email]
        );

        if (rows.length === 0 || rows[0].status !== "Active") {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const admin = rows[0];

        // Compare entered password with stored hash
        const passwordMatch = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Verify JWT configuration
        if (!process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 64) {
            return res.status(500).json({
                message: "Authentication is not configured"
            });
        }

        // Generate signed JWT
        const token = jwt.sign(
            { role: admin.role },
            process.env.JWT_SECRET,
            {
                subject: String(admin.admin_id),
                expiresIn: process.env.JWT_EXPIRES_IN || "8h",
                issuer: JWT_ISSUER,
                audience: JWT_AUDIENCE,
                algorithm: "HS256"
            }
        );

        res.json({
            message: "Login successful",
            token,
            token_type: "Bearer",
            expires_in: process.env.JWT_EXPIRES_IN || "8h",
            admin: {
                id: admin.admin_id,
                full_name: admin.full_name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error.message);

        res.status(500).json({
            message: "Unable to process login"
        });
    }
};

// REGISTER ADMIN OR STAFF
// This function will be accessible only to an existing Admin.
exports.registerAdmin = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        const name = typeof full_name === "string"
            ? full_name.trim()
            : "";

        const normalizedEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";

        const role = req.body.role || "Staff";

        if (!name || name.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Valid name and email are required"
            });
        }

        const validPassword =
            typeof password === "string" &&
            password.length >= 12 &&
            Buffer.byteLength(password, "utf8") <= 72 &&
            /[a-z]/.test(password) &&
            /[A-Z]/.test(password) &&
            /\d/.test(password) &&
            /[^A-Za-z0-9]/.test(password);

        if (!validPassword) {
            return res.status(400).json({
                message: "Password must have at least 12 characters, including uppercase, lowercase, number and special character."
            });
        }

        if (!["Admin", "Staff"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        // Hash password before saving
        const passwordHash = await bcrypt.hash(password, 12);

        const [result] = await db.execute(
            `INSERT INTO admins
             (full_name, email, password_hash, role, status)
             VALUES (?, ?, ?, ?, 'Active')`,
            [name, normalizedEmail, passwordHash, role]
        );

        res.status(201).json({
            message: "Administrator account created",
            admin: {
                id: result.insertId,
                full_name: name,
                email: normalizedEmail,
                role
            }
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error("Admin registration error:", error.message);

        res.status(500).json({
            message: "Unable to create administrator account"
        });
    }
};

// GET CURRENT ADMIN PROFILE
exports.getMe = (req, res) => {
    res.json({
        admin: req.admin
    });
};
