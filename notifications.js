/* =====================================
   GREEN CAMPUS NOTIFICATION SYSTEM
===================================== */

const NOTIFICATION_KEY = "greenCampusNotifications";

// GET NOTIFICATIONS

function getNotifications() {
    try {
        const data = JSON.parse(
            localStorage.getItem(NOTIFICATION_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

// SAVE NOTIFICATIONS

function saveNotifications(notifications) {
    localStorage.setItem(
        NOTIFICATION_KEY,
        JSON.stringify(notifications)
    );
}

// ADD NOTIFICATION

function addNotification(role, message, recipient = "") {
    const notifications = getNotifications();

    notifications.unshift({
        id: "NOTIF-" + Date.now() + "-" +
            Math.random().toString(36).slice(2, 8),
        role: role,
        recipient: recipient,
        message: message,
        read: false,
        date: new Date().toLocaleString()
    });

    try {
        saveNotifications(notifications);
        updateNotificationBell();
    } catch (error) {
        console.error("Notification could not be saved.", error);
    }
}

// CURRENT USER

function getNotificationUser() {
    try {
        return JSON.parse(
            localStorage.getItem("loggedInUser")
        );
    } catch {
        return null;
    }
}

// FILTER NOTIFICATIONS

function getMyNotifications() {
    const user = getNotificationUser();

    if (!user) return [];

    return getNotifications().filter(notification => {

        if (user.role === "Admin") {
            return notification.role === "Admin";
        }

        if (user.role === "Worker") {
            return (
                notification.role === "Worker" &&
                notification.recipient === user.team
            );
        }

        return (
            notification.role === "User" &&
            notification.recipient === user.id
        );
    });
}

// CREATE NOTIFICATION BELL

function createNotificationBell() {
    const user = getNotificationUser();

    if (!user) return;

    const nav = document.querySelector("nav");

    if (!nav || document.getElementById("notificationBell")) {
        return;
    }

    const bell = document.createElement("button");

    bell.type = "button";
    bell.id = "notificationBell";
    bell.textContent = "🔔 Notifications";

    const panel = document.createElement("section");

    panel.id = "notificationPanel";
    panel.hidden = true;

    panel.style.background = "#ffffff";
    panel.style.padding = "20px";
    panel.style.margin = "15px auto";
    panel.style.maxWidth = "550px";
    panel.style.borderRadius = "12px";
    panel.style.boxShadow = "0 4px 15px rgba(0,0,0,0.1)";

    bell.addEventListener("click", function () {
        panel.hidden = !panel.hidden;

        if (!panel.hidden) {
            displayNotifications();
        }
    });

    nav.appendChild(bell);
    nav.insertAdjacentElement("afterend", panel);

    updateNotificationBell();
}

// UPDATE BELL COUNT

function updateNotificationBell() {
    const bell = document.getElementById("notificationBell");

    if (!bell) return;

    const unread = getMyNotifications().filter(
        notification => !notification.read
    ).length;

    bell.textContent = "🔔 Notifications (" + unread + ")";
}

// DISPLAY NOTIFICATIONS

function displayNotifications() {
    const panel = document.getElementById("notificationPanel");

    if (!panel) return;

    const notifications = getMyNotifications();

    panel.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "🔔 My Notifications";

    panel.appendChild(heading);

    if (notifications.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No notifications yet.";

        panel.appendChild(empty);
        return;
    }

    notifications.forEach(notification => {

        const item = document.createElement("div");

        item.style.padding = "15px";
        item.style.margin = "10px 0";
        item.style.borderRadius = "10px";
        item.style.background = notification.read
            ? "#f5f5f5"
            : "#e8f7ec";

        const text = document.createElement("p");
        text.textContent = notification.message;

        const date = document.createElement("small");
        date.textContent = notification.date;

        item.appendChild(text);
        item.appendChild(date);

        if (!notification.read) {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = "Mark as Read";

            button.addEventListener("click", function () {
                markNotificationRead(notification.id);
            });

            item.appendChild(document.createElement("br"));
            item.appendChild(button);
        }

        panel.appendChild(item);
    });
}

// MARK NOTIFICATION AS READ

function markNotificationRead(id) {
    const notifications = getNotifications();

    const notification = notifications.find(
        item => item.id === id
    );

    if (!notification) return;

    notification.read = true;

    try {
        saveNotifications(notifications);

        updateNotificationBell();
        displayNotifications();
    } catch (error) {
        console.error("Unable to update notification.", error);
    }
}

// INITIALIZE

document.addEventListener("DOMContentLoaded", function () {
    createNotificationBell();
});
