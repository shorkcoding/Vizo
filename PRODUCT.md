# Vizo
<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
PHP 8.2 MVC/PDO, MySQL/MariaDB, HTML5, Bootstrap 5, vanilla JavaScript, SweetAlert2, Chart.js and DataTables. Canonical SQL lives in database/migrations; schema.sql is generated. Python database/setup_db.py upgrades safely by default; demo seed is explicit. contracts/openapi.json is the executable HTTP contract (0.2.0).

## Product and audience
Vietnamese assessment website for teachers and students. Current scope TSK-04 through TSK-07: shared HTML shell, two-column exam/navigator, login/register/waiting room and teacher dashboard/score histogram. The approved data roadmap now implements M1/M2 in Draft: executable API contract, non-destructive SQL upgrades, assignment attribution, immutable exam versions and shared reporting. M3 conflict handling, M4 workers/pagination and M5 production/Figma verification remain explicitly planned in docs/ROADMAP.md.

## Confirmed decisions
Both teacher and student can self-register; admin cannot self-register. Histogram defaults to all submitted attempts, each attempt counted once. Free account credits follow the existing SQL default of 20. First visit uses light; saved light/dark/system and reading preferences span routes. Footer/copyright on every page. Preserve the approved Inter UI, Playfair headings, green controls and blue monochrome Đông Sơn artwork. Keep changes reviewable in the feature branch; on 2026-12-11 the user authorized a consistency/MVC review and integration of the complete Draft PR #6 into the main project after verification. The 2026-12-07 TSK-04 follow-up retains hash routing and moves the shared document into Views/layouts with a presentation-only shell module. The user requested comprehensive TSK-05–07 implementation on 2026-12-10, prioritizing the TSK-06 entry flow and preserving the approved layout. TSK-05 was approved on 2026-12-09: internal raster images and bounded KaTeX/Markdown in existing API string fields, a shared safe renderer, image zoom, and truthful save/submit states; no upload/API/schema changes. One attempt per student per assignment is enforced by the start service under transaction locks; a repeated start returns the existing attempt, including a submitted or locked result. An expired active attempt is graded and committed before being returned. A new assignment permits a new attempt; historical rows are preserved.

## Evidence
Repository base ff4c9f0e462df8166d240635e53d8048c93f5ccf. Google Sheet reread on 2026-12-05; TSK-03 API contract remains in progress. database uses user_id, exam_id, attempt_id, users.password, classes.class_name, class_exams.open_time/close_time. M1/M2 add exam_versions and identifier retention, assignment room/version fields, and nullable historical assignment attribution. Existing records remain legacy_unattributed rather than guessed. Snapshot-backed grading is implemented; subject, max_attempts, result-policy and revision remain absent. Samples in seed.sql are test material.

## Principles
One connected journey. Server checks permissions and time. Storage status must be truthful. Use actual data for progress. Keep existing SQL and Python responsibilities clear.
