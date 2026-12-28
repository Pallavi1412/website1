
/* =====================================
   GREEN CAMPUS - MAIN JAVASCRIPT
===================================== */

const USER_KEY = "greenCampusUsers";
const REPORT_KEY = "greenCampusReports";
const SESSION_KEY = "loggedInUser";

// Demonstration administrator credentials
const ADMIN_EMAIL = "admin@greencampus.com";
const ADMIN_PASSWORD = "Admin@123";


/* =====================================
   STORAGE FUNCTIONS
===================================== */

function readStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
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
    } catch (error) {
        return null;
    }
}

function showMessage(element, message, color) {
    if (element) {
        element.textContent = message;
        element.style.color = color;
    }
}


/* =====================================
   STUDENT / STAFF REGISTRATION
===================================== */

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const department = document.getElementById("regDepartment").value;
    const role = document.getElementById("regRole").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("registerMessage");

    if (!name || !email || !department || !role || !password) {
        showMessage(message, "Please fill in all fields.", "red");
        return;
    }

    if (password.length < 8) {
        showMessage(message, "Password must contain at least 8 characters.", "red");
        return;
    }

    if (password !== confirmPassword) {
        showMessage(message, "Passwords do not match!", "red");
        return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email)) {
        showMessage(message, "This email is already registered!", "red");
        return;
    }

    users.push({
        id: "USER-" + Date.now(),
        name: name,
        email: email,
        department: department,
        role: role,
        password: password
    });

    try {
        saveUsers(users);

        showMessage(
            message,
            "Registration successful! Please login.",
            "green"
        );

        document.getElementById("registerForm").reset();

    } catch (error) {
        showMessage(message, "Unable to save account.", "red");
    }
}


/* =====================================
   USER LOGIN
===================================== */

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");

    const users = getUsers();

    const user = users.find(
        account =>
            account.email === email &&
            account.password === password &&
            ["Student", "Staff"].includes(account.role)
    );

    if (!user) {
        showMessage(message, "Invalid email or password!", "red");
        return;
    }

    try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            department: user.department,
            role: user.role
        }));

        window.location.href = "student-dashboard.html";

    } catch (error) {
        showMessage(message, "Unable to start login session.", "red");
    }
}


/* =====================================
   ADMIN LOGIN
===================================== */

function adminLogin(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const password = document.getElementById("adminPassword").value;

    const message = document.getElementById("adminLoginMessage");

    if (
        email === ADMIN_EMAIL &&
        password === ADMIN_PASSWORD
    ) {
        try {
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                id: "ADMIN-001",
                name: "Administrator",
                email: ADMIN_EMAIL,
                role: "Admin"
            }));

            window.location.href = "admin-dashboard.html";

        } catch (error) {
            showMessage(message, "Unable to start admin session.", "red");
        }

    } else {
        showMessage(message, "Invalid administrator credentials!", "red");
    }
}


/* =====================================
   ACCESS CONTROL
===================================== */

function requireUser() {
    const user = getCurrentUser();

    if (!user || !["Student", "Staff"].includes(user.role)) {
        window.location.href = "login.html";
        return null;
    }

    return user;
}

function requireAdmin() {
    const user = getCurrentUser();

    if (!user || user.role !== "Admin") {
        window.location.href = "admin-login.html";
        return null;
    }

    return user;
}

function checkUserAccess() {
    return requireUser();
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
}


/* =====================================
   SUBMIT COMPLAINT
===================================== */

