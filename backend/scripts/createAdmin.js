
const readline = require("readline");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

function ask(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise(resolve => {
        rl.question(question, answer => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

// Read password without displaying it
function askHidden(question) {
    return new Promise((resolve, reject) => {
        const stdin = process.stdin;

        if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
            reject(new Error("Please run this script in an interactive PowerShell terminal."));
            return;
        }

        process.stdout.write(question);

        let value = "";

        function cleanup() {
            stdin.removeListener("data", onData);
            stdin.setRawMode(false);
            stdin.pause();
        }

        function onData(data) {
            const key = data.toString("utf8");

            if (key === "\u0003") {
                cleanup();
                reject(new Error("Operation cancelled."));
                return;
            }

            if (key === "\r" || key === "\n") {
                cleanup();
                process.stdout.write("\n");
                resolve(value);
                return;
            }

            if (key === "\u007f" || key === "\b") {
                value = value.slice(0, -1);
                return;
            }

            if (key >= " ") {
                value += key;
            }
        }

        stdin.setRawMode(true);
        stdin.resume();
        stdin.on("data", onData);
    });
}

async function main() {
    // Allow first administrator only
    const [countRows] = await db.execute(
        "SELECT COUNT(*) AS total FROM admins"
    );

    if (Number(countRows[0].total) > 0) {
        throw new Error(
            "An administrator already exists. Use the protected registration API for additional accounts."
        );
    }

    const fullName = await ask("Admin full name: ");
    const email = (await ask("Admin email: ")).toLowerCase();

    const password = await askHidden("Admin password: ");
    const confirmPassword = await askHidden("Confirm password: ");

    if (!fullName || fullName.length > 100) {
        throw new Error("Enter a valid name.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Enter a valid email address.");
    }

    const validPassword =
        password.length >= 12 &&
        Buffer.byteLength(password, "utf8") <= 72 &&
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /\d/.test(password) &&
        /[^A-Za-z0-9]/.test(password);

    if (!validPassword) {
        throw new Error(
            "Password must be at least 12 characters, with uppercase, lowercase, number and special character. Maximum 72 UTF-8 bytes."
        );
    }

    if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
    }

    // Hash password before saving
    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
        `INSERT INTO admins
         (full_name, email, password_hash, role, status)
         VALUES (?, ?, ?, 'Admin', 'Active')`,
        [fullName, email, passwordHash]
    );

    console.log("\nAdministrator created successfully!");
    console.log("Admin ID:", result.insertId);
    console.log("Email:", email);
    console.log("Role: Admin");
    console.log("Password stored as a bcrypt hash.");
}

main()
    .catch(error => {
        console.error("\nSetup error:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        try {
            await db.end();
        } catch (error) {
            // Ignore cleanup errors.
        }
    });
