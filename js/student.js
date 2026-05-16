/* student.js contains all student-only functions and screens. */

const auth = requireRole("student");
const stu = currentStudent();

/* EDITED: Removed emojis from student sidebar menu. */
const studentMenu = [
  { id: "overview", label: "Overview", icon: "OV" },
  { id: "messages", label: "Messages", icon: "MS" },
  { id: "section", label: "Section Offering", icon: "SO" },
  { id: "registration", label: "Registration", icon: "RG" },
  { id: "profile", label: "Profile", icon: "PR" },
  { id: "schedule", label: "Schedule", icon: "SC" },
  { id: "grades", label: "Grades", icon: "GR" },
  { id: "account", label: "Account", icon: "AC" },
  { id: "calendar", label: "School Calendar", icon: "CL" },
  { id: "evaluation", label: "Evaluation", icon: "EV" },
  { id: "services", label: "Services", icon: "SV" },
];

createPortalShell("student", studentMenu);
renderStudent();
showPage("overview");

function renderStudent() {
  const totalUnits = db.subjects
    .filter((s) => s.status === "Currently Taking")
    .reduce((a, b) => a + b.units, 0);

  $("#mainArea").innerHTML = `
<section class="page" id="overview">
  ${pageHeader(`Welcome, ${fullName(stu)}`, `Status: ${stu.status} • ${stu.program} • ${stu.section}`)}
  <div class="grid-4">
    ${metric("Enrollment", stu.enrollmentStatus)}
    ${metric("GWA", stu.gwa || "N/A")}
    ${metric("Current Units", totalUnits)}
    ${metric("Balance", `₱${feeBalance(stu.id)}`)}
  </div>

  <div class="grid-2 mt">
    <div class="panel">
      <h3>Latest Announcements</h3>
      <div class="list mt" id="studentAnnouncements"></div>
    </div>

    <div class="panel">
      <h3>Class Stream</h3>
      <div class="list mt" id="studentPosts"></div>
    </div>
  </div>

  <div class="panel">
    <h3>Attendance Snapshot</h3>
    <canvas class="chart mt" id="attendanceChart"></canvas>
  </div>
</section>

<section class="page" id="messages">
  ${pageHeader("Portal Messages", "Internal email-style messaging with inbox, sent, drafts, and trash.")}
  <div class="panel mail-layout">
    <div class="mail-folders">
      <button onclick="renderMail('Inbox')">Inbox</button>
      <button onclick="renderMail('Draft')">Draft</button>
      <button onclick="renderMail('Sent')">Sent</button>
      <button onclick="renderMail('Trash')">Trash</button>
    </div>

    <div>
      <form id="composeForm" class="form-grid">
        <div class="form-group">
          <label>To</label>
          <input id="mailTo" value="Admin Office">
        </div>

        <div class="form-group">
          <label>Subject</label>
          <input id="mailSubject" required>
        </div>

        <div class="form-group full">
          <label>Message</label>
          <textarea id="mailBody" required></textarea>
        </div>

        <div class="form-group full action-row">
          <button class="btn-primary">Send</button>
          <button class="btn-soft" type="button" onclick="saveDraft()">Save Draft</button>
        </div>
      </form>

      <div class="list mt" id="mailList"></div>
    </div>
  </div>
</section>

<section class="page" id="section">
  ${pageHeader("Section Offering", "Subjects taken and currently taking with codes, units, descriptions, and professors.")}
  <div class="panel">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Class No.</th>
            <th>Course</th>
            <th>Code</th>
            <th>Description</th>
            <th>Units</th>
            <th>Year</th>
            <th>Semester</th>
            <th>Professor</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="sectionRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="registration">
  ${pageHeader("Registration", "Register for next semester only when admin opens registration.")}
  <div class="grid-2">
    <div class="panel">
      <h3>Registration Status</h3>
      <p class="muted mt">Current setting: <b>${db.settings.registrationOpen ? "OPEN" : "CLOSED"}</b></p>
      <p class="muted">Academic Year: ${db.settings.activeAcademicYear} • ${db.settings.activeSemester}</p>
      <button class="btn-primary mt" onclick="submitRegistration()">Register Selected Subjects</button>
    </div>

    <div class="panel">
      <h3>Subject Selection</h3>
      <div id="regSubjects" class="list mt"></div>
    </div>
  </div>
</section>

<!-- EDITED: Expanded student profile with photo upload and additional personal information. -->
<!-- EDITED: Fixed student profile UI.
     - Profile photo is now 2x2 style.
     - Removed redundant emergency contact field.
     - Photo upload reflects on sidebar profile card.
-->
<section class="page" id="profile">
  ${pageHeader("Student Profile", "Update your personal data. Admin can also view these records.")}
  <div class="panel student-profile-panel">
    <div class="profile-photo-box">
      <img
        class="profile-photo-preview"
        id="profilePhotoPreview"
        src="${stu.profilePhoto || "assets/PNU_Logo.jpg"}"
        alt="Student profile photo"
      >

      <div class="profile-photo-details">
        <h3>Profile Photo</h3>
        <p class="muted small">Upload or change your 2x2 student profile picture.</p>
        <input id="profilePhotoInput" type="file" accept="image/*">
      </div>
    </div>

    <form id="profileForm" class="form-grid three">
      <div class="form-group">
        <label>First Name</label>
        <input id="pFirst" value="${escapeHTML(stu.firstName)}">
      </div>

      <div class="form-group">
        <label>Last Name</label>
        <input id="pLast" value="${escapeHTML(stu.lastName)}">
      </div>

      <div class="form-group">
        <label>Status</label>
        <select id="pStatus">
          <option ${stu.status === "Regular" ? "selected" : ""}>Regular</option>
          <option ${stu.status === "Irregular" ? "selected" : ""}>Irregular</option>
          <option ${stu.status === "Transferee" ? "selected" : ""}>Transferee</option>
          <option ${stu.status === "Returnee" ? "selected" : ""}>Returnee</option>
        </select>
      </div>

      <div class="form-group">
        <label>Email</label>
        <input id="pEmail" type="email" value="${escapeHTML(stu.email)}">
      </div>

      <div class="form-group">
        <label>Contact Number</label>
        <input id="pContact" value="${escapeHTML(stu.contact)}">
      </div>

      <div class="form-group">
        <label>Birth Date</label>
        <input id="pBirthDate" type="date" value="${escapeHTML(stu.birthDate || "")}">
      </div>

      <div class="form-group">
        <label>Gender</label>
        <select id="pGender">
          <option value="">Select Gender</option>
          <option ${stu.gender === "Male" ? "selected" : ""}>Male</option>
          <option ${stu.gender === "Female" ? "selected" : ""}>Female</option>
          <option ${stu.gender === "Prefer not to say" ? "selected" : ""}>Prefer not to say</option>
        </select>
      </div>

      <div class="form-group">
        <label>Nationality</label>
        <input id="pNationality" value="${escapeHTML(stu.nationality || "Filipino")}">
      </div>

      <div class="form-group">
        <label>Civil Status</label>
        <select id="pCivilStatus">
          <option ${stu.civilStatus === "Single" ? "selected" : ""}>Single</option>
          <option ${stu.civilStatus === "Married" ? "selected" : ""}>Married</option>
          <option ${stu.civilStatus === "Widowed" ? "selected" : ""}>Widowed</option>
        </select>
      </div>

      <div class="form-group full">
        <label>Place of Birth</label>
        <input id="pPlaceOfBirth" value="${escapeHTML(stu.placeOfBirth || "")}">
      </div>

      <div class="form-group">
        <label>Guardian Name</label>
        <input id="pGuardianName" value="${escapeHTML(stu.guardianName || "")}">
      </div>

      <div class="form-group">
        <label>Guardian Contact Number</label>
        <input id="pGuardianContact" value="${escapeHTML(stu.guardianContact || "")}">
      </div>

      <div class="form-group">
        <label>Emergency Contact Name</label>
        <input id="pEmergencyName" value="${escapeHTML(stu.emergencyName || "")}">
      </div>

      <div class="form-group">
        <label>Emergency Contact Number</label>
        <input id="pEmergencyContact" value="${escapeHTML(stu.emergencyContact || "")}">
      </div>

      <div class="form-group full">
        <label>Address</label>
        <textarea id="pAddress">${escapeHTML(stu.address)}</textarea>
      </div>

      <div class="form-group full">
        <button class="btn-primary">Save Profile</button>
      </div>
    </form>
  </div>
</section>

<section class="page" id="schedule">
  ${pageHeader("Class Schedule", "Filter by year and semester. Shows Mon-Sat, subject, time, professor, and room.")}
  ${yearSemFilters("schedule")}
  <div class="panel">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Subject</th>
            <th>Time</th>
            <th>Professor</th>
            <th>Location</th>
            <th>Section</th>
          </tr>
        </thead>
        <tbody id="scheduleRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="grades">
  ${pageHeader("Grades Summary", stu.latinHonorEligible ? "Status: Eligible for Latin Honors" : "Status: Not eligible anymore")}
  ${yearSemFilters("grades")}
  <div class="panel">
    <div class="grid-3 mb">
      ${metric("GWA", stu.gwa || "N/A")}
      ${metric("Latin Honors", stu.latinHonorEligible ? "Eligible" : "Not Eligible")}
      ${metric("Records", db.grades.filter((g) => g.studentId === stu.id).length)}
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Year</th>
            <th>Semester</th>
            <th>Code</th>
            <th>Description</th>
            <th>Units</th>
            <th>Grade</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody id="gradeRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="account">
  ${pageHeader("Student Account", "Tuition is set to 0 by default for a state university. Admin can edit fees.")}
  <div class="panel">
    <div class="grid-3 mb">
      ${metric("Total Fees", `₱${feeTotal(stu.id)}`)}
      ${metric("Balance", `₱${feeBalance(stu.id)}`)}
      ${metric("Tuition", `₱${db.settings.tuitionFee}`)}
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Fee</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Balance</th>
          </tr>
        </thead>
        <tbody id="paymentRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="calendar">
  ${pageHeader("School Calendar", "Actual monthly event calendar. Students can register per event.")}
  <div class="panel">
    <div class="calendar" id="calendarGrid"></div>
  </div>
</section>

<section class="page" id="evaluation">
  ${pageHeader("Evaluation", "Submit one 1-5 scale evaluation per enrolled subject per semester.")}
  <div class="grid-2">
    <div class="panel">
      <form id="evalForm" class="form-grid">
        <div class="form-group full">
          <label>Subject</label>
          <select id="evalSubject">${subjectOptions()}</select>
        </div>

        <div class="form-group">
          <label>Professor Rating</label>
          <input type="number" id="rateProf" min="1" max="5" value="5">
        </div>

        <div class="form-group">
          <label>Subject Rating</label>
          <input type="number" id="rateSubj" min="1" max="5" value="5">
        </div>

        <div class="form-group">
          <label>School Rating</label>
          <input type="number" id="rateSchool" min="1" max="5" value="5">
        </div>

        <div class="form-group full">
          <label>Comment</label>
          <textarea id="evalComment"></textarea>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Submit Evaluation</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Submitted Evaluations</h3>
      <div id="evalList" class="list mt"></div>
    </div>
  </div>
</section>

<section class="page" id="services">
  ${pageHeader("Student Services", "Extra modules: document requests, tickets, library, and personal tasks.")}
  <div class="grid-2">
    <div class="panel">
      <h3>Document Requests</h3>

      <form id="docForm" class="form-grid mt">
        <div class="form-group">
          <label>Document</label>
          <select id="docType">
            <option>Certificate of Enrollment</option>
            <option>Transcript of Records</option>
            <option>Good Moral Certificate</option>
            <option>Student Clearance</option>
          </select>
        </div>

        <div class="form-group">
          <label>&nbsp;</label>
          <button class="btn-primary">Request</button>
        </div>
      </form>

      <!-- EDITED: Added COE print/save as PDF button. -->
      <div class="action-row mt">
        <button class="btn-soft" type="button" onclick="printCOE()">Print / Save COE as PDF</button>
      </div>

      <div id="docList" class="list mt"></div>
    </div>

    <div class="panel">
      <h3>Help Ticket / Concern</h3>

      <form id="ticketForm" class="form-grid mt">
        <div class="form-group full">
          <label>Concern</label>
          <input id="ticketSubject" required>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Submit Ticket</button>
        </div>
      </form>

      <div id="ticketList" class="list mt"></div>
    </div>
  </div>

  <div class="grid-2">
    <div class="panel">
      <h3>Library Borrowed Books</h3>
      <div id="bookList" class="list mt"></div>
    </div>

    <div class="panel">
      <h3>My To-do List</h3>

      <form id="todoForm" class="form-grid mt">
        <input id="todoText" placeholder="Add task">
        <button class="btn-soft">Add</button>
      </form>

      <div id="todoList" class="list mt"></div>
    </div>
  </div>
</section>`;

  bindStudent();
  refreshStudent();
}

