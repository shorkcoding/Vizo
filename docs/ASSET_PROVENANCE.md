# Asset provenance

- `public/assets/images/dong-son.png`: exported decorative drum fill from the existing Vizo Figma file, node 17:12, on 2026-12-03. The source is the user's existing artwork. It is presented using a blue surface and CSS luminosity blending. No AI generation or ownership claim was added.
- `public/assets/fonts/vizo-*.ttf`: self-hosted Inter 400/600/700 and Playfair Display 600 recovered from the previously approved Vizo HTML. Open font license text is in FONT-LICENSES.txt.
- Bootstrap, Chart.js, SweetAlert2, jQuery and DataTables: pinned npm dependencies, copied into `public/assets/vendor` by scripts/vendor.mjs. Preserve upstream licenses in THIRD_PARTY_LICENSES.txt.
- Example users, classes and questions: synthetic test material. The existing SQL seed demonstrates the workflow; it is not a validated curriculum or a sourced examination bank.
- `public/assets/images/exams/triangle-3-4-5.png`: original project demonstration diagram authored with Pillow on 2026-12-09 (900×520, white grid, triangle AB=3, BC=4, AC unknown). Labels use the installed DejaVu Sans font, which is not shipped. Synthetic teaching illustration, not a sourced or validated exam question.
- KaTeX 0.19.1 (including its WOFF2 math fonts) and markdown-it 15.0.3: npm packages bundled locally by esbuild 0.28.2. MIT licenses and runtime dependency notices are in EXAM_VENDOR_LICENSES.txt and vendor/*-LICENSE.txt. esbuild is a build-only dependency.
- Browser/Figma screenshots in docs/review are QA evidence, not application imagery. No AI-generated image was used for this assessment extension.
