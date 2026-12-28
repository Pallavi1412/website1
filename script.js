
/* ===============================
   GREEN CAMPUS - REPORT FUNCTIONS
================================ */

function getReports() {
    try {
        const reports = JSON.parse(
            localStorage.getItem("greenCampusReports") || "[]"
        );
        return Array.isArray(reports) ? reports : [];
    } catch (error) {
        return [];
    }
}

function saveReports(reports) {
    localStorage.setItem(
        "greenCampusReports",
        JSON.stringify(reports)
    );
}

function submitReport(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const message = document.getElementById("message");

    if (!name || !category || !location || !description) {
        message.textContent = "Please fill in all the fields.";
        message.style.color = "red";
        return;
    }

    const reports = getReports();

    reports.push({
        id: Date.now(),
        name,
        category,
        location,
        description,
        status: "Pending",
        date: new Date().toLocaleString()
    });

    try {
        saveReports(reports);
    } catch (error) {
        message.textContent = "Unable to save report.";
        message.style.color = "red";
        return;
    }

    message.textContent =
        "Your environmental issue was submitted successfully!";
    message.style.color = "green";

    document.querySelector("form").reset();
}


/* ===============================
   LOAD ENVIRONMENTAL REPORTS
================================ */

function loadReports() {
    const reports = getReports();

    const total = document.getElementById("total");
    const pending = document.getElementById("pending");
    const resolved = document.getElementById("resolved");
    const reportList = document.getElementById("reportList");

    if (!total || !pending || !resolved || !reportList) {
        return;
    }

    total.textContent = reports.length;

    pending.textContent = reports.filter(
        report => report.status === "Pending"
    ).length;

    resolved.textContent = reports.filter(
        report => report.status === "Resolved"
    ).length;

    reportList.replaceChildren();

    if (reports.length === 0) {
        reportList.textContent =
            "No environmental reports submitted yet.";
        return;
    }

    reports.slice().reverse().forEach(report => {
        const item = document.createElement("div");
        item.className = "report-item";

        const details = [
            ["Student", report.name],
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
            item.appendChild(p);
        });

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Update Status";

        const select = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            option.selected = report.status === status;
            select.appendChild(option);
        });

        select.addEventListener("change", function() {
            updateStatus(report.id, this.value);
        });

        item.appendChild(statusLabel);
        item.appendChild(select);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Report";

        deleteButton.addEventListener("click", function() {
            deleteReport(report.id);
        });

        item.appendChild(deleteButton);
        reportList.appendChild(item);
    });
}

function updateStatus(id, newStatus) {
    const reports = getReports();

    const updatedReports = reports.map(report => {
        if (report.id === id) {
            return { ...report, status: newStatus };
        }
        return report;
    });

    saveReports(updatedReports);
    loadReports();
}

function deleteReport(id) {
    if (!confirm("Are you sure you want to delete this report?")) {
        return;
    }

    const reports = getReports();

    saveReports(
        reports.filter(report => report.id !== id)
    );

    loadReports();
}


/* ===============================
   VOICE INPUT
================================ */

function startVoice() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = function(event) {
        const spokenText = event.results[0][0].transcript;
        const description = document.getElementById("description");

        if (description) {
            description.value =
                (description.value + " " + spokenText).trim();
        }
    };

    recognition.onerror = function() {
        alert("Voice input could not be completed. Please try again.");
    };

    recognition.start();
}


/* ===============================
   STUDENT / STAFF REGISTRATION
================================ */

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const role = document.getElementById("regRole").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");

    if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        message.style.color = "red";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match!";
        message.style.color = "red";
        return;
    }

    let users = [];

    try {
        users = JSON.parse(
            localStorage.getItem("greenCampusUsers") || "[]"
        );

        if (!Array.isArray(users)) {
            users = [];
        }
    } catch (error) {
        message.textContent = "Unable to read saved accounts.";
        message.style.color = "red";
        return;
    }

    if (users.some(user => user.email === email)) {
        message.textContent = "Email already registered!";
        message.style.color = "red";
        return;
    }

    users.push({
        name: name,
        email: email,
        role: role,
        password: password
    });

    try {
        localStorage.setItem(
            "greenCampusUsers",
            JSON.stringify(users)
        );
    } catch (error) {
        message.textContent = "Unable to save your account.";
        message.style.color = "red";
        return;
    }

    message.textContent =
        "Registration successful! Please login.";

    message.style.color = "green";

    document.querySelector("form").reset();
}


/* ===============================
   STUDENT / STAFF LOGIN
================================ */

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    let users = [];

    try {
        users = JSON.parse(
            localStorage.getItem("greenCampusUsers") || "[]"
        );

        if (!Array.isArray(users)) {
            users = [];
        }
    } catch (error) {
        message.textContent = "Unable to read accounts.";
        message.style.color = "red";
        return;
    }

    const user = users.find(
        u => u.email === email && u.password === password
    );

    if (!user) {
        message.textContent = "Invalid email or password!";
        message.style.color = "red";
        return;
    }

    localStorage.setItem(
        "loggedInUser",
        JSON.stringify({
            name: user.name,
            email: user.email,
            role: user.role
        })
    );

    message.textContent =
        "Login successful! Welcome " + user.name;

    message.style.color = "green";
}

