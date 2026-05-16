/* admin.js controls the registrar/admin side of the portal. */

const auth = requireRole("admin");

/* EDITED: Removed emojis from admin sidebar menu. */
createPortalShell("admin", [
  { id: "adminHome", label: "Overview", icon: "OV" },
  { id: "adminAnnouncements", label: "Announcements/Slider", icon: "AN" },
  { id: "adminStudents", label: "Students/Profile", icon: "ST" },
  { id: "adminRegistration", label: "Registration", icon: "RG" },
  { id: "adminSubjects", label: "Subjects", icon: "SB" },
  { id: "adminFinance", label: "Fees/Account", icon: "FA" },
  { id: "adminCalendar", label: "Calendar Events", icon: "CE" },
  { id: "adminMessages", label: "Messages", icon: "MS" },
  { id: "adminServices", label: "Services", icon: "SV" },
  { id: "adminAnalytics", label: "Analytics", icon: "AY" },
]);

renderAdmin();
showPage("adminHome");

function renderAdmin() {
  $("#mainArea").innerHTML = `
<section class="page" id="adminHome">
  ${pageHeader("Admin Overview", "Monitor enrollment, announcements, registration, fees, and academic records.")}
  <div class="grid-4">
    ${metric("Students", db.students.length)}
    ${metric("Pending Enrollments", db.enrollments.filter((e) => e.status === "Pending").length)}
    ${metric("Announcements", db.announcements.length)}
    ${metric("Registration", db.settings.registrationOpen ? "OPEN" : "CLOSED")}
  </div>

  <div class="grid-2 mt">
    <div class="panel">
      <h3>Enrollment Chart</h3>
      <canvas id="enrollChart" class="chart mt"></canvas>
    </div>

    <div class="panel">
      <h3>Recent Announcements</h3>
      <div id="adminRecentAnns" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="adminAnnouncements">
  ${pageHeader("Announcements and Slider", "Upload an image with your announcement. If slider is checked, it appears on the public homepage carousel every 2 seconds.")}
  <div class="grid-2">
    <div class="panel">
      <form id="annForm" class="form-grid">
        <div class="form-group full">
          <label>Title</label>
          <input id="annTitle" required>
        </div>

        <div class="form-group">
          <label>Audience</label>
          <select id="annAudience">
            <option>All</option>
            <option>Students</option>
            <option>Teachers</option>
          </select>
        </div>

        <div class="form-group">
          <label>Author</label>
          <input id="annAuthor" value="Admin Office">
        </div>

        <div class="form-group full">
          <label>Upload Announcement Image</label>
          <input id="annImage" type="file" accept="image/*">
        </div>

        <div class="form-group full">
          <label>
            <input id="annSlider" type="checkbox" checked>
            Show uploaded image on public slider
          </label>
        </div>

        <div class="form-group full">
          <label>Message</label>
          <textarea id="annBody" required></textarea>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Publish Announcement</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Announcement Board</h3>
      <div id="adminAnnList" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="adminStudents">
  ${pageHeader("Students and Profiles", "Review enrollment, student profile data, and account access.")}
  <div class="panel">
    <input id="studentSearch" placeholder="Search student..." oninput="renderStudentAdmin()">
  </div>

  <div class="panel">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Program</th>
            <th>Status</th>
            <th>Enrollment</th>
            <th>Contact</th>
            <th>Emergency</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="adminStudentRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="adminRegistration">
  ${pageHeader("Registration Control", "Open or close student registration and set active school year/semester.")}
  <div class="grid-2">
    <div class="panel">
      <form id="regSettings" class="form-grid">
        <div class="form-group">
          <label>Academic Year</label>
          <input id="setAY" value="${db.settings.activeAcademicYear}">
        </div>

        <div class="form-group">
          <label>Semester</label>
          <select id="setSem">
            <option ${db.settings.activeSemester === "1st Semester" ? "selected" : ""}>1st Semester</option>
            <option ${db.settings.activeSemester === "2nd Semester" ? "selected" : ""}>2nd Semester</option>
            <option ${db.settings.activeSemester === "Midyear" ? "selected" : ""}>Midyear</option>
          </select>
        </div>

        <div class="form-group full">
          <label>
            <input id="setRegOpen" type="checkbox" ${db.settings.registrationOpen ? "checked" : ""}>
            Registration is open
          </label>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Save Registration Settings</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Registration Requests</h3>
      <div id="regRequestList" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="adminSubjects">
  ${pageHeader("Subject Manager", "Create and update section offerings, schedules, professors, rooms, and units.")}
  <div class="grid-2">
    <div class="panel">
      <form id="subjectForm" class="form-grid">
        <!-- EDITED: Added course and class number fields for realistic subject offerings. -->
        <div class="form-group">
          <label>Course</label>
          <select id="subCourse">
            <option>BSCS</option>
            <option>BSIT</option>
            <option>BSED</option>
            <option>BSBA</option>
          </select>
        </div>

        <div class="form-group">
          <label>Class No.</label>
          <input id="subClassNo" required>
        </div>

        <div class="form-group">
          <label>Code</label>
          <input id="subCode" required>
        </div>

        <div class="form-group">
          <label>Units</label>
          <input id="subUnits" type="number" value="3">
        </div>

        <div class="form-group full">
          <label>Description</label>
          <input id="subDesc" required>
        </div>

        <div class="form-group">
          <label>Year</label>
          <select id="subYear">
            <option>1st Year</option>
            <option>2nd Year</option>
            <option>3rd Year</option>
            <option>4th Year</option>
          </select>
        </div>

        <div class="form-group">
          <label>Semester</label>
          <select id="subSem">
            <option>1st Semester</option>
            <option>2nd Semester</option>
            <option>Midyear</option>
          </select>
        </div>

        <div class="form-group">
          <label>Professor</label>
          <select id="subProf">
            ${db.professors.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}
          </select>
        </div>

        <div class="form-group">
          <label>Day</label>
          <input id="subDay" required>
        </div>

        <div class="form-group">
          <label>Start</label>
          <input id="subStart" required>
        </div>

        <div class="form-group">
          <label>End</label>
          <input id="subEnd" required>
        </div>

        <div class="form-group">
          <label>Room</label>
          <input id="subRoom" required>
        </div>

        <div class="form-group">
          <label>Section</label>
          <input id="subSection" value="BSCS-IA2024">
        </div>

        <div class="form-group">
          <label>Status</label>
          <select id="subStatus">
            <option>Currently Taking</option>
            <option>Planned</option>
            <option>Taken</option>
          </select>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Save Subject</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <div class="action-row mb">
        <select id="adminSubCourseFilter" onchange="renderAdminSubjects()">
          <option>All Courses</option>
          <option>BSCS</option>
          <option>BSIT</option>
          <option>BSED</option>
          <option>BSBA</option>
        </select>

        <select id="adminSubYearFilter" onchange="renderAdminSubjects()">
          <option>All Years</option>
          <option>1st Year</option>
          <option>2nd Year</option>
          <option>3rd Year</option>
          <option>4th Year</option>
        </select>

        <select id="adminSubSemFilter" onchange="renderAdminSubjects()">
          <option>All Semesters</option>
          <option>1st Semester</option>
          <option>2nd Semester</option>
          <option>Midyear</option>
        </select>
      </div>

      <div id="adminSubjectList" class="list"></div>
    </div>
  </div>
</section>

<section class="page" id="adminFinance">
  ${pageHeader("Fees and Accounts", "Set fees and monitor balances. Tuition can remain 0 for state university.")}
  <div class="grid-2">
    <div class="panel">
      <form id="feeForm" class="form-grid">
        <div class="form-group">
          <label>Tuition</label>
          <input id="feeTuition" type="number" value="${db.settings.tuitionFee}">
        </div>

        <div class="form-group">
          <label>Miscellaneous</label>
          <input id="feeMisc" type="number" value="${db.settings.miscFee}">
        </div>

        <div class="form-group">
          <label>Organization</label>
          <input id="feeOrg" type="number" value="${db.settings.orgFee}">
        </div>

        <div class="form-group">
          <label>Library</label>
          <input id="feeLibrary" type="number" value="${db.settings.libraryFee}">
        </div>

        <div class="form-group">
          <label>Laboratory</label>
          <input id="feeLab" type="number" value="${db.settings.labFee}">
        </div>

        <div class="form-group full">
          <button class="btn-primary">Apply Fee Settings</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Balances</h3>
      <div id="balanceList" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="adminCalendar">
  ${pageHeader("School Calendar Events", "Create events that appear on the student calendar and allow registrations.")}
  <div class="grid-2">
    <div class="panel">
      <form id="eventForm" class="form-grid">
        <div class="form-group full">
          <label>Title</label>
          <input id="eventTitle" required>
        </div>

        <div class="form-group">
          <label>Date</label>
          <input id="eventDate" type="date" required>
        </div>

        <div class="form-group full">
          <label>Description</label>
          <textarea id="eventDesc"></textarea>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Create Event</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <div id="adminEventList" class="list"></div>
    </div>
  </div>
</section>

<section class="page" id="adminMessages">
  ${pageHeader("Admin Messages", "Send internal messages to students or professors.")}
  <div class="panel">
    <form id="adminMsgForm" class="form-grid">
      <div class="form-group">
        <label>To</label>
        <select id="adminMsgTo">
          ${db.students.map((s) => `<option value="${s.id}">${fullName(s)}</option>`).join("")}
          ${db.professors.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}
        </select>
      </div>

      <div class="form-group">
        <label>Subject</label>
        <input id="adminMsgSub" required>
      </div>

      <div class="form-group full">
        <label>Body</label>
        <textarea id="adminMsgBody" required></textarea>
      </div>

      <div class="form-group full">
        <button class="btn-primary">Send Message</button>
      </div>
    </form>

    <div id="adminMsgList" class="list mt"></div>
  </div>
</section>

<section class="page" id="adminServices">
  ${pageHeader("Requests and Services", "Approve documents, respond to tickets, review library records and evaluations.")}
  <div class="grid-2">
    <div class="panel">
      <h3>Documents</h3>
      <div id="adminDocList" class="list mt"></div>
    </div>

    <div class="panel">
      <h3>Tickets</h3>
      <div id="adminTicketList" class="list mt"></div>
    </div>
  </div>

  <div class="grid-2">
    <div class="panel">
      <h3>Library</h3>
      <div id="adminBookList" class="list mt"></div>
    </div>

    <div class="panel">
      <h3>Evaluations</h3>
      <div id="adminEvalList" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="adminAnalytics">
  ${pageHeader("Analytics Center", "Charts for enrollment, finance, grades, and evaluations.")}
  <div class="grid-2">
    <div class="panel">
      <h3>Enrolled Students by Program</h3>
      <canvas class="chart mt" id="enrollChart2"></canvas>
    </div>

    <div class="panel">
      <h3>Financial Balances</h3>
      <canvas class="chart mt" id="financeChart"></canvas>
    </div>

    <div class="panel">
      <h3>Student Academic Status</h3>
      <canvas class="chart mt" id="gradeChart"></canvas>
    </div>

    <div class="panel">
      <h3>Evaluation Averages</h3>
      <canvas class="chart mt" id="adminEvalChart"></canvas>
    </div>
  </div>
</section>`;

  bindAdmin();
  refreshAdmin();
}

