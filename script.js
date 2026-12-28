/* GREEN CAMPUS - COMPLETE SCRIPT */

const USER_KEY = "greenCampusUsers";
const REPORT_KEY = "greenCampusReports";
const SESSION_KEY = "loggedInUser";

function readStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function getUsers() {
    return readStorage(USER_KEY);
}

function getReports() {
    return readStorage(REPORT_KEY);
}

function saveUsers(users) {
    localStorage.setItem(USER_KEY, JSON.stringify(users));
}

function saveReports(reports) {
    localStorage.setItem(REPORT_KEY, JSON.stringify(reports));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
        return null;
    }
}

function showMessage(element, text, color) {
    if (element) {
        element.textContent = text;
        element.style.color = color;
    }
}

// REGISTRATION

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    