function bindStudent() {
  $("#composeForm").onsubmit = (e) => {
    e.preventDefault();

    sendMessage(
      stu.id,
      $("#mailTo").value,
      $("#mailSubject").value,
      $("#mailBody").value,
      "Sent",
    );

    toast("Message sent.");
    e.target.reset();
    renderMail("Sent");
  };

  /* EDITED: Saves expanded profile information. */
  /* EDITED: Saves expanded profile information without redundant emergency fields. */
$("#profileForm").onsubmit = (e) => {
  e.preventDefault();

  Object.assign(stu, {
    firstName: $("#pFirst").value,
    lastName: $("#pLast").value,
    status: $("#pStatus").value,
    email: $("#pEmail").value,
    contact: $("#pContact").value,
    birthDate: $("#pBirthDate").value,
    gender: $("#pGender").value,
    nationality: $("#pNationality").value,
    civilStatus: $("#pCivilStatus").value,
    placeOfBirth: $("#pPlaceOfBirth").value,
    guardianName: $("#pGuardianName").value,
    guardianContact: $("#pGuardianContact").value,
    emergencyName: $("#pEmergencyName").value,
    emergencyContact: $("#pEmergencyContact").value,
    address: $("#pAddress").value,
  });

  const user = db.users.find((u) => u.id === stu.id);

  if (user) {
    user.name = fullName(stu);
    user.email = stu.email;
  }

  saveDB(db);

  /* EDITED: Updates the sidebar name after saving profile. */
  const sidebarName = document.querySelector(".profile-mini b");
  if (sidebarName) sidebarName.textContent = fullName(stu);

  toast("Profile updated.");
};

/* EDITED: Profile photo is saved, resized visually as 2x2, and reflected on sidebar. */
$("#profilePhotoInput").onchange = async (e) => {
  const file = e.target.files[0];

  if (!file) return;

  stu.profilePhoto = await readFileAsDataURL(file);

  const preview = $("#profilePhotoPreview");
  if (preview) preview.src = stu.profilePhoto;

  const sidebarPhoto = $("#sidebarProfilePhoto");
  if (sidebarPhoto) sidebarPhoto.src = stu.profilePhoto;

  saveDB(db);
  toast("Profile photo updated.");
};

  $("#evalForm").onsubmit = (e) => {
    e.preventDefault();

    const code = $("#evalSubject").value;

    const exists = db.evaluations.find(
      (x) =>
        x.studentId === stu.id &&
        x.subjectCode === code &&
        x.semester === db.settings.activeSemester,
    );

    if (exists) {
      toast("You already evaluated this subject for this semester.");
      return;
    }

    db.evaluations.push({
      id: makeId("EVAL"),
      studentId: stu.id,
      subjectCode: code,
      semester: db.settings.activeSemester,
      professorRating: +$("#rateProf").value,
      subjectRating: +$("#rateSubj").value,
      schoolRating: +$("#rateSchool").value,
      comment: $("#evalComment").value,
      date: today(),
    });

    saveDB(db);
    toast("Evaluation submitted.");
    refreshStudent();
  };

  $("#docForm").onsubmit = (e) => {
    e.preventDefault();

    db.documents.unshift({
      id: makeId("DOC"),
      studentId: stu.id,
      type: $("#docType").value,
      status: "Pending",
      date: today(),
    });

    saveDB(db);
    refreshStudent();
    toast("Document requested.");
  };

  $("#ticketForm").onsubmit = (e) => {
    e.preventDefault();

    db.tickets.unshift({
      id: makeId("TCK"),
      studentId: stu.id,
      subject: $("#ticketSubject").value,
      status: "Open",
      date: today(),
    });

    saveDB(db);
    refreshStudent();
    e.target.reset();
  };

  $("#todoForm").onsubmit = (e) => {
    e.preventDefault();

    if (!$("#todoText").value) return;

    db.todo.unshift({
      id: makeId("TODO"),
      studentId: stu.id,
      task: $("#todoText").value,
      done: false,
    });

    saveDB(db);
    refreshStudent();
    e.target.reset();
  };
}

