/* GREEN CAMPUS NOTIFICATIONS */

const NOTIFICATION_KEY = "greenCampusNotifications";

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

function addNotification(role, message, recipient = "") {
    const notifications = getNotifications();

    notifications.unshift({
        id: "NOTIF-" + Date.now() + "-" +
            Math.random().toString(36).slice(2, 7),
        role,
        recipient,
        message,
        read: false,
        date: new Date().toLocaleString()
    });

    localStorage.setItem(
        NOTIFICATION_KEY,
        JSON.stringify(notifications)
    );
}

function currentNotificationUser() {
    try {
        return JSON.parse(
            localStorage.getItem("loggedInUser")
        );
    } catch {
        return null;
    }
}

function myNotifications() {
    const user = currentNotificationUser();
    if (!user) return [];

    return getNotifications().filter(n => {
        if (user.role === "Admin") {
            return n.role === "Admin";
        }

        if (user.role === "Worker") {
            return n.role === "Worker" &&
                n.recipient === user.team;
        }

        return n.role === "User" &&
            n.recipient === user.id;
    });
}

function createNotificationBell() {
    const user = currentNotificationUser();
    if (!user) return;

    const nav = document.querySelector("nav");
    if (!nav) return;

    const button = document.createElement("button");
    button.type = "button";
    button.id = "notificationBell";
    button.style.marginLeft = "12px";

    const panel = document.createElement("div");
    panel.id = "notificationPanel";
    panel.style.display = "none";
    panel.style.background = "white";
    panel.style.color = "#263b32";
    panel.style.padding = "15px";
    panel.style.borderRadius = "10px";
    panel.style.margin = "10px auto";
    panel.style.maxWidth = "450px";
    panel.style.textAlign = "left";

    function renderNotifications() {
        const notifications = myNotifications();
        const unread = notifications.filter(n => !n.read).length;

        button.textContent = "🔔 " + unread;
        panel.replaceChildren();

        if (!notifications.length) {
            panel.textContent = "No notifications yet.";
            return;
        }

        notifications.forEach(n => {
            const item = document.createElement("div");
            item.style.padding = "10px";
            item.style.borderBottom = "1px solid #ddd";

            const text = document.createElement("p");
            text.textContent = n.message;

            const date = document.createElement("small");
            date.textContent = n.date;

            item.appendChild(text);
            item.appendChild(date);

            if (!n.read) {
                const readButton = document.createElement("button");
                readButton.type = "button";
                readButton.textContent = "Mark Read";

                readButton.addEventListener("click", () => {
                    const all = getNotifications();

                    const target = all.find(x => x.id === n.id);
                    if (target) target.read = true;

                    localStorage.setItem(
                        NOTIFICATION_KEY,
                        JSON.stringify(all)
                    );

                    renderNotifications();
                });

                item.appendChild(readButton);
            }

            panel.appendChild(item);
        });
    }

    button.addEventListener("click", () => {
        panel.style.display =
            panel.style.display === "none" ? "block" : "none";

        renderNotifications();
    });

    nav.appendChild(button);
    nav.insertAdjacentElement("afterend", panel);

    renderNotifications();
}

document.addEventListener("DOMContentLoaded", createNotificationBell);
