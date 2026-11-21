
/* ==================================
   IRONCORE FITNESS - JAVASCRIPT
================================== */

// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);
});

// CLOSE MOBILE MENU AFTER CLICKING A LINK

document.querySelectorAll(".nav-links a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
    });
});


// MEMBERSHIP PLAN SELECTION

const planButtons = document.querySelectorAll(".select-plan");

planButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const selectedPlan = button.getAttribute("data-plan");

        alert(
            "Great choice! You selected the " +
            selectedPlan +
            " Membership Plan.\n\nPlease fill in the consultation form to continue."
        );

        // Scroll to contact form
        document.getElementById("contact").scrollIntoView({
            behavior: "smooth"
        });

        // Select membership interest
        document.getElementById("interest").value = "Membership Plans";

    });

});


// CONTACT FORM VALIDATION

const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

contactForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Get form values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const interest = document.getElementById("interest").value;

    // Validate required fields
    if (!name || !email || !phone || !interest) {

        formMessage.textContent = "Please complete all required fields.";
        formMessage.style.color = "#ff5a1f";

        return;
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

        formMessage.textContent = "Please enter a valid email address.";
        formMessage.style.color = "#ff5a1f";

        return;
    }

    // Display success message
    formMessage.textContent =
        "Thank you, " + name +
        "! Your details have been captured successfully. Our team will contact you.";

    formMessage.style.color = "#4ade80";

    // Reset form
    contactForm.reset();

});


// SIMPLE SCROLL REVEAL EFFECT

const revealElements = document.querySelectorAll(
    ".about-content, .about-image, .program-card, .trainer-card, .price-card"
);

const observer = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.15
});

revealElements.forEach(function (element) {

    element.classList.add("reveal");

    observer.observe(element);

});


// CURRENT YEAR IN FOOTER

const copyrightText = document.querySelector(".copyright p");

copyrightText.textContent =
    "© " + new Date().getFullYear() +
    " IRONCORE FITNESS. All Rights Reserved.";

console.log("IRONCORE FITNESS website loaded successfully!");
