# Vizo assessment workspace

Mode: Operate.

## Product purpose

Teachers organize assessments for classes, learners complete assigned work, and both can understand the resulting records. PRODUCT.md defines the product scope; engineering history and work-item identifiers do not define that scope.

## Core journey

Choose the appropriate account role, enter the class or assigned room, review the conditions, complete the assessment, and view the recorded result. Teachers connect classes, published assessments, assignments and submitted attempts. Every action should keep the person oriented within that journey.

## Presentation context

Use the shared Vizo system in DESIGN.md: semantic light/dark colors, green actions, blue monochrome Đông Sơn artwork, Inter interface text and Playfair page titles. Keep shared header/footer and reading preferences across routes. Workspace, account and exam compositions may differ to suit their task while retaining the same control and state vocabulary.

## Information and state

Make time, current question, answer progress and storage state easy to find. Waiting-room actions follow the server room/attempt state. Results belong to their actual assignment and exam version. Distinguish verified history from incomplete historical records, and never invent missing data or success claims.

## Engineering boundaries

PHP controllers handle request/document boundaries; models own account and assessment data, permissions, deadlines and grading. Browser views render supplied data; app.js coordinates client state and requests. Rendering must escape user data, and rich content must use the safe renderer.

## Quality requirements

Keep account entry, classroom work, assessment authoring, active exams and results usable at desktop and narrow widths, with clear labels, keyboard focus, readable dark mode, larger text and reduced motion. Network errors must explain the problem and available recovery. A pending operation is not a confirmed server result. Test evidence applies only to the states and environments actually checked.
