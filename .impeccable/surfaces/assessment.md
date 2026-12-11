# TSK-04–07 assessment extension
Mode: Operate. Preserve the already approved Vizo visual system, extending it into the actual repository. No replacement visual world or concept seed applies.

## Direction contract
THESIS: Students identify time, current question and storage state; teachers connect an assessment to submitted attempts and actual scores.
OWN-WORLD: Cool light surfaces, blue navy dark mode, green controls, Inter interface, Playfair page titles and monochrome blue Đông Sơn fill.
STORY: Choose role → login/register → student lobby → waiting room → exam → result; teacher lobby links classes, assignments and results. All supplied schema names map through a documented API view model.
FIRST VIEWPORT: Desktop question at left, 300px progress column at right. Mobile time, answered count and save status precede the question; full navigator remains below it. Teacher dashboard leads with an assignment table and score distribution; mobile tables have a readable stacked view.
FORM: Narrowly specified extension. Immediate answer feedback and a 180ms state-color transition; no decorative load sequence. M1/M2 now show pinned version/room metadata and distinguish unverified legacy history; completion/results are assignment-scoped and chart counts come from server reporting. No invented configuration absent from the repository schema.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Approved TSK-04 follow-up (2026-12-07)
Keep Draft PR #6, the hash router and the existing visual system. Shared HTML lives in app/Views/layouts/app.php; ui/shell.js provides presentation-only Header/Footer/focus. Verify 360/390/768/1280px, skip-link routing, reading preferences, vendor readiness and the initial/no-JS footer. TSK-05 math/images and TSK-07 one attempt per student per assignment require their own detailed implementation approval; API 0.2.0 stays fixed for this step.

## Approved TSK-05 follow-up (2026-12-09)
Internal image namespace /assets/images/exams with alt, KaTeX/Markdown in existing API 0.2.0 strings. Shared question/option/review renderer; zoom does not select answers. Preserve existing two-column composition, responsive save-first order, server time and grading. Strengthen submit acknowledgement states and bound announcements. No upload or TSK-07 one-attempt policy in this patch. Ordinary extension: no replacement concept/comp round.


## TSK-06 / TSK-07 extension (2026-12-10)
The user authorized comprehensive TSK-05–07 work and specifically prioritized Login/Register/Waiting Room; existing world and shared shell remain fixed. This is a precisely specified extension, code-led with no replacement concept round.
FIRST VIEWPORT: Authentication pairs the existing blue Đông Sơn identity panel with a 430px form; mobile stacks a compact introduction above the form. Waiting leads with the exam identity, duration, question count, schedule and one-attempt rule, plus a separate readiness region. Forms expose errors at their inputs, password visibility, real request status, role choice and the exact API registration fields.
SIGNATURE INTERACTION: A waiting room crosses its opening boundary only after server revalidation, preserving the acknowledgement; an existing attempt offers resume/result instead of creating another. The teacher's histogram filter recomputes only the selected assignment's persisted attempts and offers a real data table. Exam navigation can jump to an unanswered question.
CONSTRAINTS: Keep tokens/fonts/identity art, no new claims, no upload/reset-email/provider-login promises, no migration or DTO change. One-attempt start reuses existing records under current locks. No claim of multi-tab conflict resolution or production/load verification.
QUALITY BAR: Readable, calm and immediately usable across 360/390/768/1280px, light/dark and larger text. Readiness and grading remain server-owned. Reused artwork keeps its existing provenance.


## Whole-project consistency and integration (2026-12-11)
User delegates judgment to unify the approved world, improve human clarity, respect MVC and merge the complete Draft into the main GitHub project after careful review. Extend the existing composition; no new concept or visual-world replacement.
FIRST VIEWPORT: Preserve the blue Đông Sơn home/auth identity and task-specific workspace/editor widths. All operational pages share title/action rhythm, form validation, semantic theme and route context. Mobile uses clear stacked layouts without a blank guest navigation row.
INTERACTION: Teacher authors a real assessment and assignment; student enters, saves and submits; both see the same server result. Submitted/locked/expired student entries link to their actual attempt, with no extra-start invitation. Reporting libraries load only for their tasks.
MVC: PHP PageController/ApiController handle document/request boundaries; User/Assessment/ExamVersions/Reporting own data; pure workspace/components views render supplied models. app.js owns client coordination, not authoritative grading.
QUALITY BAR: Real persisted data, clear recovery, one main/h1/footer, accurate current navigation, responsive 390/1280 across all workspace routes plus existing entry sizes, dark/large text, no invented claims. Finish independent review and exact-head CI before merge; no assumption that GitHub merge deploys IIS.
