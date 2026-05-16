/* professor.js manages faculty schedule, class stream, grades, attendance, and evaluations. */

const auth = requireRole("professor");
const prof = currentProfessor();

/* EDITED: Removed emojis from professor sidebar menu. */
createPortalShell("professor", [
  { id: "facultyHome", label: "Overview", icon: "OV" },
  { id: "facultySubjects", label: "Subjects/Schedule", icon: "SS" },
  { id: "facultyPosts", label: "Class Posts", icon: "CP" },
  { id: "facultyGrades", label: "Grades", icon: "GR" },
  { id: "facultyAttendance", label: "Attendance", icon: "AT" },
  { id: "facultyMessages", label: "Messages", icon: "MS" },
  { id: "facultyEvaluations", label: "Evaluations", icon: "EV" },
]);

renderProfessor();
showPage("facultyHome");

function mine() {
  return db.subjects.filter((s) => s.professorId === prof.id);
}

function renderProfessor() {
  $("#mainArea").innerHTML = `
<section class="page" id="facultyHome">
  ${pageHeader(`Welcome, ${prof.name}`, "Manage class announcements, schedules, grades, attendance, and student communication.")}
  <div class="grid-4">
    ${metric("Subjects", mine().length)}
    ${metric("Class Posts", db.classPosts.filter((p) => p.professorId === prof.id).length)}
    ${metric("Evaluations", db.evaluations.length)}
    ${metric("Students", db.students.length)}
  </div>

  <div class="grid-2 mt">
    <div class="panel">
      <h3>University Announcements</h3>
      <div class="list mt" id="facultyAnns"></div>
    </div>

    <div class="panel">
      <h3>My Schedule</h3>
      <div class="table-wrap mt">
        <table>
          <thead>
            <tr>
              <th>Class No.</th>
              <th>Code</th>
              <th>Day</th>
              <th>Time</th>
              <th>Room</th>
            </tr>
          </thead>
          <tbody id="facultyScheduleRows"></tbody>
        </table>
      </div>
    </div>
  </div>
</section>

<section class="page" id="facultySubjects">
  ${pageHeader("Subjects and Schedule", "Update subject room, day, time, and consultation details.")}
  <div class="panel">
    <form id="profInfo" class="form-grid three">
      <div class="form-group">
        <label>Email</label>
        <input id="profEmail" value="${escapeHTML(prof.email)}">
      </div>

      <div class="form-group">
        <label>Consultation</label>
        <input id="profConsult" value="${escapeHTML(prof.consultation)}">
      </div>

      <div class="form-group">
        <label>Faculty Room</label>
        <input id="profRoom" value="${escapeHTML(prof.room)}">
      </div>

      <div class="form-group full">
        <button class="btn-primary">Save Faculty Info</button>
      </div>
    </form>
  </div>

  <div class="panel">
    <div id="facultySubjectEditor" class="list"></div>
  </div>
</section>

<section class="page" id="facultyPosts">
  ${pageHeader("Class Announcements", "Post announcements like Google Classroom for enrolled students.")}
  <div class="grid-2">
    <div class="panel">
      <form id="postForm" class="form-grid">
        <div class="form-group full">
          <label>Subject</label>
          <select id="postSubject">
            ${mine()
              .map(
                (s) =>
                  `<option value="${s.code}">${s.code} - ${s.description}</option>`,
              )
              .join("")}
          </select>
        </div>

        <div class="form-group full">
          <label>Title</label>
          <input id="postTitle" required>
        </div>

        <div class="form-group full">
          <label>Message</label>
          <textarea id="postBody" required></textarea>
        </div>

        <div class="form-group full">
          <button class="btn-primary">Publish Post</button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Class Stream</h3>
      <div class="list mt" id="facultyPostList"></div>
    </div>
  </div>
</section>

<section class="page" id="facultyGrades">
  ${pageHeader("Grade Encoding", "Encode or update grades per student and subject.")}
  <div class="panel">
    <form id="gradeForm" class="form-grid three">
      <div class="form-group">
        <label>Student</label>
        <select id="gradeStudent">
          ${db.students.map((s) => `<option value="${s.id}">${fullName(s)}</option>`).join("")}
        </select>
      </div>

      <div class="form-group">
        <label>Subject</label>
        <select id="gradeSubject">
          ${mine()
            .map((s) => `<option value="${s.code}">${s.code}</option>`)
            .join("")}
        </select>
      </div>

      <div class="form-group">
        <label>Grade</label>
        <input id="gradeValue" type="number" min="1" max="5" step=".25" value="1.50">
      </div>

      <div class="form-group full">
        <button class="btn-primary">Save Grade</button>
      </div>
    </form>
  </div>

  <div class="panel">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Subject</th>
            <th>Grade</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody id="facultyGradeRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="page" id="facultyAttendance">
  ${pageHeader("Attendance", "Update attendance counts for each subject.")}
  <div class="panel">
    <div id="facultyAttendanceList" class="list"></div>
  </div>
</section>

<section class="page" id="facultyMessages">
  ${pageHeader("Messages", "Send internal portal messages to students or admin.")}
  <div class="panel">
    <form id="facultyMsgForm" class="form-grid">
      <div class="form-group">
        <label>To</label>
        <select id="facultyMsgTo">
          <option value="ADM-001">Admin Office</option>
          ${db.students.map((s) => `<option value="${s.id}">${fullName(s)}</option>`).join("")}
        </select>
      </div>

      <div class="form-group">
        <label>Subject</label>
        <input id="facultyMsgSub" required>
      </div>

      <div class="form-group full">
        <label>Message</label>
        <textarea id="facultyMsgBody" required></textarea>
      </div>

      <div class="form-group full">
        <button class="btn-primary">Send</button>
      </div>
    </form>

    <div id="facultyMsgList" class="list mt"></div>
  </div>
</section>

<section class="page" id="facultyEvaluations">
  ${pageHeader("Evaluation Results", "View anonymous rating averages from students.")}
  <div class="grid-2">
    <div class="panel">
      <canvas class="chart" id="evalChart"></canvas>
    </div>

    <div class="panel">
      <div class="list" id="evalComments"></div>
    </div>
  </div>
</section>`;

  bindProfessor();
  refreshProfessor();
}

