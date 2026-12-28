
const form = document.getElementById("reportForm");

let reports = JSON.parse(localStorage.getItem("greenReports")) || [];

function updateDashboard() {
  document.getElementById("total").textContent = reports.length;

  document.getElementById("pending").textContent =
    reports.filter(r => r.status === "Pending").length;

  document.getElementById("resolved").textContent =
    reports.filter(r => r.status === "Resolved").length;
}

function displayReports() {
  const container = document.getElementById("reportsList");

  if (reports.length === 0) {
    container.innerHTML = "<p>No reports submitted yet. Be the first! 🌱</p>";
    updateDashboard();
    return;
  }

  container.innerHTML = reports.map(report => `
    <div class="report-item">
      <h3>${escapeHTML(report.category)}</h3>
      <p><strong>Reported by:</strong> ${escapeHTML(report.name)}</p>
      <p><strong>Location:</strong> ${escapeHTML(report.location)}</p>
      <p>${escapeHTML(report.description)}</p>
      <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>
      <span class="status">${escapeHTML(report.status)}</span>
    </div>
  `).join("");

  updateDashboard();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const report = {
    id: Date.now(),
    name: document.getElementById("name").value.trim(),
    location: document.getElementById("location").value.trim(),
    category: document.getElementById("category").value,
    description: document.getElementById("description").value.trim(),
    date: new Date().toLocaleDateString(),
    status: "Pending"
  };

  reports.unshift(report);

  localStorage.setItem("greenReports", JSON.stringify(reports));

  document.getElementById("message").textContent =
    "🎉 Your report has been submitted successfully!";

  form.reset();
  displayReports();

  setTimeout(() => {
    document.getElementById("message").textContent = "";
  }, 4000);
});

displayReports();
