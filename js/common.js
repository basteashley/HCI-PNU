/* =========================================================
   common.js
   Shared UI helpers, security/session helpers, theme, carousel,
   cards, tables, and reusable rendering utilities.
   ========================================================= */
function $(s) {
  return document.querySelector(s);
}
function $all(s) {
  return [...document.querySelectorAll(s)];
}
function escapeHTML(v) {
  return String(v ?? "").replace(
    /[&<>'"]/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#039;",
        '"': "&quot;",
      })[c],
  );
}
function toast(msg) {
  let box = $("#toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    box.className = "toast";
    document.body.appendChild(box);
  }
  const item = document.createElement("div");
  item.textContent = msg;
  box.appendChild(item);
  setTimeout(() => item.remove(), 3200);
}
function setTheme(theme) {
  db.settings.theme = theme;
  saveDB(db);
  document.body.classList.toggle("dark", theme === "dark");
}
function initTheme() {
  setTheme(db.settings.theme || "light");
}
function toggleTheme() {
  setTheme(document.body.classList.contains("dark") ? "light" : "dark");
}
function session() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  location.href = "index.html";
}
function requireRole(role) {
  const s = session();
  if (!s || s.role !== role) {
    location.href = `login.html?role=${role}`;
    return null;
  }
  return s;
}
function fullName(st) {
  return `${st.firstName} ${st.lastName}`;
}
function currentStudent() {
  const s = session();
  return db.students.find((x) => x.id === s?.id) || db.students[0];
}
function currentProfessor() {
  const s = session();
  return db.professors.find((x) => x.id === s?.id) || db.professors[0];
}
function createTopbar(active = "home") {
  $("#topbar").innerHTML =
    `<a class="brand" href="index.html"><img src="assets/PNU_Logo.jpg" alt="Philippine Normal University logo"><span><small>University Portal</small>Philippine Normal University</span></a><nav class="nav"><a class="${active === "home" ? "active" : ""}" href="index.html"><span class="nav-symbol red">●</span>Home</a><a href="index.html#announcements"><span class="nav-symbol blue">●</span>Announcements</a><a href="index.html#enrollment"><span class="nav-symbol yellow">●</span>Enrollment</a><a href="login.html"><span class="nav-symbol red">●</span>Login</a><button onclick="toggleTheme()"><span class="nav-symbol blue">●</span>Theme</button></nav>`;
}
/* EDITED: Updated portal shell.
   - Removed initial-letter avatars from Admin and Professor.
   - Removed small initials/icons from all sidebar navigation buttons.
   - Student photo remains because it is an image, not an initial.
*/
function createPortalShell(role, items) {
  const s = session();
  const name = s?.name || role;

  let sidebarPhotoHTML = "";

  if (role === "student") {
    const studentRecord = db.students.find((x) => x.id === s?.id) || db.students[0];

    sidebarPhotoHTML = `
      <img
        class="sidebar-profile-photo"
        id="sidebarProfilePhoto"
        src="${studentRecord?.profilePhoto || "assets/PNU_Logo.jpg"}"
        alt="Student Profile Photo"
      >
    `;
  }

  $("#portalShell").innerHTML =
    `<aside class="sidebar">
      <div class="profile-mini ${role !== "student" ? "profile-mini-no-avatar" : ""}">
        ${sidebarPhotoHTML}
        <div>
          <b>${escapeHTML(name)}</b>
          <p class="muted small">${role.toUpperCase()} SECURED PORTAL</p>
        </div>
      </div>

      <div class="side-menu">
        ${items
          .map(
            (x, i) =>
              `<button data-page="${x.id}" class="${i === 0 ? "active" : ""}" onclick="showPage('${x.id}')">
                <span>${escapeHTML(x.label)}</span>
                <span>›</span>
              </button>`,
          )
          .join("")}

        <button onclick="logout()">
          <span>Logout</span>
          <span>›</span>
        </button>
      </div>
    </aside>

    <main class="main" id="mainArea"></main>`;
}
/* =========================================================
   SECTION: PAGE NAVIGATION / DASHBOARD VISUAL REFRESH
   Redraws canvas charts after hidden dashboard pages become visible.
   This fixes blank admin analytics charts when switching tabs.
   ========================================================= */

function redrawVisibleDashboardVisuals() {
  if (typeof drawCharts !== "function") return;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      drawCharts();
    });
  });
}