function bindAdmin() {
  $("#annForm").onsubmit = async (e) => {
    e.preventDefault();

    let image = "";
    const f = $("#annImage").files[0];

    if (f) image = await readFileAsDataURL(f);

    db.announcements.unshift({
      id: makeId("ANN"),
      title: $("#annTitle").value,
      body: $("#annBody").value,
      audience: $("#annAudience").value,
      author: $("#annAuthor").value,
      date: today(),
      image,
      showOnSlider: $("#annSlider").checked,
    });

    saveDB(db);
    e.target.reset();
    toast("Announcement published and slider updated.");
    refreshAdmin();
  };

  $("#regSettings").onsubmit = (e) => {
    e.preventDefault();

    db.settings.activeAcademicYear = $("#setAY").value;
    db.settings.activeSemester = $("#setSem").value;
    db.settings.registrationOpen = $("#setRegOpen").checked;

    saveDB(db);
    toast("Registration settings saved.");
    refreshAdmin();
  };

  $("#subjectForm").onsubmit = (e) => {
    e.preventDefault();

    const p = db.professors.find((x) => x.id === $("#subProf").value);

    db.subjects.unshift({
      id: makeId("SUB"),
      course: $("#subCourse").value,
      classNo: $("#subClassNo").value,
      code: $("#subCode").value,
      description: $("#subDesc").value,
      units: +$("#subUnits").value,
      year: $("#subYear").value,
      semester: $("#subSem").value,
      professorId: p.id,
      professor: p.name,
      day: $("#subDay").value,
      start: $("#subStart").value,
      end: $("#subEnd").value,
      room: $("#subRoom").value,
      section: $("#subSection").value,
      status: $("#subStatus").value,
    });

    saveDB(db);
    e.target.reset();
    refreshAdmin();
    toast("Subject created.");
  };

  $("#feeForm").onsubmit = (e) => {
    e.preventDefault();

    Object.assign(db.settings, {
      tuitionFee: +$("#feeTuition").value,
      miscFee: +$("#feeMisc").value,
      orgFee: +$("#feeOrg").value,
      libraryFee: +$("#feeLibrary").value,
      labFee: +$("#feeLab").value,
    });

    db.students.forEach((s) => {
      [
        "Tuition Fee",
        "Miscellaneous Fee",
        "Organization Fee",
        "Library Fee",
        "Laboratory Fee",
      ].forEach((n, i) => {
        let p = db.payments.find((x) => x.studentId === s.id && x.name === n);

        if (!p) {
          p = { studentId: s.id, name: n, paid: 0 };
          db.payments.push(p);
        }

        p.amount = [
          db.settings.tuitionFee,
          db.settings.miscFee,
          db.settings.orgFee,
          db.settings.libraryFee,
          db.settings.labFee,
        ][i];
      });
    });

    saveDB(db);
    refreshAdmin();
    toast("Fee settings applied.");
  };

  $("#eventForm").onsubmit = (e) => {
    e.preventDefault();

    const d = new Date($("#eventDate").value);

    db.events.unshift({
      id: makeId("EVT"),
      title: $("#eventTitle").value,
      month: d.getMonth(),
      day: d.getDate(),
      date: $("#eventDate").value,
      description: $("#eventDesc").value,
      registrants: [],
    });

    saveDB(db);
    e.target.reset();
    refreshAdmin();
    toast("Event created.");
  };

  $("#adminMsgForm").onsubmit = (e) => {
    e.preventDefault();

    sendMessage(
      "ADM-001",
      $("#adminMsgTo").value,
      $("#adminMsgSub").value,
      $("#adminMsgBody").value,
      "Sent",
    );

    e.target.reset();
    refreshAdmin();
    toast("Message sent.");
  };
}

