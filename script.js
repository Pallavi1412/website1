/* GREEN CAMPUS - MAIN JAVASCRIPT */

const USER_KEY = "greenCampusUsers";
const REPORT_KEY = "greenCampusReports";
const SESSION_KEY = "loggedInUser";

// STORAGE

function readStorage(key) {
    try {
        const data = JSON.parse(
            localStorage.getItem(key) || "[]"
        );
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

function showMessage(element, text, color = "green") {
    if (element) {
        element.textContent = text;
        element.style.color = color;
    }
}

function notify(role, message, recipient = "") {
    if (typeof addNotification === "function") {
        addNotification(role, message, recipient);
    }
}

// REGISTRATION

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail")
        .value.trim().toLowerCase();
    const department = document.getElementById("regDepartment").value;
    const password = document.getElementById("regPassword").value;
    const confirm = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || !department || password.length < 8) {
        showMessage(message, "Complete all fields correctly.", "red");
        return;
    }

    if (password !== confirm) {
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
        showMessage(message, "Registration successful!");
        document.getElementById("registerForm").reset();
    } catch {
        showMessage(message, "Unable to save account.", "red");
    }
}

// USER LOGIN

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail")
        .value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = getUsers().find(u =>
        u.email === email &&
        u.password === password &&
        ["Student", "Staff"].includes(u.role)
    );

    if (!user) {
        showMessage(
            document.getElementById("loginMessage"),
            "Invalid email or password.",
            "red"
        );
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
    } catch {
        showMessage(
            document.getElementById("loginMessage"),
            "Unable to login.",
            "red"
        );
    }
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
    window.location.href = "home.html";
}

// COMPLAINT SUBMISSION WITH PHOTO

function submitComplaint(event) {
    event.preventDefault();

    const user = requireUser();
    if (!user) return;

    const category = document.getElementById("complaintCategory").value;
    const location = document.getElementById("complaintLocation")
        .value.trim();
    const description = document.getElementById("complaintDescription")
        .value.trim();
    const photoInput = document.getElementById("complaintPhoto");
    const message = document.getElementById("complaintMessage");

    if (!category || !location || !description ||
        !photoInput.files.length) {
        showMessage(message, "Please complete all fields.", "red");
        return;
    }

    const file = photoInput.files[0];

    if (!file.type.startsWith("image/")) {
        showMessage(message, "Select an image.", "red");
        return;
    }

    if (file.size > 300000) {
        showMessage(message, "Photo must be under 300 KB.", "red");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        const reports = getReports();

        const complaint = {
            id: "GC-" + Date.now(),
            userId: user.id,
            studentName: user.name,
            studentEmail: user.email,
            department: user.department,
            category,
            location,
            description,
            beforePhoto: reader.result,
            completionPhoto: "",
            assignedWorker: "Not Assigned",
            status: "Pending",
            date: new Date().toLocaleString()
        };

        reports.push(complaint);

        try {
            saveReports(reports);

            notify(
                "Admin",
                "New complaint " + complaint.id +
                " submitted by " + user.name
            );

            notify(
                "User",
                "Your complaint " + complaint.id +
                " was submitted successfully.",
                user.id
            );

            showMessage(message, "Complaint submitted successfully!");
            document.getElementById("complaintForm").reset();

        } catch {
            showMessage(message, "Storage full. Use a smaller photo.", "red");
        }
    };

    reader.onerror = function () {
        showMessage(message, "Unable to read photo.", "red");
    };

    reader.readAsDataURL(file);
}

// DISPLAY HELPERS

function addDetail(card, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");

    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value || ""));
    card.appendChild(p);
}

function addPhoto(card, title, source) {
    if (!source) return;

    const heading = document.createElement("h3");
    heading.textContent = title;

    const image = document.createElement("img");
    image.src = source;
    image.alt = title;
    image.style.width = "100%";
    image.style.maxWidth = "350px";
    image.style.borderRadius = "10px";

    card.appendChild(heading);
    card.appendChild(image);
}

// STUDENT DASHBOARD

function loadStudentDashboard() {
    const user = requireUser();
    if (!user) return;

    const reports = getReports().filter(
        r => r.userId === user.id
    );

    document.getElementById("studentWelcome").textContent =
        "Welcome, " + user.name + "!";

    document.getElementById("studentDetails").textContent =
        user.email + " | " + user.department;

    document.getElementById("studentTotal").textContent =
        reports.length;

    document.getElementById("studentPending").textContent =
        reports.filter(r => r.status === "Pending").length;

    document.getElementById("studentProgress").textContent =
        reports.filter(r =>
            ["In Progress", "Work Completed"].includes(r.status)
        ).length;

    document.getElementById("studentResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    const list = document.getElementById("studentComplaintList");
    list.replaceChildren();

    if (!reports.length) {
        list.textContent = "No complaints submitted yet.";
        return;
    }

    reports.slice().reverse().forEach(r => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", r.id);
        addDetail(card, "Category", r.category);
        addDetail(card, "Location", r.location);
        addDetail(card, "Description", r.description);
        addDetail(card, "Assigned Team",
            r.assignedWorker || "Not Assigned");
        addDetail(card, "Status", r.status);

        addPhoto(card, "📸 Before Photo", r.beforePhoto);

        if (r.status === "Resolved") {
            addPhoto(card, "✅ After Photo", r.completionPhoto);
        }

        list.appendChild(card);
    });
}

// ADMIN DASHBOARD

