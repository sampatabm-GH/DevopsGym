
// IRONCORE FITNESS - ADMIN LOGIN

const API_URL = "http://localhost:3000/api/auth";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "SIGNING IN...";

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        if (!data.token || data.admin?.role !== "Admin") {
            throw new Error("Administrator access is required.");
        }

        // Store the access token for the dashboard.
        sessionStorage.setItem("ironcoreAdminToken", data.token);

        // Store basic Admin profile information.
        sessionStorage.setItem(
            "ironcoreAdmin",
            JSON.stringify(data.admin)
        );

        loginMessage.style.color = "#4ade80";
        loginMessage.textContent = "Login successful! Redirecting...";

        window.location.href = "dashboard.html";

    } catch (error) {

        loginMessage.style.color = "#ff6b6b";
        loginMessage.textContent = error.message;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "SIGN IN";

    }

});