function refreshAdmin() {
  renderStudentAdmin();

  $("#adminRecentAnns").innerHTML = db.announcements
    .slice(0, 4)
    .map((a) => notice(a.title, a.body, a.date, a.image))
    .join("");

  $("#adminAnnList").innerHTML = db.announcements
    .map(
      (a) =>
        `<div class="notice">
          ${
            a.image
              ? `<img class="admin-announcement-image" src="${a.image}" alt="announcement image">`
              : ""
          }
          <div class="notice-head">
            <h3>${a.title}</h3>
            <button class="mini-btn" onclick="delAnn('${a.id}')">Delete</button>
          </div>
          <p>${a.body}</p>
          <span class="badge">${a.audience} • Slider: ${a.showOnSlider ? "Yes" : "No"}</span>
        </div>`,
    )
    .join("");

  $("#regRequestList").innerHTML =
    db.enrollments
      .map(
        (e) =>
          `<div class="notice">
            <h3>${e.studentName}</h3>
            <p>${e.academicYear} • ${e.semester} • ${e.status}</p>
            <div class="action-row mt">
              <button class="mini-btn" onclick="setEnroll('${e.id}','Enrolled')">Approve</button>
              <button class="mini-btn" onclick="setEnroll('${e.id}','Rejected')">Reject</button>
            </div>
          </div>`,
      )
      .join("") || '<div class="notice">No registration requests.</div>';

  renderAdminSubjects();

  $("#balanceList").innerHTML = db.students
    .map((s) =>
      notice(
        fullName(s),
        `Balance: ₱${feeBalance(s.id)} • Total: ₱${feeTotal(s.id)}`,
        s.id,
      ),
    )
    .join("");

  $("#adminEventList").innerHTML =
    db.events
      .map((e) =>
        notice(
          e.title,
          `${e.description} • Registrants: ${e.registrants.length}`,
          e.date,
        ),
      )
      .join("") || '<div class="notice">No events created.</div>';

  $("#adminMsgList").innerHTML =
    db.messages
      .filter((m) => m.from === "ADM-001" || m.to === "ADM-001")
      .map((m) => notice(m.subject, m.body, `${m.from} → ${m.to} • ${m.date}`))
      .join("") || '<div class="notice">No messages.</div>';

  $("#adminDocList").innerHTML =
    db.documents
      .map(
        (d) =>
          `<div class="notice">
            <h3>${d.type}</h3>
            <p>${d.studentId} • ${d.status}</p>
            <button class="mini-btn" onclick="setDoc('${d.id}','Ready')">Mark Ready</button>
          </div>`,
      )
      .join("") || '<div class="notice">No document requests.</div>';

  $("#adminTicketList").innerHTML =
    db.tickets
      .map(
        (t) =>
          `<div class="notice">
            <h3>${t.subject}</h3>
            <p>${t.studentId} • ${t.status}</p>
            <button class="mini-btn" onclick="setTicket('${t.id}','Closed')">Close</button>
          </div>`,
      )
      .join("") || '<div class="notice">No tickets.</div>';

  $("#adminBookList").innerHTML =
    db.books
      .map((b) =>
        notice(b.title, `Student: ${b.studentId} • Due: ${b.due}`, b.status),
      )
      .join("") || '<div class="notice">No library records.</div>';

  $("#adminEvalList").innerHTML =
    db.evaluations
      .map((e) =>
        notice(
          e.subjectCode,
          e.comment || "No comment",
          `P:${e.professorRating} S:${e.subjectRating} School:${e.schoolRating}`,
        ),
      )
      .join("") || '<div class="notice">No evaluations.</div>';

  drawCharts();
}

