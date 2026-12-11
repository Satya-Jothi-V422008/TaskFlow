
/* ========================================
   TASKFLOW - SETTINGS
   ======================================== */


/* ========================================
   LOAD USER PROFILE
   ======================================== */

async function loadUserProfile() {

    try {

        const response = await TaskFlowAPI.UserAPI.getProfile();

        document.getElementById("profileName").value =
            response.name || "";

        document.getElementById("profileEmail").value =
            response.email || "";

    } catch (error) {

        console.error("Unable to load profile:", error);

        showSettingsMessage(
            "profileMessage",
            error.message || "Unable to load profile.",
            "error"
        );

    }

}


/* ========================================
   DISPLAY SETTINGS MESSAGE
   ======================================== */

function showSettingsMessage(elementId, message, type) {

    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.textContent = message;

    element.className =
        type === "success"
            ? "settings-message settings-success"
            : "settings-message settings-error";

}


/* ========================================
   UPDATE PROFILE
   ======================================== */

async function updateProfile(event) {

    event.preventDefault();

    const name = document.getElementById("profileName")
        .value.trim();

    const email = document.getElementById("profileEmail")
        .value.trim();

    if (!name || !email) {

        showSettingsMessage(
            "profileMessage",
            "Please fill in all profile fields.",
            "error"
        );

        return;

    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

        showSettingsMessage(
            "profileMessage",
            "Please enter a valid email address.",
            "error"
        );

        return;

    }

    try {

        await TaskFlowAPI.UserAPI.updateProfile({
            name: name,
            email: email
        });

        showSettingsMessage(
            "profileMessage",
            "Profile updated successfully!",
            "success"
        );

    } catch (error) {

        showSettingsMessage(
            "profileMessage",
            error.message || "Unable to update profile.",
            "error"
        );

    }

}


/* ========================================
   CHANGE PASSWORD
   ======================================== */

async function changePassword(event) {

    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmNewPassword").value;

    if (!currentPassword || !newPassword || !confirmPassword) {

        showSettingsMessage(
            "passwordMessage",
            "Please fill in all password fields.",
            "error"
        );

        return;

    }

    if (newPassword.length < 8) {

        showSettingsMessage(
            "passwordMessage",
            "New password must contain at least 8 characters.",
            "error"
        );

        return;

    }

    if (newPassword !== confirmPassword) {

        showSettingsMessage(
            "passwordMessage",
            "New passwords do not match.",
            "error"
        );

        return;

    }

    try {

        await TaskFlowAPI.UserAPI.changePassword({
            currentPassword: currentPassword,
            newPassword: newPassword
        });

        document.getElementById("passwordForm").reset();

        showSettingsMessage(
            "passwordMessage",
            "Password changed successfully!",
            "success"
        );

    } catch (error) {

        showSettingsMessage(
            "passwordMessage",
            error.message || "Unable to change password.",
            "error"
        );

    }

}


/* ========================================
   LOGOUT
   ======================================== */

async function logoutFromSettings() {

    const confirmed = confirm("Are you sure you want to log out?");

    if (!confirmed) {
        return;
    }

    try {

        await TaskFlowAPI.AuthAPI.logout();

    } catch (error) {

        console.error("Logout error:", error);

        AuthToken.clear();

    }

    window.location.href = "login.html";

}


/* ========================================
   EVENT LISTENERS
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (typeof requireLogin === "function") {
        requireLogin();
    }

    document.getElementById("profileForm")
        ?.addEventListener("submit", updateProfile);

    document.getElementById("passwordForm")
        ?.addEventListener("submit", changePassword);

    document.getElementById("logoutButtonSettings")
        ?.addEventListener("click", logoutFromSettings);

    document.getElementById("logoutButton")
        ?.addEventListener("click", logoutFromSettings);

    loadUserProfile();

});
