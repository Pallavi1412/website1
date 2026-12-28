/* GREEN CAMPUS - COMPLETE JAVASCRIPT */

const USER_KEY = "greenCampusUsers";
const REPORT_KEY = "greenCampusReports";
const SESSION_KEY = "loggedInUser";

const ADMIN_EMAIL = "admin@greencampus.com";
const ADMIN_PASSWORD = "Admin@123";

// STORAGE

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
    const department = document.getElementById("regDepartment").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || !department || !password) {
        showMessage(message, "Fill all fields.", "red");
        return;
    }

    if (password.length < 8) {
        showMessage(message, "Password must be at least 8 characters.", "red");
        return;
    }

    if (password !== confirmPassword) {
        showMessage(message, "Passwords do not match.", "red");
        return;
    }

    const users = getUsers();

    if (users.some(u => u.email === email)) {
        showMessage(message, "Email already registered.", "red");
        return;
    }

    users.push({
        id: "USER-" + Date.now(),
        name,
        email,
        department,
        role: "Student",
        password
    });

    try {
        saveUsers(users);
        showMessage(message, "Registration successful! Please login.", "green");
        document.getElementById("registerForm").reset();
    } catch {
        showMessage(message, "Unable to save account.", "red");
    }
}

// USER LOGIN

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    const user = getUsers().find(u =>
        u.email === email &&
        u.password === password &&
        ["Student", "Staff"].includes(u.role)
    );

    if (!user) {
        showMessage(message, "Invalid email or password.", "red");
        return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
    }));

    window.location.href = "student-dashboard.html";
}

// ADMIN LOGIN

function adminLogin(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("adminLoginMessage");

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        showMessage(message, "Invalid admin credentials.", "red");
        return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
        id: "ADMIN-001",
        name: "Administrator",
        email: ADMIN_EMAIL,
        role: "Admin"
    }));

    window.location.href = "admin-dashboard.html";
}

// ACCESS CONTROL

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

// SUBMIT COMPLAINT

function submitComplaint(event) {
    event.preventDefault();

    const user = requireUser();
    if (!user) return;

    const category = document.getElementById("complaintCategory").value;
    const location = document.getElementById("complaintLocation").value.trim();
    const description = document.getElementById("complaintDescription").value.trim();
    const message = document.getElementById("complaintMessage");

    if (!category || !location || !description) {
        showMessage(message, "Fill all fields.", "red");
        return;
    }

    const reports = getReports();

    reports.push({
        id: "GC-" + Date.now(),
        userId: user.id,
        studentName: user.name,
        studentEmail: user.email,
        department: user.department || "",
        category,
        location,
        description,
        assignedWorker: "Not Assigned",
        status: "Pending",
        date: new Date().toLocaleString()
    });

    try {
        saveReports(reports);
        showMessage(message, "Complaint submitted successfully!", "green");
        document.getElementById("complaintForm").reset();
    } catch {
        showMessage(message, "Unable to save complaint.", "red");
    }
}

// HELPER: DISPLAY DETAILS SAFELY

function addDetail(card, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");

    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value || ""));
    card.appendChild(p);
}

// STUDENT / USER DASHBOARD

function loadStudentDashboard() {
    const user = requireUser();
    if (!user) return;

    const reports = getReports().filter(r => r.userId === user.id);

    document.getElementById("studentWelcome").textContent =
        "Welcome, " + user.name + "!";

    document.getElementById("studentDetails").textContent =
        user.email + " | " + user.department;

    document.getElementById("studentTotal").textContent = reports.length;
    document.getElementById("studentPending").textContent =
        reports.filter(r => r.status === "Pending").length;
    document.getElementById("studentProgress").textContent =
        reports.filter(r => r.status === "In Progress").length;
    document.getElementById("studentResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    const list = document.getElementById("studentComplaintList");
    list.replaceChildren();

    if (!reports.length) {
        list.textContent = "No complaints submitted yet.";
        return;
    }

    reports.slice().reverse().forEach(report => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", report.id);
        addDetail(card, "Category", report.category);
        addDetail(card, "Location", report.location);
        addDetail(card, "Description", report.description);
        addDetail(card, "Assigned Team",
            report.assignedWorker || "Not Assigned");
        addDetail(card, "Status", report.status);
        addDetail(card, "Date", report.date);

        list.appendChild(card);
    });
}

// ADMIN DASHBOARD

