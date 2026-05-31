# FreshHire — Setup

## Files
- `index.html`, `style.css`, `script.js` — front end (jQuery)
- `database.sql` — MySQL schema + seed (jobs 1–9 match the frontend)
- `api/*.php` — backend endpoints (login, signup, logout, me, profile, apply)

## Run locally (XAMPP / WAMP / MAMP)
1. Start Apache + MySQL.
2. Import `database.sql` in phpMyAdmin (it creates the `freshhire` DB).
3. Copy this folder into `htdocs/freshers-portal/` (XAMPP) or equivalent.
4. Edit `api/db.php` and set your MySQL user/password if not the default
   (`root` / empty).
5. Open `http://localhost/freshers-portal/index.html`.

## Endpoints
| URL                  | Method | Body (JSON)                              |
|----------------------|--------|------------------------------------------|
| `api/signup.php`     | POST   | full_name, email, password, phone        |
| `api/login.php`      | POST   | email, password                          |
| `api/logout.php`     | POST   | —                                        |
| `api/me.php`         | GET    | — (returns current user from session)    |
| `api/profile.php`    | POST   | profile fields + comma-separated skills  |
| `api/apply.php`      | POST   | job_id, cover_letter                     |

All endpoints return JSON: `{ok: true, ...}` or `{ok: false, error: "..."}`.

## Flow
1. **Sign Up** → creates `users` row + empty `candidates` row, then opens profile modal.
2. **Create profile** → updates `candidates` + replaces `candidate_skills`.
3. **Discover jobs** → search/filter the jobs grid (Discover Jobs button = Sign Up CTA when logged out, Profile when logged in).
4. **Apply easily** → click any job → *Apply Now* → cover-letter form → inserts into `applications` table (unique per job+candidate).
