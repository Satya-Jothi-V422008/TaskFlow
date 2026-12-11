
/* ========================================
   TASKFLOW - AUTHENTICATION LOGIC
   ======================================== */


/* ========================================
   DISPLAY MESSAGES
   ======================================== */

function showAuthMessage(message, type = "error") {

    const errorElement = document.getElementById("authError");
    const successElement = document.getElementById("authSuccess");

    if (errorElement) {
        errorElement.style.display = "none";
    }

    if (successElement) {
        successElement.style.display = "none";
    }

    const target =
        type === "success" ? successElement : errorElement;

    if (target) {
        target.textContent = message;
        target.style.display = "block";
    } else {
        alert(message);
    }
}


/* ========================================
   LOGIN
   ======================================== */

async function handleLogin(event) {

    event.preventDefault();

    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    if (!email || !password) {
        showAuthMessage("Please enter your email and password.");
        return;
    }

    const button = document.getElementById("loginButton");

    try {

        if (button) {
            button.disabled = true;
            button.textContent = "Logging in...";
        }

        const response = await TaskFlowAPI.AuthAPI.login({
            email,
            password
        });

        if (!response || !response.token) {
            throw new Error("The server did not return an authentication token.");
        }

        window.location.href = "index.html";

    } catch (error) {

        showAuthMessage(
            error.message || "Login failed. Please try again."
        );

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "Login";
        }

    }

}


/* ========================================
   REGISTRATION
   ======================================== */

async function handleRegister(event) {

    event.preventDefault();

    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;
    const confirmPassword =
        document.getElementById("confirmPassword")?.value;

    if (!name || !email || !password || !confirmPassword) {
        showAuthMessage("Please fill in all fields.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showAuthMessage("Please enter a valid email address.");
        return;
    }

    if (password.length < 8) {
        showAuthMessage("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showAuthMessage("Passwords do not match.");
        return;
    }

    const button = document.getElementById("registerButton");

    try {

        if (button) {
            button.disabled = true;
            button.textContent = "Creating account...";
        }

        await TaskFlowAPI.AuthAPI.register({
            name,
            email,
            password
        });

        showAuthMessage(
            "Account created successfully! Please log in.",
            "success"
        );

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);

    } catch (error) {

        showAuthMessage(
            error.message || "Registration failed. Please try again."
        );

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "Create Account";
        }

    }

}


/* ========================================
   LOGOUT
   ======================================== */

async function handleLogout() {

    try {

        await TaskFlowAPI.AuthAPI.logout();

    } catch (error) {

        console.error("Logout error:", error);

        TaskFlowAPI.AuthToken.clear();

    }

    window.location.href = "login.html";

}


/* ========================================
   PROTECT AUTHENTICATED PAGES
   ======================================== */

function requireLogin() {

    if (!TaskFlowAPI.AuthToken.isLoggedIn()) {
        window.location.href = "login.html";
    }

}


/* ========================================
   REDIRECT ALREADY LOGGED-IN USERS
   ======================================== */

function redirectIfLoggedIn() {

    if (TaskFlowAPI.AuthToken.isLoggedIn()) {
        window.location.href = "index.html";
    }

}


/* ========================================
   AUTOMATIC PAGE PROTECTION
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const currentPage =
        window.location.pathname.split("/").pop().toLowerCase();

    const publicPages = [
        "login.html",
        "register.html"
    ];

    const protectedPages = [
        "index.html",
        "tasks.html",
        "projects.html",
        "calendar.html",
        "settings.html",
        "help.html"
    ];

    if (publicPages.includes(currentPage)) {
        redirectIfLoggedIn();
    }

    if (protectedPages.includes(currentPage)) {
        requireLogin();
    }

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const logoutButton = document.getElementById("logoutButton");

    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener("submit", handleRegister);
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", handleLogout);
    }

});
