
/* =====================================
   GREEN CAMPUS - COMPLETE SCRIPT.JS
===================================== */

const USER_KEY = "greenCampusUsers";
const REPORT_KEY = "greenCampusReports";
const SESSION_KEY = "loggedInUser";
const WORKER_KEY = "greenCampusWorkers";

/* STORAGE */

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

function getWorkers() {
    return readStorage(WORKER_KEY);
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

/* STUDENT REGISTRATION */

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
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

/* STUDENT LOGIN */

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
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

    localStorage.setItem(SESSION_KEY, JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
    }));

    window.location.href = "student-dashboard.html";
}

/* ACCESS CONTROL */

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

/* STUDENT COMPLAINT SUBMISSION */

function submitComplaint(event) {
    event.preventDefault();

    const user = requireUser();
    if (!user) return;

    const category = document.getElementById("complaintCategory").value;
    const location = document.getElementById("complaintLocation").value.trim();
    const description = document.getElementById("complaintDescription").value.trim();
    const photoInput = document.getElementById("complaintPhoto");
    const message = document.getElementById("complaintMessage");

    if (!category || !location || !description || !photoInput.files.length) {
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
            assignedWorkerId: "",
            assignedWorker: "",
            assignedWorkerTeam: "",
            status: "Pending",
            date: new Date().toLocaleString()
        };

        reports.push(complaint);

        try {
            saveReports(reports);

            notify("Admin", "New complaint " + complaint.id +
                " submitted by " + user.name);

            notify("User", "Your complaint " + complaint.id +
                " was submitted successfully.", user.id);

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

/* DISPLAY HELPERS */

function addDetail(card, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");

    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value || "Not available"));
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

/* STUDENT DASHBOARD */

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
        addDetail(card, "Assigned Worker", r.assignedWorker);
        addDetail(card, "Worker Team", r.assignedWorkerTeam);
        addDetail(card, "Status", r.status);

        addPhoto(card, "📸 Before Photo", r.beforePhoto);

        if (r.status === "Resolved") {
            addPhoto(card, "✅ After Photo", r.completionPhoto);
        }

        list.appendChild(card);
    });
}

/* ADMIN DASHBOARD */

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

/* ADMIN COMPLAINTS AND WORKER ASSIGNMENT */

function displayAdminComplaints(reports) {
    const list = document.getElementById("adminComplaintList");

    const search = document.getElementById("searchComplaint")
        .value.trim().toLowerCase();

    const filter = document.getElementById("filterStatus").value;

    const workers = getWorkers();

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

    filtered.slice().reverse().forEach(complaint => {
        const card = document.createElement("div");
        card.className = "complaint-item";

        addDetail(card, "Complaint ID", complaint.id);
        addDetail(card, "Student", complaint.studentName);
        addDetail(card, "Email", complaint.studentEmail);
        addDetail(card, "Category", complaint.category);
        addDetail(card, "Location", complaint.location);
        addDetail(card, "Description", complaint.description);
        addDetail(card, "Status", complaint.status);

        addPhoto(card, "📸 Before Photo", complaint.beforePhoto);

        const label = document.createElement("label");
        label.textContent = "👷 Assign Work to Registered Worker";

        const select = document.createElement("select");

        const first = document.createElement("option");
        first.value = "";
        first.textContent = "-- Select Worker --";
        select.appendChild(first);

        workers.forEach(worker => {
            const option = document.createElement("option");

            option.value = worker.id;
            option.textContent = worker.name + " - " + worker.team;

            if (complaint.assignedWorkerId === worker.id) {
                option.selected = true;
            }

            select.appendChild(option);
        });

        select.addEventListener("change", function () {
            if (this.value) {
                assignWorkToWorker(complaint.id, this.value);
            }
        });

        card.appendChild(label);
        card.appendChild(select);

        addDetail(card, "Assigned Worker",
            complaint.assignedWorker || "Not Assigned");

        addDetail(card, "Worker Team",
            complaint.assignedWorkerTeam || "Not Assigned");

        addPhoto(card, "📸 Completed Work Photo", complaint.completionPhoto);

        if (complaint.status === "Work Completed") {
            const approve = document.createElement("button");
            approve.textContent = "✅ Approve Resolution";

            approve.onclick = function () {
                updateComplaint(complaint.id, {
                    status: "Resolved"
                });
            };

            const reject = document.createElement("button");
            reject.textContent = "🔄 Request Rework";

            reject.onclick = function () {
                updateComplaint(complaint.id, {
                    status: "In Progress",
                    completionPhoto: ""
                });
            };

            card.appendChild(approve);
            card.appendChild(reject);
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️ Delete Complaint";

        deleteButton.onclick = function () {
            deleteComplaint(complaint.id);
        };

        card.appendChild(deleteButton);
        list.appendChild(card);
    });
}

/* ADMIN ASSIGNS A REGISTERED WORKER */

function assignWorkToWorker(complaintId, workerId) {
    if (!requireAdmin()) return;

    const reports = getReports();
    const workers = getWorkers();

    const complaint = reports.find(r => r.id === complaintId);
    const worker = workers.find(w => w.id === workerId);

    if (!complaint || !worker) {
        alert("Complaint or worker not found!");
        return;
    }

    complaint.assignedWorkerId = worker.id;
    complaint.assignedWorker = worker.name;
    complaint.assignedWorkerTeam = worker.team;
    complaint.status = "Pending";
    complaint.completionPhoto = "";

    try {
        saveReports(reports);

        notify(
            "Worker",
            "New complaint " + complaintId + " assigned to you.",
            worker.id
        );

        notify(
            "User",
            "Your complaint was assigned to " + worker.name + ".",
            complaint.userId
        );

        alert("✅ Work assigned successfully to " + worker.name);

        loadAdminDashboard();

    } catch {
        alert("Unable to assign work.");
    }
}

/* ADMIN UPDATE COMPLAINT */

function updateComplaint(id, changes) {
    if (!requireAdmin()) return;

    const reports = getReports();
    const complaint = reports.find(r => r.id === id);

    if (!complaint) return;

    const previousStatus = complaint.status;

    const validStatuses = [
        "Pending",
        "In Progress",
        "Work Completed",
        "Resolved"
    ];

    if (
        changes.status !== undefined &&
        !validStatuses.includes(changes.status)
    ) {
        return;
    }

    Object.assign(complaint, changes);

    try {
        saveReports(reports);

        if (changes.status === "Resolved") {
            notify(
                "User",
                "Your complaint " + id + " has been resolved!",
                complaint.userId
            );

            notify(
                "Worker",
                "Your work for complaint " + id + " was approved.",
                complaint.assignedWorkerId
            );
        }

        if (
            changes.status === "In Progress" &&
            previousStatus === "Work Completed"
        ) {
            notify(
                "Worker",
                "Complaint " + id + " requires rework.",
                complaint.assignedWorkerId
            );
        }

        loadAdminDashboard();

    } catch {
        alert("Unable to update complaint.");
    }
}

/* DELETE COMPLAINT */

function deleteComplaint(id) {
    if (!requireAdmin()) return;

    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        saveReports(getReports().filter(r => r.id !== id));
        loadAdminDashboard();
    } catch {
        alert("Unable to delete complaint.");
    }
}