function showPage(id) {
  $all(".page").forEach((p) => p.classList.remove("active"));
  $all(".side-menu button").forEach((b) =>
    b.classList.toggle("active", b.dataset.page === id),
  );

  const p = $("#" + id);
  if (p) p.classList.add("active");

  redrawVisibleDashboardVisuals();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function pageHeader(title, desc, extra = "") {
  return `<div class="page-title"><div><span class="tag">${escapeHTML(title.split(" ")[0])}</span><h2 class="mt">${escapeHTML(title)}</h2><p class="muted mt">${escapeHTML(desc)}</p></div><div class="action-row">${extra}</div></div>`;
}
function metric(label, value) {
  return `<div class="metric"><b>${escapeHTML(value)}</b><span>${escapeHTML(label)}</span></div>`;
}
function notice(title, body, meta = "", img = "") {
  return `<article class="notice">${img ? `<img class="notice-image" src="${img}" alt="announcement image">` : ""}<div class="notice-head"><h3>${escapeHTML(title)}</h3><span class="badge">${escapeHTML(meta)}</span></div><p>${escapeHTML(body)}</p></article>`;
}
function renderAnnouncementList(target, audience = "All") {
  const list = db.announcements.filter(
    (a) => a.audience === "All" || a.audience === audience,
  );
  $(target).innerHTML = list.length
    ? list
        .map((a) => notice(a.title, a.body, `${a.author} • ${a.date}`, a.image))
        .join("")
    : `<div class="notice">No announcements yet.</div>`;
}
function startCarousel() {
  const box = $("#announcementCarousel");
  if (!box) return;
  const slides = db.announcements.filter((a) => a.showOnSlider && a.image);
  const fallback = [
    {
      title: "PNU Announcement One",
      body: "Replace this image through Admin upload or assets folder.",
      image: "assets/Announcement_One.jpg",
    },
    {
      title: "PNU Announcement Two",
      body: "Dynamic admin slider image.",
      image: "assets/Announcement_Two.jpg",
    },
    {
      title: "PNU Announcement Three",
      body: "Student services and campus updates.",
      image: "assets/Announcement_Three.jpg",
    },
    {
      title: "PNU Announcement Four",
      body: "Events and academic calendar reminders.",
      image: "assets/Announcement_Four.jpg",
    },
    {
      title: "PNU Announcement Five",
      body: "Faculty and class announcements.",
      image: "assets/Announcement_Five.jpg",
    },
  ];
  const data = slides.length ? slides : fallback;
  box.innerHTML = data
    .map(
      (s, i) =>
        `<div class="slide ${i === 0 ? "active" : ""}"><img src="${s.image}"><div class="slide-caption"><h3>${escapeHTML(s.title)}</h3><p>${escapeHTML(s.body)}</p></div></div>`,
    )
    .join("");
  let i = 0;
  setInterval(() => {
    const slides = $all(".slide");
    if (!slides.length) return;
    slides[i].classList.remove("active");
    i = (i + 1) % slides.length;
    slides[i].classList.add("active");
  }, 2000);
}
function renderLandingStats() {
  const set = (k, v) => {
    const el = $(`[data-stat="${k}"]`);
    if (el) el.textContent = v;
  };
  set("students", db.students.length);
  set("subjects", db.subjects.length);
  set("announcements", db.announcements.length);
  set("events", db.events.length);
}
function drawBarChart(canvasId, labels, values) {
  const c = $(canvasId);
  if (!c) return;
  const ctx = c.getContext("2d");
  const w = (c.width = c.clientWidth * devicePixelRatio);
  const h = (c.height = c.clientHeight * devicePixelRatio);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(...values, 1);
  const pad = 42 * devicePixelRatio;
  const bw = ((w - pad * 2) / values.length) * 0.6;
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--maroon");
  values.forEach((v, i) => {
    const x = pad + i * ((w - pad * 2) / values.length) + bw * 0.35;
    const bh = (h - pad * 2) * (v / max);
    ctx.fillRect(x, h - pad - bh, bw, bh);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--text");
    ctx.font = `${13 * devicePixelRatio}px Inter`;
    ctx.fillText(labels[i], x, h - 14 * devicePixelRatio);
    ctx.fillText(v, x, h - pad - bh - 8 * devicePixelRatio);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue(
      "--maroon",
    );
  });
}
function renderPublicAnnouncements() {
  const box = $("#publicAnnouncements");
  if (box)
    box.innerHTML = db.announcements
      .slice(0, 5)
      .map((a) => notice(a.title, a.body, `${a.author} • ${a.date}`, a.image))
      .join("");
}
function sendMessage(from, to, subject, body, folder = "Inbox") {
  db.messages.unshift({
    id: makeId("MSG"),
    from,
    to,
    subject,
    body,
    folder,
    date: today(),
    read: false,
  });
  saveDB(db);
}
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
function feeTotal(stuId) {
  return db.payments
    .filter((p) => p.studentId === stuId)
    .reduce((s, p) => s + p.amount, 0);
}
function feeBalance(stuId) {
  return db.payments
    .filter((p) => p.studentId === stuId)
    .reduce((s, p) => s + (p.amount - p.paid), 0);
}
function subjectOptions() {
  return db.subjects
    .map(
      (s) => `<option value="${s.code}">${s.code} - ${s.description}</option>`,
    )
    .join("");
}
function yearSemFilters(prefix) {
  return `<div class="action-row mb"><select id="${prefix}Year"><option>All Years</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select><select id="${prefix}Sem"><option>All Semesters</option><option>1st Semester</option><option>2nd Semester</option><option>Midyear</option></select><button class="btn-soft" onclick="${prefix}Render()">Filter</button></div>`;
}
initTheme();
