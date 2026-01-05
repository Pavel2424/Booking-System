/* ================= DATA ================= */
const TIMES = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];
let appointments = JSON.parse(localStorage.getItem("appointments")) || [];

let selectedDate = null;
let selectedTime = null;

/* ================= ELEMENTS ================= */
const daysDiv = document.getElementById("days");
const slotsDiv = document.getElementById("slots");
const adminList = document.getElementById("adminList");
const form = document.getElementById("form");

/* ================= WEEK CALENDAR ================= */
function loadWeek() {
  daysDiv.innerHTML = "";
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];

    const div = document.createElement("div");
    div.className = "day";
    div.textContent = d.toDateString().slice(0,10);

    div.onclick = () => {
      document.querySelectorAll(".day").forEach(x => x.classList.remove("active"));
      div.classList.add("active");
      selectedDate = dateStr;
      renderSlots();
      renderAdmin();
    };

    daysDiv.appendChild(div);
  }
}

/* ================= SLOTS ================= */
function renderSlots() {
  slotsDiv.innerHTML = "";
  selectedTime = null;
  if (!selectedDate) return;

  TIMES.forEach(time => {
    const booked = appointments.some(a => a.date === selectedDate && a.time === time);
    const div = document.createElement("div");
    div.className = "slot" + (booked ? " booked" : "");
    div.textContent = time;

    if (!booked) {
      div.onclick = () => {
        document.querySelectorAll(".slot").forEach(s => s.classList.remove("selected"));
        div.classList.add("selected");
        selectedTime = time;
      };
    }

    slotsDiv.appendChild(div);
  });
}

/* ================= ADMIN VIEW ================= */
function renderAdmin() {
  adminList.innerHTML = "";
  if (!selectedDate) return;

  const daily = appointments
    .filter(a => a.date === selectedDate)
    .sort((a,b) => a.time.localeCompare(b.time));

  daily.forEach(a => {
    const div = document.createElement("div");
    div.className = "appointment";
    div.innerHTML = `
      <div>
        <strong>${a.time}</strong> — ${a.name}<br>
        <small>${a.service} min</small>
      </div>
      <button onclick="cancel('${a.id}')">✕</button>
    `;
    adminList.appendChild(div);
  });
}

/* ================= BOOK ================= */
form.onsubmit = e => {
  e.preventDefault();
  if (!selectedDate || !selectedTime) return alert("Pick date & time");

  appointments.push({
    id: crypto.randomUUID(),
    name: document.getElementById("name").value.trim(),
    service: document.getElementById("service").value,
    date: selectedDate,
    time: selectedTime
  });

  localStorage.setItem("appointments", JSON.stringify(appointments));
  form.reset();
  renderSlots();
  renderAdmin();
};

/* ================= CANCEL ================= */
function cancel(id) {
  appointments = appointments.filter(a => a.id !== id);
  localStorage.setItem("appointments", JSON.stringify(appointments));
  renderSlots();
  renderAdmin();
}

/* ================= INIT ================= */
loadWeek();