const eventForm = document.getElementById("event-form");
const eventTitle = document.getElementById("event-title");
const eventDate = document.getElementById("event-date");
const days = new Map();
for (const cell of document.querySelectorAll("td[data-date]")) {
  days.set(cell.dataset.date, cell);
}

// Share added events between the month and week views in this tab.
let events = [];
function loadEvents() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("campusly.events") || "[]");
    if (Array.isArray(saved)) events = saved;
  } catch {
    // Keep the current view usable when browser storage is unavailable.
  }
  document.querySelectorAll(".added-event").forEach(item => item.remove());
  events.forEach(showEvent);
}

function showEvent(entry) {
  const cell = days.get(entry?.date);
  if (!cell || typeof entry.title !== "string") return;
  let list = cell.querySelector("ul");
  if (!list) {
    list = document.createElement("ul");
    cell.append(list);
  }
  const item = document.createElement("li");
  item.className = "added-event";
  item.textContent = entry.title;
  list.append(item);
}

loadEvents();
window.addEventListener("pageshow", event => {
  if (event.persisted) loadEvents();
});

eventTitle.addEventListener("input", () => eventTitle.setCustomValidity(""));
eventForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = eventTitle.value.trim();
  if (!title) {
    eventTitle.setCustomValidity("Enter an event title.");
    eventTitle.reportValidity();
    return;
  }
  const entry = { date: eventDate.value, title };
  events.push(entry);
  try {
    sessionStorage.setItem("campusly.events", JSON.stringify(events));
  } catch {
    // The event still appears in the current view.
  }
  showEvent(entry);
  eventForm.reset();
  const details = eventForm.closest("details");
  details.open = false;
  details.querySelector("summary").focus();
});