function renderStudentAdmin() {
  const q = ($("#studentSearch")?.value || "").toLowerCase();

  $("#adminStudentRows").innerHTML =
    db.students
      .filter((s) =>
        `${s.id} ${fullName(s)} ${s.program} ${s.email}`
          .toLowerCase()
          .includes(q),
      )
      .map(
        (s) =>
          `<tr>
            <td>${s.id}</td>
            <td>
              <b>${fullName(s)}</b><br>
              ${s.email}<br>
              ${
                s.profilePhoto
                  ? `<img class="admin-student-photo" src="${s.profilePhoto}" alt="student profile photo">`
                  : ""
              }
            </td>
            <td>${s.program}<br>${s.section}</td>
            <td>${s.status}</td>
            <td><span class="badge">${s.enrollmentStatus}</span></td>
            <td>${s.contact}<br>${s.address}</td>
            <td>${s.emergencyName || "N/A"}<br>${s.emergencyContact || "N/A"}</td>
            <td>
              <button class="mini-btn" onclick="approveStudent('${s.id}')">Approve</button>
              <button class="mini-btn" onclick="toggleLatin('${s.id}')">Latin: ${s.latinHonorEligible ? "Yes" : "No"}</button>
            </td>
          </tr>`,
      )
      .join("") || '<tr><td colspan="8">No students found.</td></tr>';
}

/* EDITED: Added filterable admin subject rendering. */
function renderAdminSubjects() {
  const course = $("#adminSubCourseFilter")?.value || "All Courses";
  const year = $("#adminSubYearFilter")?.value || "All Years";
  const sem = $("#adminSubSemFilter")?.value || "All Semesters";

  $("#adminSubjectList").innerHTML =
    db.subjects
      .filter(
        (s) =>
          (course === "All Courses" || s.course === course) &&
          (year === "All Years" || s.year === year) &&
          (sem === "All Semesters" || s.semester === sem),
      )
      .map(
        (s) =>
          `<div class="notice">
            <div class="notice-head">
              <h3>${s.code} - ${s.description}</h3>
              <button class="mini-btn" onclick="delSub('${s.id}')">Delete</button>
            </div>
            <p>
              Class No. ${s.classNo || "N/A"} • ${s.course || "N/A"} • ${s.year} • ${s.semester}<br>
              ${s.professor} • ${s.day} ${s.start}-${s.end} • ${s.room} • ${s.section}
            </p>
            <span class="badge">${s.status}</span>
          </div>`,
      )
      .join("") || '<div class="notice">No subjects found for this filter.</div>';
}