function bindProfessor() {
  $("#profInfo").onsubmit = (e) => {
    e.preventDefault();

    prof.email = $("#profEmail").value;
    prof.consultation = $("#profConsult").value;
    prof.room = $("#profRoom").value;

    saveDB(db);
    toast("Faculty info updated.");
  };

  $("#postForm").onsubmit = (e) => {
    e.preventDefault();

    db.classPosts.unshift({
      id: makeId("POST"),
      subjectCode: $("#postSubject").value,
      professorId: prof.id,
      title: $("#postTitle").value,
      body: $("#postBody").value,
      date: today(),
    });

    saveDB(db);
    e.target.reset();
    refreshProfessor();
    toast("Class post published.");
  };

  $("#gradeForm").onsubmit = (e) => {
    e.preventDefault();

    const subj = db.subjects.find((s) => s.code === $("#gradeSubject").value);

    let g = db.grades.find(
      (x) => x.studentId === $("#gradeStudent").value && x.code === subj.code,
    );

    const rec = {
      studentId: $("#gradeStudent").value,
      code: subj.code,
      description: subj.description,
      year: subj.year,
      semester: subj.semester,
      units: subj.units,
      grade: +$("#gradeValue").value,
      remarks: +$("#gradeValue").value <= 3 ? "Passed" : "Failed",
    };

    if (g) Object.assign(g, rec);
    else db.grades.push(rec);

    saveDB(db);
    refreshProfessor();
    toast("Grade saved.");
  };

  $("#facultyMsgForm").onsubmit = (e) => {
    e.preventDefault();

    sendMessage(
      prof.id,
      $("#facultyMsgTo").value,
      $("#facultyMsgSub").value,
      $("#facultyMsgBody").value,
      "Sent",
    );

    e.target.reset();
    refreshProfessor();
    toast("Message sent.");
  };
}