function refreshStudent() {
  renderAnnouncementList("#studentAnnouncements", "Students");

  $("#studentPosts").innerHTML = db.classPosts
    .map((p) => notice(`${p.subjectCode}: ${p.title}`, p.body, p.date))
    .join("");

  $("#sectionRows").innerHTML = db.subjects
    .map(
      (s) =>
        `<tr><td>${s.classNo || ""}</td><td>${s.course || ""}</td><td><b>${s.code}</b></td><td>${s.description}</td><td>${s.units}</td><td>${s.year}</td><td>${s.semester}</td><td>${s.professor}</td><td><span class="badge">${s.status}</span></td></tr>`,
    )
    .join("");

  $("#regSubjects").innerHTML = db.subjects
    .filter((s) => s.status !== "Taken")
    .map(
      (s) =>
        `<label class="notice"><input type="checkbox" value="${s.code}"> <b>${s.code}</b> ${s.description} • ${s.units} units • ${s.year} • ${s.semester}</label>`,
    )
    .join("");

  scheduleRender();
  gradesRender();
  renderPayments();
  renderMail("Inbox");
  renderCalendar();
  renderEvalList();
  renderServices();

  drawBarChart(
    "#attendanceChart",
    db.attendance
      .filter((a) => a.studentId === stu.id)
      .map((a) => a.subjectCode),
    db.attendance
      .filter((a) => a.studentId === stu.id)
      .map((a) => Math.round((a.present / a.total) * 100)),
  );
}

