PHILIPPINE NORMAL UNIVERSITY PORTAL - PNU UPGRADED VERSION

HOW TO RUN:
1. Extract this ZIP file.
2. Open index.html in your browser.
3. Use login.html or click Login on the public page.

DEMO ACCOUNTS:
Student ID: STU-2026-0001 | Password: 12345
Professor ID: PROF-001 | Password: 12345
Admin ID: ADM-001 | Password: 12345

IMPORTANT:
This is a front-end HTML/CSS/JavaScript prototype. It uses browser localStorage and sessionStorage.
For a real university deployment, you need a backend database, encrypted authentication, server-side authorization, HTTPS, file upload storage, and audit logs.

FILES:
index.html        - public gate/general dashboard with dynamic announcement slider
login.html        - secured login gate
student.html      - secured student portal
professor.html    - secured professor portal
admin.html        - secured admin portal
css/styles.css    - complete UI design using PNU colors #ffffff, #fbdc05, #27458e, #de232a
js/data.js        - local demo database
js/common.js      - shared UI, theme, chart, session, carousel helpers
js/public.js      - public page logic
js/student.js     - student modules
js/professor.js   - professor modules
js/admin.js       - admin modules
assets/           - replaceable image placeholders

NEW FEATURES:
- Admin can upload announcement images and show them on the public 2-second slider.
- Login gate using role + official ID + password.
- Session-based access guard for student/professor/admin pages.
- Dark/light mode saved in localStorage.
- Public footer with clickable Facebook, email, phone, and map links.
- Hover animations, scrollable dashboards, sticky sidebar, charts, and responsive UI.
- Student: messages, registration, profile, schedule, grades, account, calendar, evaluations, documents, tickets, library, tasks.
- Professor: subject updates, class posts, grade encoding, attendance, messages, evaluation results.
- Admin: announcements, image slider manager, students/profile access, registration control, subjects, fees, events, messages, services, analytics.


PNU THEME UPDATE:
- Logo file used by the project: assets/PNU_Logo.jpg
- Main campus/background file: assets/PNU_background.jpg
- Default slider images: assets/Announcement_One.jpg to assets/Announcement_Five.jpg
- Main colors: #ffffff white, #fbdc05 yellow, #27458e blue, #de232a red.
- Replace those JPG files with your real PNU images using the exact same filenames to avoid changing code.
