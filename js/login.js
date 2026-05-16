/* login.js validates role, ID, and password before opening dashboards. */
createTopbar("login");

const params = new URLSearchParams(location.search);
let selected = params.get("role") || "student";

/* EDITED: Simple front-end password encrypt/decrypt helper.
   NOTE: This is only for demo/prototype use. Real systems need backend encryption/hash. */
function encryptPasswordDemo(password) {
  return btoa(unescape(encodeURIComponent(password)));
}

/* EDITED: Demo decrypt helper for checking encoded passwords if used later. */
function decryptPasswordDemo(encodedPassword) {
  try {
    return decodeURIComponent(escape(atob(encodedPassword)));
  } catch {
    return encodedPassword;
  }
}

function choose(role) {
  selected = role;

  const roleInput = $("#role");
  const userIdInput = $("#userId");
  const passwordInput = $("#password");

  if (roleInput) roleInput.value = role.toUpperCase();

  $all(".role-tabs button").forEach((b) =>
    b.classList.toggle("active", b.dataset.role === role),
  );

  if (userIdInput) {
    userIdInput.value =
      role === "student"
        ? "STU-2026-0001"
        : role === "professor"
          ? "PROF-001"
          : "ADM-001";
  }

  if (passwordInput) passwordInput.value = "12345";
}

$all(".role-tabs button").forEach(
  (b) => (b.onclick = () => choose(b.dataset.role)),
);

choose(selected);

/* EDITED: Safe Show/Hide password button. */
const toggleBtn = $("#togglePassword");

if (toggleBtn) {
  toggleBtn.onclick = () => {
    const pass = $("#password");

    if (!pass) return;

    const isHidden = pass.type === "password";

    pass.type = isHidden ? "text" : "password";
    toggleBtn.textContent = isHidden ? "Hide" : "Show";
  };
}

$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const typedId = $("#userId").value.trim();
  const typedPassword = $("#password").value;
  const encryptedTypedPassword = encryptPasswordDemo(typedPassword);

  const user = db.users.find((u) => {
    const storedPassword = u.password || "";
    const storedEncryptedPassword = u.encryptedPassword || "";

    return (
      u.role === selected &&
      u.id === typedId &&
      (storedPassword === typedPassword ||
        storedEncryptedPassword === encryptedTypedPassword ||
        decryptPasswordDemo(storedEncryptedPassword) === typedPassword)
    );
  });

  if (!user) {
    toast("Invalid ID, role, or password.");
    return;
  }

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      role: user.role,
      id: user.id,
      name: user.name,
      loginAt: new Date().toISOString(),
    }),
  );

  /* EDITED: Direct role-based redirect after successful login. */
  if (user.role === "student") {
    window.location.href = "student.html";
  } else if (user.role === "professor") {
    window.location.href = "professor.html";
  } else if (user.role === "admin") {
    window.location.href = "admin.html";
  }
});