function saveDraft() {
  db.messages.unshift({
    id: makeId("MSG"),
    from: stu.id,
    to: $("#mailTo").value,
    subject: $("#mailSubject").value || "No subject",
    body: $("#mailBody").value,
    folder: "Draft",
    date: today(),
    read: true,
  });

  saveDB(db);
  toast("Draft saved.");
  renderMail("Draft");
}

function renderMail(folder = "Inbox") {
  $("#mailList").innerHTML =
    db.messages
      .filter((m) =>
        folder === "Inbox"
          ? m.to === stu.id && m.folder === "Inbox"
          : m.from === stu.id && m.folder === folder,
      )
      .map((m) => notice(m.subject, m.body, `${m.from} → ${m.to} • ${m.date}`))
      .join("") || '<div class="notice">Empty folder.</div>';
}

function submitRegistration() {
  if (!db.settings.registrationOpen) {
    toast("Registration is currently closed by admin.");
    return;
  }

  db.enrollments.unshift({
    id: makeId("ENR"),
    studentId: stu.id,
    studentName: fullName(stu),
    academicYear: db.settings.activeAcademicYear,
    semester: db.settings.activeSemester,
    status: "Pending",
    date: today(),
  });

  saveDB(db);
  toast("Registration submitted for admin validation.");
}

