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