function loadAdminDashboard() {
    if (!requireAdmin()) return;

    const reports = getReports();
    const users = getUsers();

    document.getElementById("adminTotal").textContent =
        reports.length;

    document.getElementById("adminPending").textContent =
        reports.filter(r => r.status === "Pending").length;

    document.getElementById("adminProgress").textContent =
        reports.filter(r =>
            ["In Progress", "Work Completed"].includes(r.status)
        ).length;

    document.getElementById("adminResolved").textContent =
        reports.filter(r => r.status === "Resolved").length;

    document.getElementById("userCount").textContent =
        "Total Registered Users: " + users.length;

    const userList = document.getElementById("registeredUserList");
    userList.replaceChildren();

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

// ADMIN COMPLAINT MANAGEMENT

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
        ].some(value =>
            String(value || "").toLowerCase().includes(search)
        );

        return matchesSearch &&
            (filter === "All" || r.status === filter);
    });

    if (!filtered.length) {
        list.textContent = "No matching complaints.";
        return;
    }

    filtered.slice().reverse().forEach(r => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", r.id);
        addDetail(card, "User", r.studentName);
        addDetail(card, "Category", r.category);
        addDetail(card, "Location", r.location);
        addDetail(card, "Description", r.description);
        addDetail(card, "Status", r.status);

        addPhoto(card, "📸 Before Photo", r.beforePhoto);

        // WORKER ASSIGNMENT

        const label = document.createElement("label");
        label.textContent = "Assign Maintenance Team";

        const select = document.createElement("select");

        const teams = [
            "Not Assigned",
            "Plumber",
            "Electrician",
            "Cleaning Team",
            "Gardening Team",
            "Maintenance Team"
        ];

        teams.forEach(team => {
            const option = document.createElement("option");
            option.value = team;
            option.textContent = team;
            option.selected =
                (r.assignedWorker || "Not Assigned") === team;

            select.appendChild(option);
        });

        select.addEventListener("change", function () {
            updateComplaint(r.id, {
                assignedWorker: this.value
            });
        });

        card.appendChild(label);
        card.appendChild(select);

        // AFTER PHOTO

        addPhoto(card, "📸 Completed Work Photo", r.completionPhoto);

        // APPROVAL

        if (r.status === "Work Completed") {
            const approve = document.createElement("button");
            approve.textContent = "✅ Approve Resolution";

            approve.addEventListener("click", function () {
                updateComplaint(r.id, {
                    status: "Resolved"
                });
            });

            const reject = document.createElement("button");
            reject.textContent = "🔄 Request Rework";

            reject.addEventListener("click", function () {
                updateComplaint(r.id, {
                    status: "In Progress",
                    completionPhoto: ""
                });
            });

            card.appendChild(approve);
            card.appendChild(reject);
        }

        // DELETE

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Complaint";

        deleteButton.addEventListener("click", function () {
            deleteComplaint(r.id);
        });

        card.appendChild(deleteButton);
        list.appendChild(card);
    });
}

// UPDATE COMPLAINT + NOTIFICATIONS

function updateComplaint(id, changes) {
    if (!requireAdmin()) return;

    const reports = getReports();
    const old = reports.find(r => r.id === id);

    if (!old) return;

    const previousTeam = old.assignedWorker || "Not Assigned";
    const previousStatus = old.status;

    const allowedTeams = [
        "Not Assigned",
        "Plumber",
        "Electrician",
        "Cleaning Team",
        "Gardening Team",
        "Maintenance Team"
    ];

    if (
        changes.assignedWorker !== undefined &&
        !allowedTeams.includes(changes.assignedWorker)
    ) return;

    const validStatuses = [
        "Pending", "In Progress", "Work Completed", "Resolved"
    ];

    if (
        changes.status !== undefined &&
        !validStatuses.includes(changes.status)
    ) return;

    const updatedReports = reports.map(r =>
        r.id === id ? { ...r, ...changes } : r
    );

    try {
        saveReports(updatedReports);
    } catch {
        alert("Unable to update complaint.");
        return;
    }

    // ASSIGNMENT NOTIFICATIONS

    if (
        changes.assignedWorker &&
        changes.assignedWorker !== "Not Assigned" &&
        changes.assignedWorker !== previousTeam
    ) {
        notify(
            "Worker",
            "New complaint " + id + " assigned to your team.",
            changes.assignedWorker
        );

        notify(
            "User",
            "Your complaint " + id + " was assigned to " +
            changes.assignedWorker + ".",
            old.userId
        );
    }

    // RESOLUTION NOTIFICATIONS

    if (
        changes.status === "Resolved" &&
        previousStatus === "Work Completed"
    ) {
        notify(
            "User",
            "Your complaint " + id + " has been resolved!",
            old.userId
        );

        notify(
            "Worker",
            "Your completed work for complaint " + id +
            " was approved.",
            previousTeam
        );
    }

    // REWORK NOTIFICATION

    if (
        changes.status === "In Progress" &&
        previousStatus === "Work Completed"
    ) {
        notify(
            "Worker",
            "Complaint " + id + " requires additional work.",
            previousTeam
        );
    }

    loadAdminDashboard();
}

// DELETE COMPLAINT

function deleteComplaint(id) {
    if (!requireAdmin()) return;

    if (!confirm("Delete this complaint?")) return;

    try {
        saveReports(
            getReports().filter(r => r.id !== id)
        );

        loadAdminDashboard();
    } catch {
        alert("Unable to delete complaint.");
    }
}