function scheduleRender() {
  const y = $("#scheduleYear")?.value || "All Years";
  const s = $("#scheduleSem")?.value || "All Semesters";

  $("#scheduleRows").innerHTML = db.subjects
    .filter(
      (x) =>
        (y === "All Years" || x.year === y) &&
        (s === "All Semesters" || x.semester === s),
    )
    .map(
      (x) =>
        `<tr><td>${x.day}</td><td><b>${x.code}</b><br>${x.description}</td><td>${x.start} - ${x.end}</td><td>${x.professor}</td><td>${x.room}</td><td>${x.section}</td></tr>`,
    )
    .join("");
}

function gradesRender() {
  const y = $("#gradesYear")?.value || "All Years";
  const s = $("#gradesSem")?.value || "All Semesters";

  $("#gradeRows").innerHTML = db.grades
    .filter(
      (g) =>
        g.studentId === stu.id &&
        (y === "All Years" || g.year === y) &&
        (s === "All Semesters" || g.semester === s),
    )
    .map(
      (g) =>
        `<tr><td>${g.year}</td><td>${g.semester}</td><td>${g.code}</td><td>${g.description}</td><td>${g.units}</td><td>${g.grade}</td><td>${g.remarks}</td></tr>`,
    )
    .join("");
}

function renderPayments() {
  $("#paymentRows").innerHTML = db.payments
    .filter((p) => p.studentId === stu.id)
    .map(
      (p) =>
        `<tr><td>${p.name}</td><td>₱${p.amount}</td><td>₱${p.paid}</td><td>₱${p.amount - p.paid}</td></tr>`,
    )
    .join("");
}

