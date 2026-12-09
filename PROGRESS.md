# Phase 00 progress

Date: 2026-12-09 (Asia/Kathmandu).

## Completed
- Verified workspace F:\VivaTools was empty, including hidden entries, before initialization.
- Initialized a local repository on main. No remote created or configured.
- Configured repository-local commit name Vivasvan Byte and GitHub noreply identity. Authenticated GitHub API returned account login/ID and creation date after 2017-07-18; used GitHub's documented ID+USERNAME noreply format. No global configuration changed or credentials disclosed.
- Created the eight requested planning files, including exactly 40 stable planned tool IDs.
- Recorded scope, phase gates, shared engines, privacy, offline/resource contracts and dependency review gates. No application files or dependencies created.

## Environment review
Installed Node.js v26.13.1 reports process.release.lts = Lithium. Node 26 is an LTS line as of this review; LTS lifecycle status is distinct from satisfying a package's engine range. Node meets the documented Vite requirement (20.19+ / 22.12+), which supports React/TypeScript templates. Exact selected package versions and full build compatibility remain Phase 01 checks; no build has run.

Sources: [Node releases](https://nodejs.org/en/about/previous-releases), [Vite guide](https://vite.dev/guide/), [GitHub noreply reference](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference).

## Decisions and remaining gates
- All tools are planned. Initial release remains exactly 40; the approximately 160 target and flagship features are future scope.
- MIT and all dependencies remain subject to exact-version license review. No LICENSE file is added yet.
- QR encoder, font assets, Nepali calendar dataset and Preeti mappings require selection, provenance, license review and reference tests before implementation. Compression must disclose best-effort results and any lossy mode.
- Future-only phases may be deferred through an explicit roadmap decision rather than expanding the first release implicitly.
- No product blocker prevents Phase 01 planning; dependency/data validation gates apply before implementation. Network sandbox blocked the first GitHub lookup; an authorized retry succeeded.

## Commit and next step
Planning files are prepared for the conditional initial local commit using the verified local identity. The final session report and Git history provide the actual commit result, avoiding a self-referential commit hash in this file.

Next: wait for explicit Phase 01 authorization, then establish the application foundation/design system and review exact dependencies before installation. Do not scaffold, push or deploy during Phase 00.

# Phase 01 — application foundation

Completed 2026-12-09. React/TypeScript/Vite, Tailwind, Lucide and React Router are installed at pinned versions. Responsive blue/neutral catalog, text logo, nine categories, 40 planned tool records, search/category filters, tool routes, About/Privacy pages, bilingual English/Nepali interface and persistent theme/language preferences are implemented. All tools explicitly say Coming Soon; there are no upload controls or processing engines. Detail routes are lazy-loaded; typed job contracts establish future boundaries.

Validation: TypeScript strict checking, production build and canonical registry/count/status test pass. npm reported zero known vulnerabilities. Initial JS gzip 89.75 kB; CSS gzip 3.03 kB; lazy detail chunk gzip 2.07 kB. Foundation budget: initial JS below 120 kB gzip, CSS below 20 kB gzip. Dependency versions/licenses recorded in DEPENDENCIES.md. Build required elevated execution due to native dependency sandbox restrictions; nonblocking use-client directive warnings remain for client-only dependencies.

Limitations: browser interaction/visual, keyboard and mobile-device validation still require follow-up; no claim of accessibility certification. A lightweight Node test harness covers the registry; Vitest/Playwright are deferred until meaningful processing/browser tests are added. No offline/PWA implementation yet. Native/system fonts avoid external font requests. No remote repository, backend or deployment.

Commands: npm run dev, npm run typecheck, npm test, npm run build, npm run preview. Preview binds only to 127.0.0.1:4173. Next phase is Phase 02 PDF engines, only after explicit authorization and remaining browser acceptance checks. Phase 01 implementation is complete; browser acceptance evidence remains outstanding.

# Phase 02 — local PDF tools

Completed 2026-12-09. Phase 01 UI was user-approved; homepage structure/layout is preserved. PDF cards now have distinct icons, accurate descriptions and Available status. All 12 PDF registry tools implemented: merge, split, rotate, organize, delete, extract, JPG to PDF, PDF to JPG, watermark, page numbers, text extraction and basic compression. Other 28 tools remain planned.

Shared PDF workspace includes file picker/drop zone, names/sizes/page counts, file ordering for merge/JPEG input, page selection, keyboard-accessible page reordering, single-page previews, measured stage progress, cancellation and downloadable outputs. English/Nepali copy and responsive light/dark styles are retained. Worker termination cancels pdf-lib operations; PDF.js tasks are destroyed/cancelled. Temporary object URLs, canvases, page resources and workers are released. User files remain unchanged; no uploads or backend.

Compression uses pdf-lib object streams with original text/image streams retained, metadata auto-updates disabled and no rasterization. It compares output bytes and returns original bytes if no reduction. It is not signature/PDF-A preservation. Tests demonstrate structural size reduction and searchable text retention, plus non-enlargement of already optimized input.

Validation: strict TypeScript and production build pass; canonical registry test passes; 17 Playwright tests pass in installed Edge against the production preview. Every PDF tool exercised with synthetic fixtures and downloaded output validation, including page counts/order/rotation, watermark extraction, text extraction, JPEG signatures/decoded dimensions, JPEG embedding, compression, invalid/encrypted files, oversize/page-count limits, zero-page deletion rejection, drag/drop, cancellation, option errors and URL revocation. Mobile 390px Nepali/dark screenshot inspected; no horizontal overflow. No browser page errors in the 12 main tool tests. Browser coverage is Edge only, not a cross-browser certification.

Limits: 40 MiB aggregate inputs and outputs, 20 files, 200 pages; 24 MP JPEG input and 16 MP/8192px rendered-page limits. Split exports each selected page separately; JPEG outputs are individual downloads at 144 DPI/90% quality. No ZIP dependency. Watermark accepts printable ASCII only; Nepali UI does not imply Nepali PDF font embedding. Text extraction has no OCR and reading order may vary. JPEG EXIF orientation is not applied. Page copies can lose forms/bookmarks/document-level features; edits invalidate signatures. Standard-font fallback can vary by OS; GPL Liberation font binaries excluded from public assets. Limits reduce risk but cannot guarantee arbitrary malformed/decompression-heavy PDFs fit every device.

Dependencies: reviewed/pinned pdf-lib 1.17.1 (MIT), pdfjs-dist 6.5.438 (Apache-2.0) and development-only Playwright 1.65.2 (Apache-2.0); retained local asset notices, details in DEPENDENCIES.md. Installation reported zero known vulnerabilities. PDF functionality is lazy-loaded; initial JS gzip ~91.74 kB and PDF UI/render chunk ~139.62 kB; separate processing/render workers. Nonblocking upstream use-client bundle warnings remain.

Preview at http://127.0.0.1:4173/ serves rebuilt production assets; existing preview process remained valid, no restart required. No remote, push or deployment. No remaining Phase 02 blocker within documented limits. Next phase: Phase 03 image tools, only when authorized. Stop after local Phase 02 commit; final report/Git history identify its hash.

# Phase 03 — browser-local image tools

Completed 2026-12-09. All 12 image tools implemented and tested: compression, resize, crop, rotate, JPG to PNG, PNG to JPG, WebP conversion, verified metadata removal, text watermark, batch resize, byte-preserving batch rename and image comparison. Image tools now Available; PDF tools remain available and the other 16 tools remain planned. Approved homepage layout is preserved; cards receive accurate image descriptions/icons/status. Existing PDF engines were not modified.

Shared image processing uses createImageBitmap with explicit from-image EXIF orientation and native OffscreenCanvas in cancellable workers. Header validation precedes decoding. Sequential batches, bounded sizes/pixels and worker termination reduce memory pressure; bitmap/canvas resources and preview/download object URLs are released. File selection/drop, oriented dimensions and original sizes, accurate output previews, quality controls, aspect preservation or explicit dimensions, exact numeric crop bounds, transparency handling, custom sanitized filenames and ZIP downloads are supported. Comparison supports a before/after slider and side-by-side mode with dimensions/sizes; transparent regions use a checkerboard rather than leaking the image underneath. English/Nepali and light/dark layouts are retained. No uploads, backend, paid APIs or unrelated categories.

Validation: 32-test browser suite passed (15 image tests + 17 existing PDF regressions), followed by a passing targeted corrupted-image/explicit-resize test: 33 browser tests total, 16 image and 17 PDF. Four registry/format unit tests pass. Strict TypeScript and production build pass. Browser tests use installed Edge, synthetic fixtures and downloaded outputs. Checks cover all 12 tools, actual signatures/dimensions/pixels, alpha and JPEG background flattening, watermark pixel changes, ZIP names/content and rename byte identity, EXIF orientations 1–8, verified metadata chunks, comparison controls, invalid/animated/oversized dimensions, corrupt payloads, crop bounds, batch isolation, cancellation, URL revocation, mobile 390px Nepali/dark behavior and no remote/upload requests in the image interaction test. Cancellation test delays worker startup to avoid a race with tiny fixtures completing before Cancel can be clicked. Cross-browser/mobile-device certification remains future QA.

Limits: JPEG/PNG/static WebP only; SVG/GIF/HEIC and APNG/animated WebP are rejected. 40 MiB total input and output, 20 files, 12 megapixels per image, 24 megapixels aggregate, 8192 px maximum side. Modern OffscreenCanvas/createImageBitmap browser required; unsupported environments show an error. Compression may grow files and never claims guaranteed savings. PNG is lossless at fixed quality; JPEG/WebP quality is lossy. Browser exports use 8-bit sRGB; ICC/HDR/high-bit-depth and exact color fidelity are not retained. Watermarks use device fonts (text only). Metadata removal always exports PNG, strips ancillary chunks and verifies only IHDR/IDAT/IEND; it does not remove information encoded in pixels. Batch rename preserves bytes and metadata, including EXIF. ZIPs remain in memory under bounded input/output limits; no streaming-to-disk promise.

Dependency: JSZip 3.10.2 only, MIT license option selected; transitive notices retained at public/image-third-party-notices.txt, review in DEPENDENCIES.md. npm installation audit reported no known vulnerabilities. Main JS gzip ~92.97 kB, image UI chunk ~6.54 kB, image/ZIP worker ~105 kB uncompressed. Existing upstream use-client build warnings remain nonblocking.

Planning-only update: My Toolkit & Quick Access added to MASTER_PLAN.md and ROADMAP.md Phase 10: favorites, personal toolkit, recents, most-used, drag/drop ordering, favorites-only view and browser-local persistence; no login/database/paid API. None implemented now.

No remaining blocker within documented scope. Existing preview serves rebuilt assets at http://127.0.0.1:4173/; restart not required. Final session report/Git history identifies the local commit. Stop after Phase 03; await authorization for the next phase.
