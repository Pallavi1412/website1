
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

// SEARCH ENVIRONMENTAL ISSUES
function searchIssues() {
  const searchValue = document
    .getElementById("issueSearch")
    .value.toLowerCase().trim();

  const cards = document.querySelectorAll(".explore-card");
  const message = document.getElementById("searchMessage");

  let found = 0;

  cards.forEach(card => {
    const searchableText = (
      card.innerText + " " +
      card.dataset.search
    ).toLowerCase();

    if (searchableText.includes(searchValue)) {
      card.style.display = "block";
      found++;
    } else {
      card.style.display = "none";
    }
  });

  if (searchValue === "") {
    message.textContent = "🌱 Explore all sustainability topics!";
  } else if (found === 0) {
    message.textContent =
      "😔 No matching topic found. Try water, electricity, waste or air.";
  } else {
    message.textContent =
      "🌿 " + found + " matching topic(s) found!";
  }
}

// SEARCH WHILE TYPING
document.getElementById("issueSearch")
  .addEventListener("input", searchIssues);

// SPEAKER / TEXT TO SPEECH
const awarenessMessages = {
  water: `Water is precious. We waste water in leaking taps,
  bathrooms, overflowing tanks, gardens and canteens.
  Always close taps after use, repair leaks and use water
  carefully. Every drop matters. Save water, save life.`,

  electricity: `Electricity conservation is important.
  We waste electricity when lights, fans, computers
  and air conditioners are left running in empty rooms.
  Switch off appliances when they are not needed.
  Save electricity and protect our future.`,

  waste: `Waste pollution affects our environment.
  Plastic waste, overflowing dustbins and improper
  disposal create serious problems.
  Separate wet and dry waste, reuse materials and recycle.
  Keep our surroundings clean and green.`,

  air: `Air pollution affects our health and environment.
  Vehicle smoke, burning waste and construction dust
  can pollute the air.
  Use public transport, avoid burning waste and plant
  trees. Let's work together for cleaner air.`
};

function speakInfo(topic) {
  if (!("speechSynthesis" in window)) {
    alert("Sorry! Your browser does not support speech.");
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(
    awarenessMessages[topic]
  );

  speech.lang = "en-IN";
  speech.rate = 0.9;
  speech.pitch = 1;
  speech.volume = 1;

  window.speechSynthesis.speak(speech);
}

// STOP SPEAKER WHEN LEAVING OR CLOSING PAGE
window.addEventListener("beforeunload", () => {
  window.speechSynthesis.cancel();
});