function renderCalendar() {
  let html = "";

  for (let d = 1; d <= 31; d++) {
    const ev = db.events.filter((e) => e.day === d);

    html += `<div class="day"><strong>${d}</strong>${ev
      .map(
        (e) =>
          `<span class="event-chip">${e.title}</span><button class="mini-btn mt" onclick="registerEvent('${e.id}')">Register</button>`,
      )
      .join("")}</div>`;
  }

  $("#calendarGrid").innerHTML = html;
}

function registerEvent(id) {
  const e = db.events.find((x) => x.id === id);

  if (!e.registrants.includes(stu.id)) e.registrants.push(stu.id);

  saveDB(db);
  toast("Registered for event.");
  renderCalendar();
}

function renderEvalList() {
  $("#evalList").innerHTML =
    db.evaluations
      .filter((e) => e.studentId === stu.id)
      .map((e) =>
        notice(
          e.subjectCode,
          `Professor: ${e.professorRating}/5 • Subject: ${e.subjectRating}/5 • School: ${e.schoolRating}/5`,
          e.date,
        ),
      )
      .join("") || '<div class="notice">No submitted evaluations.</div>';
}

function renderServices() {
  $("#docList").innerHTML = db.documents
    .filter((d) => d.studentId === stu.id)
    .map((d) => notice(d.type, d.status, d.date))
    .join("");

  $("#ticketList").innerHTML = db.tickets
    .filter((t) => t.studentId === stu.id)
    .map((t) => notice(t.subject, t.status, t.date))
    .join("");

  $("#bookList").innerHTML =
    db.books
      .filter((b) => b.studentId === stu.id)
      .map((b) => notice(b.title, `Due: ${b.due}`, b.status))
      .join("") || '<div class="notice">No borrowed books.</div>';

  $("#todoList").innerHTML = db.todo
    .filter((t) => t.studentId === stu.id)
    .map(
      (t) =>
        `<div class="notice"><b>${t.task}</b> <button class="mini-btn" onclick="finishTodo('${t.id}')">Done</button></div>`,
    )
    .join("");
}

function finishTodo(id) {
  db.todo = db.todo.filter((t) => t.id !== id);
  saveDB(db);
  renderServices();
}

/* EDITED: Generates Certificate of Enrollment layout and opens browser print.
   Choose "Save as PDF" in the print dialog to save the COE. */