function approveStudent(id) {
  const s = db.students.find((x) => x.id === id);

  if (!s) return;

  s.enrollmentStatus = "Enrolled";

  const e = db.enrollments.find((x) => x.studentId === id);

  if (e) e.status = "Enrolled";

  saveDB(db);
  refreshAdmin();
  toast("Student approved.");
}

function toggleLatin(id) {
  const s = db.students.find((x) => x.id === id);

  if (!s) return;

  s.latinHonorEligible = !s.latinHonorEligible;

  saveDB(db);
  refreshAdmin();
}

function delAnn(id) {
  db.announcements = db.announcements.filter((a) => a.id !== id);

  saveDB(db);
  refreshAdmin();
}

function delSub(id) {
  db.subjects = db.subjects.filter((s) => s.id !== id);

  saveDB(db);
  refreshAdmin();
}

function setEnroll(id, status) {
  const e = db.enrollments.find((x) => x.id === id);

  if (!e) return;

  e.status = status;

  const s = db.students.find((x) => x.id === e.studentId);

  if (s) s.enrollmentStatus = status;

  saveDB(db);
  refreshAdmin();
}

function setDoc(id, status) {
  const d = db.documents.find((d) => d.id === id);

  if (!d) return;

  d.status = status;

  saveDB(db);
  refreshAdmin();
}

function setTicket(id, status) {
  const t = db.tickets.find((t) => t.id === id);

  if (!t) return;

  t.status = status;

  saveDB(db);
  refreshAdmin();
}

/* =========================================================
   SECTION: ADMIN DISPLAY / FORMAT HELPERS
   Keeps display labels clean without changing the saved data.
   ========================================================= */

function getStudentFinanceLabel(student) {
  if (!student) return "N/A";

  const firstName = String(student.firstName || "").trim();
  const lastName = String(student.lastName || "").trim();

  const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : "S";

  if (lastName) {
    return `${firstInitial}. ${lastName.toUpperCase()}`;
  }

  const fallbackName = String(fullName(student) || student.id || "Student").trim();
  const nameParts = fallbackName.split(/\s+/).filter(Boolean);
  const fallbackLast = nameParts.length > 1 ? nameParts[nameParts.length - 1] : fallbackName;

  return `${firstInitial}. ${String(fallbackLast).toUpperCase()}`;
}

function formatChartNumber(value) {
  return Number(value || 0).toLocaleString("en-PH");
}

function formatChartCurrency(value) {
  return `₱${formatChartNumber(value)}`;
}

function avg(field) {
  return db.evaluations.length
    ? +(
        db.evaluations.reduce((a, b) => a + (+b[field] || 0), 0) /
        db.evaluations.length
      ).toFixed(2)
    : 0;
}

/* =========================================================
   EDITED: ADMIN ANALYTICS CHART HELPERS
   These functions draw charts using plain JavaScript canvas.
   No external chart library is needed.
   ========================================================= */


function prepareChartCanvas(selector) {
  const canvas = document.querySelector(selector);

  if (!canvas) return null;

  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();

  if (!rect.width || !rect.height) return null;

  const ratio = window.devicePixelRatio || 1;

  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  return {
    canvas,
    ctx,
    width: rect.width,
    height: rect.height,
  };
}

function getChartColors() {
  const css = getComputedStyle(document.body);
  const isDark = document.body.classList.contains("dark");
  const blue = (css.getPropertyValue("--sage") || "#27458e").trim() || "#27458e";
  const red = (css.getPropertyValue("--maroon") || "#de232a").trim() || "#de232a";
  const yellow = (css.getPropertyValue("--khaki") || "#fbdc05").trim() || "#fbdc05";

  return {
    blue,
    red,
    yellow,
    white: "#ffffff",
    navy: adjustHexColor(blue, -18),
    deepRed: adjustHexColor(red, -16),
    gold: adjustHexColor(yellow, -12),
    text: (css.getPropertyValue("--text") || (isDark ? "#ffffff" : "#18233f")).trim(),
    muted: (css.getPropertyValue("--muted") || (isDark ? "#dbe6ff" : "#51627f")).trim(),
    grid: isDark ? "rgba(251, 220, 5, 0.16)" : "rgba(39, 69, 142, 0.16)",
    frame: isDark ? "rgba(10, 20, 40, 0.88)" : "rgba(255, 255, 255, 0.94)",
    panel: isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(255, 255, 255, 0.78)",
    panelBorder: isDark ? "rgba(251, 220, 5, 0.16)" : "rgba(39, 69, 142, 0.14)",
    shadow: isDark ? "rgba(0, 0, 0, 0.30)" : "rgba(39, 69, 142, 0.14)",
  };
}

