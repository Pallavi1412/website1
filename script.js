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
    const department = document.getElementById("regDepartment").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || !department || password.length < 8) {
        showMessage(message, "Please complete all fields.", "red");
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
        showMessage(message, "Registration successful!", "green");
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

    const user = getUsers().find(u =>
        u.email === email &&
        u.password === password
    );

    if (!user) {
        showMessage(
            document.getElementById("loginMessage"),
            "Invalid login details.",
            "red"
        );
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

// ACCESS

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

// COMPLAINT

function submitComplaint(event) {
    event.preventDefault();

    const user = requireUser();
    if (!user) return;

    const category = document.getElementById("complaintCategory").value;
    const location = document.getElementById("complaintLocation").value.trim();
    const description = document.getElementById("complaintDescription").value.trim();

    if (!category || !location || !description) {
        showMessage(
            document.getElementById("complaintMessage"),
            "Fill all fields.",
            "red"
        );
        return;
    }

    const reports = getReports();

    reports.push({
        id: "GC-" + Date.now(),
        userId: user.id,
        studentName: user.name,
        studentEmail: user.email,
        department: user.department,
        category,
        location,
        description,
        assignedWorker: "Not Assigned",
        completionPhoto: "",
        status: "Pending",
        date: new Date().toLocaleString()
    });

    try {
        saveReports(reports);
        showMessage(
            document.getElementById("complaintMessage"),
            "Complaint submitted successfully!",
            "green"
        );
        document.getElementById("complaintForm").reset();
    } catch {
        showMessage(
            document.getElementById("complaintMessage"),
            "Unable to save complaint.",
            "red"
        );
    }
}

// DISPLAY HELPER

function addDetail(card, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");

    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value || ""));
    card.appendChild(p);
}

// STUDENT DASHBOARD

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
        list.textContent = "No complaints yet.";
        return;
    }

    reports.slice().reverse().forEach(r => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", r.id);
        addDetail(card, "Category", r.category);
        addDetail(card, "Location", r.location);
        addDetail(card, "Description", r.description);
        addDetail(card, "Assigned Team", r.assignedWorker || "Not Assigned");
        addDetail(card, "Status", r.status);

        if (r.status === "Resolved" && r.completionPhoto) {
            const img = document.createElement("img");
            img.src = r.completionPhoto;
            img.alt = "Resolved complaint photo";
            img.style.maxWidth = "300px";
            img.style.width = "100%";
            card.appendChild(img);
        }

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

function displayAdminComplaints(reports) {
    const list = document.getElementById("adminComplaintList");
    const search = document.getElementById("searchComplaint")
        .value.toLowerCase().trim();
    const filter = document.getElementById("filterStatus").value;

    list.replaceChildren();

    const filtered = reports.filter(r => {
        const matchesSearch = [
            r.studentName,
            r.studentEmail,
            r.location,
            r.category
        ].some(v => String(v || "").toLowerCase().includes(search));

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

        // ASSIGN WORKER

        const label = document.createElement("label");
        label.textContent = "Assign Maintenance Team";

        const select = document.createElement("select");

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
                (r.assignedWorker || "Not Assigned") === worker;
            select.appendChild(option);
        });

        select.addEventListener("change", () => {
            updateComplaint(r.id, {
                assignedWorker: select.value
            });
        });

        card.appendChild(label);
        card.appendChild(select);

        // COMPLETION PHOTO

        if (r.completionPhoto) {
            const photoLabel = document.createElement("h3");
            photoLabel.textContent = "📸 Completed Work Photo";

            const img = document.createElement("img");
            img.src = r.completionPhoto;
            img.alt = "Completed maintenance work";
            img.style.width = "100%";
            img.style.maxWidth = "350px";
            img.style.borderRadius = "10px";

            card.appendChild(photoLabel);
            card.appendChild(img);
        }

        // ADMIN VERIFICATION

        if (r.status === "Work Completed") {
            const approve = document.createElement("button");
            approve.textContent = "✅ Approve Resolution";

            approve.addEventListener("click", () => {
                updateComplaint(r.id, { status: "Resolved" });
            });

            const reject = document.createElement("button");
            reject.textContent = "🔄 Reassign Work";

            reject.addEventListener("click", () => {
                updateComplaint(r.id, {
                    status: "In Progress",
                    completionPhoto: ""
                });
            });

            card.appendChild(approve);
            card.appendChild(reject);
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Complaint";

        deleteButton.addEventListener("click", () => {
            deleteComplaint(r.id);
        });

        card.appendChild(deleteButton);
        list.appendChild(card);
    });
}

function updateComplaint(id, changes) {
    if (!requireAdmin()) return;

    const reports = getReports().map(r =>
        r.id === id ? { ...r, ...changes } : r
    );

    try {
        saveReports(reports);
        loadAdminDashboard();
    } catch {
        alert("Unable to update complaint.");
    }
}

function deleteComplaint(id) {
    if (!requireAdmin()) return;

    if (!confirm("Delete this complaint?")) return;

    try {
        saveReports(getReports().filter(r => r.id !== id));
        loadAdminDashboard();
    } catch {
        alert("Unable to delete complaint.");
    }
}