/* EDITED: Prints only the Certificate of Enrollment.
   Left logo: PNU official seal.
   Right logo: Manila/NCR seal.
   Required image files:
   assets/PNU_Official_Seal.png
   assets/Ph_seal_ncr_manila.png
*/
/* EDITED: Prints only one full COE page.
   Uses only the student's matching course/year/semester subjects first.
   Falls back to all currently taking subjects only if no match is found.
*/
/* EDITED: Prints only the COE in a separate print frame.
   Fixes:
   - only 1 PDF/page
   - Room column no longer cut
   - portal UI does not print
   - COE is fitted to one portrait letter page
*/
function printCOE() {
  const courseCode =
    stu.course ||
    (stu.program === "BS Computer Science"
      ? "BSCS"
      : stu.program === "BS Information Technology"
        ? "BSIT"
        : stu.program === "BS Business Administration"
          ? "BSBA"
          : stu.program === "BS Education"
            ? "BSED"
            : "");

  let currentSubjects = db.subjects.filter(
    (s) =>
      s.status === "Currently Taking" &&
      (!courseCode || s.course === courseCode) &&
      (!stu.yearLevel || s.year === stu.yearLevel) &&
      s.semester === db.settings.activeSemester,
  );

  /* EDITED: Fallback if exact year/semester has no subjects. */
  if (!currentSubjects.length) {
    currentSubjects = db.subjects.filter(
      (s) =>
        s.status === "Currently Taking" &&
        (!courseCode || s.course === courseCode),
    );
  }

  const totalUnits = currentSubjects.reduce(
    (sum, s) => sum + Number(s.units || 0),
    0,
  );

  const rowsHTML = currentSubjects.length
    ? currentSubjects
        .map(
          (s, i) => `
            <tr>
              <td class="center">${escapeHTML(s.classNo || 160 + i)}</td>
              <td class="center">${escapeHTML(s.code)}</td>
              <td>${escapeHTML(s.description)}</td>
              <td class="center">${escapeHTML(s.units)}</td>
              <td>${escapeHTML(`${s.start} - ${s.end} ${s.day}`)}</td>
              <td class="center">${escapeHTML(s.room)}</td>
            </tr>
          `,
        )
        .join("")
    : `
      <tr>
        <td colspan="6" class="center">No currently enrolled subjects found.</td>
      </tr>
    `;

  const coeHTML = `
<!doctype html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Certificate of Enrollment</title>

    <link rel="stylesheet" href="css/styles.css">
  </head>

  <body>
    <div class="coe-document">
      <div class="coe-header">
        <img
          class="coe-logo-left"
          src="assets/PNU_Official_Seal.png"
          alt="PNU Official Seal"
        >

        <img
          class="coe-logo-right"
          src="assets/Ph_seal_ncr_manila.png"
          alt="Manila Seal"
        >

        <p class="republic">Republic of the Philippines</p>
        <h3 class="university">Philippine Normal University</h3>
        <p class="address">104 Taft Avenue, Ermita, Manila 1000</p>

        <h2 class="coe-title">CERTIFICATE OF ENROLLMENT</h2>
        <p class="semester">${escapeHTML(db.settings.activeSemester)} ${escapeHTML(db.settings.activeAcademicYear)}</p>
      </div>

      <p class="coe-copy">REGISTRAR'S COPY</p>

      <table class="coe-info-table">
        <tr>
          <td><b>ID No:</b> ${escapeHTML(stu.id)}</td>
          <td><b>Date Enrolled:</b> ${escapeHTML(today())}</td>
        </tr>

        <tr>
          <td><b>Name:</b> ${escapeHTML(fullName(stu).toUpperCase())}</td>
          <td><b>Year Level:</b> ${escapeHTML(stu.yearLevel || "")}</td>
        </tr>

        <tr>
          <td><b>Course:</b> ${escapeHTML(stu.program || "")}</td>
          <td><b>Status:</b> ${escapeHTML(stu.enrollmentStatus || "")}</td>
        </tr>

        <tr>
          <td><b>Section:</b> ${escapeHTML(stu.section || "To be assigned")}</td>
          <td><b>Semester:</b> ${escapeHTML(db.settings.activeSemester)}</td>
        </tr>

        <tr>
          <td colspan="2">
            <b>Department:</b> College of Information and Communication Technology
          </td>
        </tr>
      </table>

      <table class="coe-table">
        <thead>
          <tr>
            <th class="coe-col-class">Class<br>No.</th>
            <th class="coe-col-code">Subject<br>Code</th>
            <th class="coe-col-description">Subject Description</th>
            <th class="coe-col-units">Units</th>
            <th class="coe-col-schedule">Schedule</th>
            <th class="coe-col-room">Room</th>
          </tr>
        </thead>

        <tbody>
          ${rowsHTML}

          <tr>
            <td colspan="3" class="right"><b>Total Units:</b></td>
            <td class="center"><b>${totalUnits.toFixed(1)}</b></td>
            <td colspan="2"></td>
          </tr>
        </tbody>
      </table>

      <p class="coe-note">
        This is to acknowledge that the above written are the subjects I have voluntarily enrolled in.
        Furthermore, any changes to my schedule that did not go through the proper process will not be considered valid.
      </p>

      <div class="coe-signature">
        Signature over Student's Printed Name & Date
      </div>
    </div>
  </body>
</html>
`;

  /* EDITED: Remove old print frame if it exists. */
  const oldFrame = document.getElementById("coePrintFrame");
  if (oldFrame) oldFrame.remove();

  const frame = document.createElement("iframe");
  frame.id = "coePrintFrame";
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";

  document.body.appendChild(frame);

  const frameDoc = frame.contentWindow.document;
  frameDoc.open();
  frameDoc.write(coeHTML);
  frameDoc.close();

  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();

    /* EDITED: Removes print frame after printing/canceling. */
    setTimeout(() => {
      frame.remove();
    }, 1000);
  };
}