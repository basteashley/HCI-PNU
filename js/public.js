/* public.js controls the public gate page only. */
createTopbar("home");
startCarousel();
renderLandingStats();
renderPublicAnnouncements();

function newEnrollId() {
  return `STU-2026-${String(db.students.length + 1).padStart(4, "0")}`;
}

/* EDITED: Keeps the Student ID auto-generated and visible in index.html. */
$("#enrollId").value = newEnrollId();

$("#publicEnrollmentForm").addEventListener("submit", (e) => {
  e.preventDefault();

  /* EDITED: Section is no longer taken from the enrollment form.
     New students will have "To be assigned" until admin assigns a section. */
  const st = {
    id: $("#enrollId").value,
    firstName: $("#firstName").value,
    lastName: $("#lastName").value,
    email: $("#email").value,
    contact: $("#contact").value,
    address: $("#address").value,
    program: $("#program").value,
    yearLevel: $("#yearLevel").value,
    section: "To be assigned",
    status: $("#studentType").value,
    enrollmentStatus: "Pending",
    latinHonorEligible: true,
    gwa: 0,

    /* EDITED: Added complete student profile default fields. */
    profilePhoto: "",
    birthDate: "",
    gender: "",
    nationality: "Filipino",
    civilStatus: "Single",
    placeOfBirth: "",
    guardianName: "",
    guardianContact: "",
    emergencyName: "",
    emergencyContact: "",

    scholarship: "None",
    adviser: "Unassigned",
  };

  db.students.push(st);

  db.users.push({
    role: "student",
    id: st.id,
    password: "12345",
    encryptedPassword: "MTIzNDU=",
    name: fullName(st),
    email: st.email,
  });

  db.enrollments.unshift({
    id: makeId("ENR"),
    studentId: st.id,
    studentName: fullName(st),
    academicYear: db.settings.activeAcademicYear,
    semester: db.settings.activeSemester,
    status: "Pending",
    date: today(),
  });

  [
    "Tuition Fee",
    "Miscellaneous Fee",
    "Organization Fee",
    "Library Fee",
    "Laboratory Fee",
  ].forEach((n, i) =>
    db.payments.push({
      studentId: st.id,
      name: n,
      amount: [
        db.settings.tuitionFee,
        db.settings.miscFee,
        db.settings.orgFee,
        db.settings.libraryFee,
        db.settings.labFee,
      ][i],
      paid: 0,
    }),
  );

  saveDB(db);
  e.target.reset();

  /* EDITED: Generates the next student ID after successful submission. */
  $("#enrollId").value = newEnrollId();

  renderLandingStats();

  toast(
    `Enrollment submitted. Your Student ID is ${st.id}. Default password is 12345 after admin approval.`,
  );
});