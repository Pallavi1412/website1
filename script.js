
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

    const newReport = {
        id: Date.now(),
        name: name,
        category: category,
        location: location,
        description: description,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    reports.push(newReport);

    try {
        saveReports(reports);
    } catch (error) {
        message.textContent = "Unable to save report. Storage may be full.";
        message.style.color = "red";
        return;
    }

    message.textContent = "Your environmental issue was submitted successfully!";
    message.style.color = "green";

    document.querySelector("form").reset();
}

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
        const empty = document.createElement("p");
        empty.textContent = "No environmental reports submitted yet.";
        reportList.appendChild(empty);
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
            return {
                ...report,
                status: newStatus
            };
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

    const updatedReports = reports.filter(
        report => report.id !== id
    );

    saveReports(updatedReports);
    loadReports();
}

function startVoice() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser. Try a supported browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = function(event) {
        const spokenText =
            event.results[0][0].transcript;

        const description =
            document.getElementById("description");

        description.value =
            (description.value + " " + spokenText).trim();
    };

    recognition.onerror = function() {
        alert("Voice input could not be completed. Please try again.");
    };

    recognition.start();
}

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match!";
        message.style.color = "red";
        return;
    }

    message.textContent =
        "Registration form completed! Connect an authentication service to create your account.";
    message.style.color = "green";
}

function loginUser(event) {
    event.preventDefault();

    const message = document.getElementById("loginMessage");

    message.textContent =
        "Login form submitted! Connect an authentication service to verify your account.";

    message.style.color = "#218838";
}