function loadAdminDashboard() {
    if (!requireAdmin()) return;

    const reports = getReports();
    const users = getUsers();

    document.getElementById("adminTotal").textContent = reports.length;
    document.getElementById("adminPending").textContent =
        reports.filter(r => r.status === "Pending").length;
    document.getElementById("adminProgress").textContent =
        reports.filter(r => r.status === "In Progress").length;
    document.getElementById("adminResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    document.getElementById("userCount").textContent =
        "Total Registered Users: " + users.length;

    const userList = document.getElementById("registeredUserList");
    userList.replaceChildren();

    if (!users.length) {
        userList.textContent = "No registered users yet.";
    }

    users.forEach(user => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Name", user.name);
        addDetail(card, "Email", user.email);
        addDetail(card, "Department", user.department);

        userList.appendChild(card);
    });

    displayAdminComplaints(reports);
}

// ADMIN COMPLAINTS

function displayAdminComplaints(reports) {
    const list = document.getElementById("adminComplaintList");
    const search = document.getElementById("searchComplaint")
        .value.trim().toLowerCase();
    const filter = document.getElementById("filterStatus").value;

    list.replaceChildren();

    const filtered = reports.filter(r => {
        const matchesSearch = [
            r.studentName,
            r.studentEmail,
            r.location,
            r.category,
            r.id
        ].some(v => String(v || "").toLowerCase().includes(search));

        return matchesSearch &&
            (filter === "All" || r.status === filter);
    });

    if (!filtered.length) {
        list.textContent = "No matching complaints found.";
        return;
    }

    filtered.slice().reverse().forEach(report => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", report.id);
        addDetail(card, "User", report.studentName);
        addDetail(card, "Email", report.studentEmail);
        addDetail(card, "Category", report.category);
        addDetail(card, "Location", report.location);
        addDetail(card, "Description", report.description);
        addDetail(card, "Date", report.date);

        // ASSIGN WORKER

        const workerLabel = document.createElement("label");
        workerLabel.textContent = "Assign Maintenance Team";

        const workerSelect = document.createElement("select");

        [
            "Not Assigned",
            "Plumber",
            "Electrician",
            "Cleaning Team",
            "Gardening Team",
            "Maintenance Team"
        ].forEach(worker => {
            const option = document.createElement("option");
            option.value = worker;
            option.textContent = worker;
            option.selected =
                (report.assignedWorker || "Not Assigned") === worker;
            workerSelect.appendChild(option);
        });

        workerSelect.addEventListener("change", function () {
            updateComplaintField(
                report.id,
                "assignedWorker",
                this.value
            );
        });

        card.appendChild(workerLabel);
        card.appendChild(workerSelect);

        // STATUS UPDATE

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Update Status";

        const statusSelect = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            option.selected = report.status === status;
            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", function () {
            updateComplaintStatus(report.id, this.value);
        });

        card.appendChild(statusLabel);
        card.appendChild(statusSelect);

        // DELETE BUTTON

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Complaint";

        deleteButton.addEventListener("click", function () {
            deleteComplaint(report.id);
        });

        card.appendChild(deleteButton);
        list.appendChild(card);
    });
}

// UPDATE COMPLAINT

function updateComplaintField(id, field, value) {
    if (!requireAdmin()) return;

    if (field !== "assignedWorker") return;

    const allowedWorkers = [
        "Not Assigned",
        "Plumber",
        "Electrician",
        "Cleaning Team",
        "Gardening Team",
        "Maintenance Team"
    ];

    if (!allowedWorkers.includes(value)) return;

    const reports = getReports().map(r =>
        r.id === id ? { ...r, [field]: value } : r
    );

    try {
        saveReports(reports);
        loadAdminDashboard();
    } catch {
        alert("Unable to save assignment.");
    }
}

function updateComplaintStatus(id, status) {
    if (!requireAdmin()) return;

    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
        return;
    }

    const reports = getReports().map(r =>
        r.id === id ? { ...r, status } : r
    );

    try {
        saveReports(reports);
        loadAdminDashboard();
    } catch {
        alert("Unable to update status.");
    }
}

// DELETE COMPLAINT

function deleteComplaint(id) {
    if (!requireAdmin()) return;

    if (!confirm("Delete this complaint?")) return;

    const reports = getReports().filter(r => r.id !== id);

    try {
        saveReports(reports);
        loadAdminDashboard();
    } catch {
        alert("Unable to delete complaint.");
    }
}