function refreshProfessor() {
  renderAnnouncementList("#facultyAnns", "Teachers");

  $("#facultyScheduleRows").innerHTML = mine()
    .map(
      (s) =>
        `<tr><td>${s.classNo || ""}</td><td>${s.code}</td><td>${s.day}</td><td>${s.start} - ${s.end}</td><td>${s.room}</td></tr>`,
    )
    .join("");

  $("#facultySubjectEditor").innerHTML = mine()
    .map(
      (s) =>
        `<div class="notice">
          <h3>${s.code} - ${s.description}</h3>
          <p>${s.course || ""} • ${s.year} • ${s.semester} • Class No. ${s.classNo || "N/A"}</p>
          <div class="form-grid three mt">
            <input value="${s.day}" onchange="updateSub('${s.id}','day',this.value)">
            <input value="${s.start}" onchange="updateSub('${s.id}','start',this.value)">
            <input value="${s.end}" onchange="updateSub('${s.id}','end',this.value)">
            <input value="${s.room}" onchange="updateSub('${s.id}','room',this.value)">
            <input value="${s.section}" onchange="updateSub('${s.id}','section',this.value)">
          </div>
        </div>`,
    )
    .join("");

  $("#facultyPostList").innerHTML =
    db.classPosts
      .filter((p) => p.professorId === prof.id)
      .map((p) => notice(`${p.subjectCode}: ${p.title}`, p.body, p.date))
      .join("") || '<div class="notice">No class posts yet.</div>';

  $("#facultyGradeRows").innerHTML =
    db.grades
      .map(
        (g) =>
          `<tr><td>${fullName(db.students.find((s) => s.id === g.studentId) || { firstName: "Unknown", lastName: "" })}</td><td>${g.code}</td><td>${g.grade}</td><td>${g.remarks}</td></tr>`,
      )
      .join("") || '<tr><td colspan="4">No grades encoded yet.</td></tr>';

  $("#facultyAttendanceList").innerHTML =
    mine()
      .map((s) => {
        const a = db.attendance.find((x) => x.subjectCode === s.code) || {
          present: 0,
          total: 0,
        };

        return `<div class="notice">
          <h3>${s.code} Attendance</h3>
          <p>${s.description}</p>
          <div class="form-grid three mt">
            <input type="number" value="${a.present}" onchange="setAtt('${s.code}','present',this.value)">
            <input type="number" value="${a.total}" onchange="setAtt('${s.code}','total',this.value)">
            <span class="badge">${a.total ? Math.round((a.present / a.total) * 100) : 0}%</span>
          </div>
        </div>`;
      })
      .join("") || '<div class="notice">No subjects assigned.</div>';

  $("#facultyMsgList").innerHTML =
    db.messages
      .filter((m) => m.from === prof.id || m.to === prof.id)
      .map((m) => notice(m.subject, m.body, `${m.from} → ${m.to} • ${m.date}`))
      .join("") || '<div class="notice">No messages.</div>';

  $("#evalComments").innerHTML =
    db.evaluations
      .map((e) =>
        notice(
          e.subjectCode,
          e.comment || "No comment",
          `${e.professorRating}/5 professor rating`,
        ),
      )
      .join("") || '<div class="notice">No evaluations yet.</div>';

  drawBarChart(
    "#evalChart",
    ["Professor", "Subject", "School"],
    [avg("professorRating"), avg("subjectRating"), avg("schoolRating")],
  );
}

function updateSub(id, field, val) {
  const s = db.subjects.find((x) => x.id === id);

  if (!s) return;

  s[field] = val;
  saveDB(db);
  toast("Schedule updated.");
}

function setAtt(code, field, val) {
  let a = db.attendance.find(
    (x) => x.subjectCode === code && x.studentId === "STU-2026-0001",
  );

  if (!a) {
    a = { studentId: "STU-2026-0001", subjectCode: code, present: 0, total: 0 };
    db.attendance.push(a);
  }

  a[field] = +val;

  saveDB(db);
  refreshProfessor();
}

function avg(field) {
  if (!db.evaluations.length) return 0;

  return +(
    db.evaluations.reduce((a, b) => a + (+b[field] || 0), 0) /
    db.evaluations.length
  ).toFixed(2);
}