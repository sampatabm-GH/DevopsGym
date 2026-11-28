
// IRONCORE FITNESS - ADMIN DASHBOARD

const API_URL = "http://localhost:3000/api";

const token = sessionStorage.getItem("ironcoreAdminToken");

const adminNameElement = document.getElementById("adminName");
const logoutButton = document.getElementById("logoutButton");

// Redirect if no login token exists.
if (!token) {
    window.location.replace("login.html");
} else {
    verifyAdmin();
}

// Verify Admin authentication.
async function verifyAdmin() {

    try {

        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || data.admin?.role !== "Admin") {
            throw new Error("Session expired or Admin access denied.");
        }

        adminNameElement.textContent =
            `Welcome, ${data.admin.full_name}`;

        // Load live Dashboard figures after authentication.
        await loadDashboardSummary();

    } catch (error) {

        sessionStorage.removeItem("ironcoreAdminToken");
        sessionStorage.removeItem("ironcoreAdmin");

        alert(error.message);
        window.location.replace("login.html");

    }
}

// Retrieve live figures from MySQL.
async function loadDashboardSummary() {

    try {

        const response = await fetch(`${API_URL}/dashboard/summary`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load dashboard.");
        }

        const summary = result.data;

        document.getElementById("totalMembers").textContent =
            summary.totalMembers;

        document.getElementById("activeMemberships").textContent =
            summary.activeMemberships;

        document.getElementById("totalEnquiries").textContent =
            summary.totalEnquiries;

        document.getElementById("pendingPayments").textContent =
            summary.pendingPayments;

    } catch (error) {

        console.error("Dashboard summary error:", error.message);

        document.getElementById("totalMembers").textContent = "Error";
        document.getElementById("activeMemberships").textContent = "Error";
        document.getElementById("totalEnquiries").textContent = "Error";
        document.getElementById("pendingPayments").textContent = "Error";

    }
}

// Logout functionality.
logoutButton.addEventListener("click", function () {

    sessionStorage.removeItem("ironcoreAdminToken");
    sessionStorage.removeItem("ironcoreAdmin");

    window.location.replace("login.html");

});