function adjustHexColor(hex, amount = 0) {
  const safe = String(hex || "").trim().replace("#", "");

  if (safe.length !== 3 && safe.length !== 6) return hex || "#27458e";

  const normalized = safe.length === 3
    ? safe.split("").map((c) => c + c).join("")
    : safe;

  const num = parseInt(normalized, 16);
  const clamp = (value) => Math.max(0, Math.min(255, value));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);

  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function hexToRgba(hex, alpha = 1) {
  const safe = String(hex || "").trim().replace("#", "");

  if (safe.length !== 3 && safe.length !== 6) {
    return `rgba(39, 69, 142, ${alpha})`;
  }

  const normalized = safe.length === 3
    ? safe.split("").map((c) => c + c).join("")
    : safe;

  const num = parseInt(normalized, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fillRoundedRect(ctx, x, y, width, height, radius, fillStyle, strokeStyle = "", lineWidth = 0) {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = fillStyle;
  ctx.fill();

  if (strokeStyle && lineWidth > 0) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawChartSurface(ctx, width, height, colors) {
  const isDark = document.body.classList.contains("dark");
  const surface = isDark ? "rgba(10, 20, 40, 0.92)" : colors.white;

  fillRoundedRect(
    ctx,
    0.5,
    0.5,
    width - 1,
    height - 1,
    18,
    surface,
    colors.panelBorder,
    1,
  );

  ctx.save();
  ctx.fillStyle = colors.blue;
  ctx.globalAlpha = isDark ? 0.22 : 0.10;
  ctx.fillRect(14, 14, width - 28, 8);

  ctx.fillStyle = colors.yellow;
  ctx.globalAlpha = isDark ? 0.22 : 0.16;
  ctx.fillRect(14, height - 24, width - 28, 7);
  ctx.restore();
}

function getBarColor(colors, index) {
  const palette = [
    colors.blue,
    colors.red,
    colors.yellow,
    colors.navy,
    colors.deepRed,
    colors.gold,
  ];

  return palette[index % palette.length];
}

function getReadableTextColor(fillColor, colors) {
  const safe = String(fillColor || "").replace("#", "");
  const normalized = safe.length === 3
    ? safe.split("").map((c) => c + c).join("")
    : safe;

  if (normalized.length !== 6) return colors.white;

  const num = parseInt(normalized, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 150 ? colors.blue : colors.white;
}

function draw3DBar(ctx, x, y, width, height, colors, index) {
  const fillColor = getBarColor(colors, index);
  const safeHeight = Math.max(height, 0);
  const barY = y + (height <= 0 ? 0 : 0);
  const depthX = Math.min(13, Math.max(8, width * 0.20));
  const depthY = Math.min(11, Math.max(7, width * 0.15));
  const radius = 10;

  if (safeHeight <= 0) {
    ctx.save();
    ctx.strokeStyle = hexToRgba(colors.blue, 0.20);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.shadowColor = hexToRgba(colors.shadow, 0.45);
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  fillRoundedRect(ctx, x + 6, barY + 8, width, safeHeight, radius, "rgba(20, 33, 66, 0.16)");
  ctx.restore();

  ctx.save();

  ctx.fillStyle = adjustHexColor(fillColor, -24);
  ctx.beginPath();
  ctx.moveTo(x + width, barY + depthY);
  ctx.lineTo(x + width + depthX, barY);
  ctx.lineTo(x + width + depthX, barY + safeHeight - depthY);
  ctx.lineTo(x + width, barY + safeHeight);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = adjustHexColor(fillColor, 26);
  ctx.beginPath();
  ctx.moveTo(x + radius, barY);
  ctx.lineTo(x + width, barY);
  ctx.lineTo(x + width + depthX, barY - depthY);
  ctx.lineTo(x + radius + depthX, barY - depthY);
  ctx.closePath();
  ctx.fill();

  fillRoundedRect(ctx, x, barY, width, safeHeight, radius, fillColor);

  ctx.globalAlpha = 0.22;
  ctx.fillStyle = colors.white;
  fillRoundedRect(ctx, x + 6, barY + 7, Math.max(width * 0.28, 8), Math.max(safeHeight - 14, 0), 7, colors.white);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = hexToRgba(colors.white, 0.76);
  ctx.lineWidth = 1.35;
  roundedRectPath(ctx, x + 1.5, barY + 1.5, Math.max(width - 3, 0), Math.max(safeHeight - 3, 0), radius - 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(colors.blue, 0.18);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + width, barY + depthY);
  ctx.lineTo(x + width + depthX, barY);
  ctx.lineTo(x + width + depthX, barY + safeHeight - depthY);
  ctx.lineTo(x + width, barY + safeHeight);
  ctx.stroke();

  ctx.restore();
}

function drawYAxisGrid(
  ctx,
  paddingLeft,
  paddingTop,
  chartHeight,
  width,
  paddingRight,
  maxValue,
  colors,
  minValue = 0,
  steps = 4,
  formatter = null,
) {
  ctx.save();
  ctx.strokeStyle = colors.grid;
  ctx.setLineDash([5, 6]);
  ctx.lineWidth = 1;

  for (let i = 0; i <= steps; i++) {
    const y = paddingTop + (chartHeight / steps) * i;

    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    ctx.stroke();

    const gridValue = maxValue - ((maxValue - minValue) / steps) * i;
    const label = typeof formatter === "function"
      ? formatter(gridValue)
      : Number.isInteger(gridValue)
        ? String(Math.round(gridValue))
        : gridValue.toFixed(1);

    ctx.fillStyle = colors.muted;
    ctx.font = "700 10px Inter, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(label, paddingLeft - 10, y + 4);
  }

  ctx.restore();
}

function drawAdminBarChart(selector, labels, values, chartTitle, options = {}) {
  const chart = prepareChartCanvas(selector);

  if (!chart) return;

  const { ctx, width, height } = chart;
  const colors = getChartColors();

  drawChartSurface(ctx, width, height, colors);

  const cleanValues = values.map((v) => Number(v) || 0);
  const maxValue = Math.max(...cleanValues, 1);

  const paddingLeft = 62;
  const paddingRight = 26;
  const paddingTop = 52;
  const paddingBottom = 62;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const chartPanelFill = document.body.classList.contains("dark")
    ? "rgba(255, 255, 255, 0.035)"
    : "rgba(255, 255, 255, 0.72)";

  fillRoundedRect(
    ctx,
    paddingLeft - 10,
    paddingTop - 16,
    chartWidth + 18,
    chartHeight + 30,
    16,
    chartPanelFill,
    colors.panelBorder,
    1,
  );

  ctx.fillStyle = colors.blue;
  ctx.font = "900 14px Inter, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(chartTitle, paddingLeft, 28);

  drawYAxisGrid(
    ctx,
    paddingLeft,
    paddingTop,
    chartHeight,
    width,
    paddingRight,
    maxValue,
    colors,
    0,
    4,
    options.yAxisFormatter || null,
  );

  ctx.save();
  ctx.strokeStyle = hexToRgba(colors.blue, 0.32);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(paddingLeft, paddingTop + chartHeight + 0.5);
  ctx.lineTo(width - paddingRight, paddingTop + chartHeight + 0.5);
  ctx.stroke();
  ctx.restore();

  const barCount = cleanValues.length || 1;
  const gap = Math.max(14, Math.min(24, chartWidth * 0.04));
  const barWidth = Math.max(
    24,
    Math.min(82, (chartWidth - gap * (barCount - 1) - 8) / barCount),
  );

  const totalBarsWidth = barWidth * barCount + gap * (barCount - 1);
  const startX = paddingLeft + Math.max((chartWidth - totalBarsWidth) / 2, 0);

  cleanValues.forEach((value, index) => {
    const x = startX + index * (barWidth + gap);
    const barHeight = maxValue ? (value / maxValue) * chartHeight : 0;
    const y = paddingTop + chartHeight - barHeight;

    draw3DBar(ctx, x, y, barWidth, Math.max(barHeight, 0), colors, index);

    const formattedValue = typeof options.valueFormatter === "function"
      ? options.valueFormatter(value)
      : String(value);

    ctx.save();
    /* EDITED: Chart value labels use dark text for readability on light chart panels. */
    ctx.fillStyle = colors.text;
    ctx.font = "900 13px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = hexToRgba(colors.white, 0.92);
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
    ctx.fillText(formattedValue, x + barWidth / 2, Math.max(y - 10, paddingTop - 2));
    ctx.restore();

    const rawLabel = typeof options.labelFormatter === "function"
      ? options.labelFormatter(labels[index], index)
      : String(labels[index] || "");

    const shortLabel = rawLabel.length > 14 ? rawLabel.slice(0, 13) + "…" : rawLabel;

    ctx.save();
    ctx.fillStyle = colors.text;
    ctx.font = "800 10px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(shortLabel, x + barWidth / 2, height - 22);
    ctx.restore();
  });
}

function drawAdminLineChart(selector, labels, values, chartTitle) {
  const chart = prepareChartCanvas(selector);

  if (!chart) return;

  const { ctx, width, height } = chart;
  const colors = getChartColors();

  drawChartSurface(ctx, width, height, colors);

  const cleanValues = values.map((v) => Number(v) || 0);
  const maxValue = Math.max(...cleanValues, 5);
  const minValue = Math.min(...cleanValues, 0);

  const paddingLeft = 54;
  const paddingRight = 26;
  const paddingTop = 52;
  const paddingBottom = 58;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const chartPanelFill = document.body.classList.contains("dark")
    ? "rgba(255, 255, 255, 0.035)"
    : "rgba(255, 255, 255, 0.72)";

  fillRoundedRect(
    ctx,
    paddingLeft - 10,
    paddingTop - 16,
    chartWidth + 18,
    chartHeight + 26,
    16,
    chartPanelFill,
    colors.panelBorder,
    1,
  );

  ctx.fillStyle = colors.blue;
  ctx.font = "900 14px Inter, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(chartTitle, paddingLeft, 28);

  drawYAxisGrid(
    ctx,
    paddingLeft,
    paddingTop,
    chartHeight,
    width,
    paddingRight,
    maxValue,
    colors,
    minValue,
  );

  const points = cleanValues.map((value, index) => {
    const x =
      paddingLeft +
      (chartWidth / Math.max(cleanValues.length - 1, 1)) * index;

    const y =
      paddingTop +
      chartHeight -
      ((value - minValue) / Math.max(maxValue - minValue, 1)) * chartHeight;

    return { x, y, value };
  });

  if (points.length) {
    ctx.save();
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.lineTo(points[points.length - 1].x, paddingTop + chartHeight);
    ctx.lineTo(points[0].x, paddingTop + chartHeight);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(colors.blue, document.body.classList.contains("dark") ? 0.10 : 0.08);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y + 5);
      else ctx.lineTo(point.x, point.y + 5);
    });
    ctx.strokeStyle = hexToRgba(colors.navy, 0.20);
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = colors.blue;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = hexToRgba(colors.shadow, 0.45);
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.stroke();
    ctx.restore();
  }

  points.forEach((point, index) => {
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = hexToRgba(colors.blue, 0.16);
    ctx.arc(point.x, point.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const pointFill = getBarColor(colors, index);

    ctx.save();
    ctx.beginPath();
    ctx.arc(point.x + 3, point.y + 4, 6.8, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(colors.navy, 0.18);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(point.x, point.y, 6.8, 0, Math.PI * 2);
    ctx.fillStyle = pointFill;
    ctx.fill();
    ctx.strokeStyle = getReadableTextColor(pointFill, colors);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(point.x - 2, point.y - 2, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(colors.white, 0.80);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = colors.text;
    ctx.font = "900 11px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(point.value), point.x, point.y - 14);
    ctx.restore();

    const label = String(labels[index] || "");
    const shortLabel = label.length > 11 ? label.slice(0, 10) + "…" : label;

    ctx.save();
    ctx.fillStyle = colors.text;
    ctx.font = "800 10px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(shortLabel, point.x, height - 20);
    ctx.restore();
  });
}

/* =========================================================
   EDITED: ADMIN ANALYTICS CHART DATA
   These charts use your existing db data from data.js.
   ========================================================= */

function getProgramLabel(student) {
  if (!student) return "Unknown";

  return String(
    student.program ||
    student.course ||
    student.department ||
    "Unknown Program",
  ).trim();
}

function isStudentCurrentlyEnrolled(student) {
  if (!student) return false;

  const studentStatus = String(student.enrollmentStatus || student.status || "").toLowerCase();
  const hasEnrolledRecord = db.enrollments.some(
    (enrollment) =>
      enrollment.studentId === student.id &&
      String(enrollment.status || "").toLowerCase() === "enrolled",
  );

  return hasEnrolledRecord || studentStatus.includes("enrolled");
}

function getEnrolledStudentsByProgram() {
  const grouped = new Map();

  db.students
    .filter(isStudentCurrentlyEnrolled)
    .forEach((student) => {
      const label = getProgramLabel(student);
      grouped.set(label, (grouped.get(label) || 0) + 1);
    });

  if (!grouped.size) {
    return { labels: ["No Data"], values: [0] };
  }

  return {
    labels: [...grouped.keys()],
    values: [...grouped.values()],
  };
}

function getStudentAcademicStatus(student) {
  const rawStatus = String(`${student?.academicStatus || ""} ${student?.status || ""} ${student?.enrollmentStatus || ""}`).toLowerCase();

  if (rawStatus.includes("loa") || rawStatus.includes("leave of absence")) return "LOA";
  if (rawStatus.includes("drop")) return "Dropped Out";

  const studentGrades = db.grades.filter((grade) => grade.studentId === student.id);
  const gradeRemarks = studentGrades
    .map((grade) => String(`${grade.remarks || ""} ${grade.status || ""} ${grade.grade || ""} ${grade.finalGrade || ""}`).toLowerCase())
    .join(" ");

  if (gradeRemarks.includes("inc") || gradeRemarks.includes("incomplete")) return "INC";

  return "Complete";
}

function getStudentAcademicStatusCounts() {
  const statusLabels = ["Complete", "INC", "Dropped Out", "LOA"];
  const counts = Object.fromEntries(statusLabels.map((label) => [label, 0]));

  db.students.forEach((student) => {
    const status = getStudentAcademicStatus(student);
    counts[status] = (counts[status] || 0) + 1;
  });

  return {
    labels: statusLabels,
    values: statusLabels.map((label) => counts[label] || 0),
  };
}

function drawCharts() {
  /* Enrolled Students by Program chart */
  const programAnalytics = getEnrolledStudentsByProgram();

  drawAdminBarChart(
    "#enrollChart",
    programAnalytics.labels,
    programAnalytics.values,
    "Enrolled Students by Program",
  );

  drawAdminBarChart(
    "#enrollChart2",
    programAnalytics.labels,
    programAnalytics.values,
    "Enrolled Students by Program",
  );

  /* Financial Balances chart */
  const studentLabels = db.students.length
    ? db.students.map((s) => getStudentFinanceLabel(s))
    : ["No Data"];

  const balanceValues = db.students.length
    ? db.students.map((s) => feeBalance(s.id))
    : [0];

  drawAdminBarChart(
    "#financeChart",
    studentLabels,
    balanceValues,
    "Student Balances",
    {
      labelFormatter: (label) => label,
      valueFormatter: (value) => formatChartCurrency(value),
      yAxisFormatter: (value) => formatChartCurrency(Math.round(value)),
    },
  );

  /* Student Academic Status chart */
  const academicStatusAnalytics = getStudentAcademicStatusCounts();

  drawAdminBarChart(
    "#gradeChart",
    academicStatusAnalytics.labels,
    academicStatusAnalytics.values,
    "Student Academic Status",
  );

  /* Evaluation Averages line chart */
  drawAdminLineChart(
    "#adminEvalChart",
    ["Professor", "Subject", "School"],
    [avg("professorRating"), avg("subjectRating"), avg("schoolRating")],
    "Evaluation Averages",
  );
}

/* =========================================================
   EDITED: RELIABLE ADMIN CHART REDRAW EVENTS
   Charts are canvas-based, so they must redraw after page layout is visible.
   ========================================================= */

let adminChartResizeTimer = null;

function queueAdminChartRedraw(delay = 80) {
  window.setTimeout(() => {
    requestAnimationFrame(() => {
      drawCharts();
    });
  }, delay);
}

window.addEventListener("load", () => {
  queueAdminChartRedraw(120);
});

window.addEventListener("resize", () => {
  clearTimeout(adminChartResizeTimer);
  adminChartResizeTimer = setTimeout(() => {
    drawCharts();
  }, 140);
});