function submitComplaint(event) {
    event.preventDefault();

    const user = requireUser();

    if (!user) return;

    const category = document.getElementById("complaintCategory").value;
    const location = document.getElementById("complaintLocation").value.trim();
    const description = document.getElementById("complaintDescription").value.trim();

    const message = document.getElementById("complaintMessage");

    if (!category || !location || !description) {
        showMessage(message, "Please fill in all fields.", "red");
        return;
    }

    const reports = getReports();

    const complaint = {
        id: "GC-" + Date.now(),
        userId: user.id,
        studentName: user.name,
        studentEmail: user.email,
        department: user.department || "",
        category: category,
        location: location,
        description: description,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    try {
        reports.push(complaint);
        saveReports(reports);

        showMessage(
            message,
            "Complaint submitted successfully! Thank you.",
            "green"
        );

        document.getElementById("complaintForm").reset();

    } catch (error) {
        showMessage(message, "Unable to save complaint.", "red");
    }
}


/* =====================================
   STUDENT DASHBOARD
===================================== */

function loadStudentDashboard() {
    const user = requireUser();

    if (!user) return;

    const reports = getReports().filter(
        report => report.userId === user.id
    );

    document.getElementById("studentWelcome").textContent =
        "Welcome, " + user.name + "!";

    document.getElementById("studentDetails").textContent =
        user.email + " | " + user.role +
        (user.department ? " | " + user.department : "");

    document.getElementById("studentTotal").textContent =
        reports.length;

    document.getElementById("studentPending").textContent =
        reports.filter(r => r.status === "Pending").length;

    document.getElementById("studentProgress").textContent =
        reports.filter(r => r.status === "In Progress").length;

    document.getElementById("studentResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    const list = document.getElementById("studentComplaintList");

    list.replaceChildren();

    if (reports.length === 0) {
        const p = document.createElement("p");
        p.textContent = "You have not submitted any complaints yet.";
        list.appendChild(p);
        return;
    }

    reports.slice().reverse().forEach(report => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        const details = [
            ["Complaint ID", report.id],
            ["Category", report.category],
            ["Location", report.location],
            ["Description", report.description],
            ["Date", report.date],
            ["Status", report.status]
        ];

        details.forEach(([label, value]) => {
            const p = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = label + ": ";
            p.appendChild(strong);
            p.appendChild(document.createTextNode(value || ""));

            card.appendChild(p);
        });

        list.appendChild(card);
    });
}


/* =====================================
   ADMIN DASHBOARD
===================================== */

function loadAdminDashboard() {
    const admin = requireAdmin();

    if (!admin) return;

    const reports = getReports();

    document.getElementById("adminTotal").textContent =
        reports.length;

    document.getElementById("adminPending").textContent =
        reports.filter(r => r.status === "Pending").length;

    document.getElementById("adminProgress").textContent =
        reports.filter(r => r.status === "In Progress").length;

    document.getElementById("adminResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    const users = getUsers();

    document.getElementById("userCount").textContent =
        "Total Registered Users: " + users.length;

    const userList = document.getElementById("registeredUserList");

    userList.replaceChildren();

    if (users.length === 0) {
        userList.textContent = "No registered users yet.";
    } else {
        users.forEach(user => {
            const card = document.createElement("div");
            card.className = "complaint-item";

            const details = [
                ["Name", user.name],
                ["Email", user.email],
                ["Department", user.department],
                ["Role", user.role]
            ];

            details.forEach(([label, value]) => {
                const p = document.createElement("p");
                const strong = document.createElement("strong");

                strong.textContent = label + ": ";
                p.appendChild(strong);
                p.appendChild(document.createTextNode(value || ""));

                card.appendChild(p);
            });

            userList.appendChild(card);
        });
    }

    displayAdminComplaints(reports);
}


/* =====================================
   ADMIN SEARCH AND FILTER
===================================== */

function displayAdminComplaints(reports) {
    const list = document.getElementById("adminComplaintList");

    const searchInput = document.getElementById("searchComplaint");
    const filterInput = document.getElementById("filterStatus");

    const search = searchInput.value.trim().toLowerCase();
    const status = filterInput.value;

    const filtered = reports.filter(report => {
        const matchesSearch = [
            report.studentName,
            report.studentEmail,
            report.location,
            report.category,
            report.id
        ].some(value =>
            String(value || "").toLowerCase().includes(search)
        );

        const matchesStatus =
            status === "All" || report.status === status;

        return matchesSearch && matchesStatus;
    });

    list.replaceChildren();

    if (filtered.length === 0) {
        list.textContent = "No matching complaints found.";
        return;
    }

    filtered.slice().reverse().forEach(report => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        const details = [
            ["Complaint ID", report.id],
            ["Student Name", report.studentName],
            ["Student Email", report.studentEmail],
            ["Department", report.department],
            ["Category", report.category],
            ["Location", report.location],
            ["Description", report.description],
            ["Date", report.date],
            ["Current Status", report.status]
        ];

        details.forEach(([label, value]) => {
            const p = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = label + ": ";
            p.appendChild(strong);
            p.appendChild(document.createTextNode(value || ""));

            card.appendChild(p);
        });

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Update Complaint Status";

        const select = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            option.selected = report.status === value;
            select.appendChild(option);
        });

        select.addEventListener("change", function() {
            updateComplaintStatus(report.id, this.value);
        });

        card.appendChild(statusLabel);
        card.appendChild(select);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Complaint";

        deleteButton.addEventListener("click", function() {
            deleteComplaint(report.id);
        });

        card.appendChild(deleteButton);
        list.appendChild(card);
    });
}


/* =====================================
   UPDATE COMPLAINT STATUS
===================================== */

function updateComplaintStatus(id, newStatus) {
    if (!requireAdmin()) return;

    const validStatuses = ["Pending", "In Progress", "Resolved"];

    if (!validStatuses.includes(newStatus)) return;

    const reports = getReports();

    const updatedReports = reports.map(report => {
        if (report.id === id) {
            return {
                ...report,
                status: newStatus
            };
        }

        return report;
    });

    try {
        saveReports(updatedReports);
        loadAdminDashboard();
    } catch (error) {
        alert("Unable to update complaint.");
    }
}


/* =====================================
   DELETE COMPLAINT
===================================== */

function deleteComplaint(id) {
    if (!requireAdmin()) return;

    const confirmed = confirm(
        "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) return;

    const reports = getReports();

    try {
        saveReports(
            reports.filter(report => report.id !== id)
        );

        loadAdminDashboard();

    } catch (error) {
        alert("Unable to delete complaint.");
    }
}

