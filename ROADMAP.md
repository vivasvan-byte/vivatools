# Roadmap and acceptance gates

Each phase requires explicit authorization. Planned does not mean implemented. Practical essentials take priority over tool count. Preserve the original 41; the separately authorized essentials milestones expand the canonical registry.

| Phase | Boundary | Acceptance criteria |
|---|---|---|
| 00 Planning and initialization | Local Git, identity, eight planning files only | main initialized; verified local identity or recorded blocker; consistent 40-tool registry; Node compatibility/LTS recorded; initial commit only with verified identity |
| 01 Foundation and design system | App shell, routes, localization, themes, design primitives, test harness, engine contracts | Accessible keyboard navigation; English/Nepali and light/dark layouts on mobile/desktop; lazy route loading; meaningful smoke tests; dependency review recorded; no fake working tools |
| 02 PDF | Twelve initial PDF tools | Fixture-based output/content/order checks; encryption and malformed-input errors; bounded batches; honest compression results and cleanup |
| 03 Image | Twelve initial image tools | Pixel dimensions, orientation, format, alpha and metadata checks; batch isolation; memory/cancellation checks across supported browsers |
| 04 Word, Excel, PowerPoint — deferred | No standalone tools implemented in this scope | Revisit only with explicit authorization; existing Office Productivity tools preserved |
| 05 Office productivity | Eight initial office tools | Correct arithmetic and totals; usable exports; validated QR outputs; Unicode text and accessible form coverage |
| 06 Nepali utilities | Nine initial Nepali tools (including Nepal VAT Calculator) | Vetted, licensed calendar/mapping data; round-trip and boundary fixtures within explicit range; Nepal timezone handling; documented lossy cases |
| 07 File utilities | Approved future file capabilities and reusable archive/export support | Explicit approved scope; safe filenames, bounded archives and path handling; no unapproved initial-release entries |
| 08 Local AI | Assess OCR and local assistance | Opt-in model downloads with size/license disclosure; offline test after download; browser fallback; accuracy and memory limits published; no silent remote fallback |
| 09 Advanced conversion | Approved future document conversion | Fidelity fixture matrix, explicit unsupported cases, reproducible conversion checks; no perfect fidelity or insecure redaction claims |
| 10 PWA, workflows and My Toolkit & Quick Access | Offline shell, updates, approved composable workflows; browser-local personalization | Install/update/offline tests; consent-based persistence; clear cache deletion; cancellation/cleanup; favorites, recents, usage counts, ordering and favorites-only view persist locally without login, database or paid API |
| 11 QA and optimization | Initial 41 release qualification | All 41 pass functional/error/accessibility/localization/browser checks; privacy/network review; dependency and license review; documented performance budgets and limits |
| 12 Public release and deployment | Separately authorized release | MIT decision and notices complete; current hosting limits checked; deployment/domain explicitly authorized; HTTPS, smoke checks, rollback and release notes verified |

Future-only phases 04, 07, 08 and 09 may be deferred for the initial release by an explicit roadmap decision. Phases 01, 02, 03, 05, 06, 10 and 11 provide the initial-release gates before 12. No deployment is authorized now.

## My Toolkit & Quick Access — Phase 10 only
Planned: star/unstar favorite tools, personal quick-access toolkit, recently used tools, most used tools, custom drag-and-drop ordering, favorites-only view and persistent browser-local preferences. Acceptance includes keyboard-accessible ordering, reset/clear controls and storage-denied behavior; no login, database or paid API. No personalization is implemented in Phase 03.

## Office milestone sequencing and Phase 06 addition
The user authorized Phase 05 Office Productivity after Phase 03; Phase 04 Word/Excel/PowerPoint remains future scope. Phase 06 includes Nepal VAT Calculator: 13% default/configurable rate, inclusive/exclusive VAT, net/VAT/total, NPR formatting and English/Nepali UI. Acceptance requires decimal-rounding and inverse-mode tests, zero/invalid rate handling and clear user-configurable tax assumptions. Do not implement this standalone tool in the Office milestone. Initial release: 12 PDF + 12 Image + 8 Office + 9 Nepali = 41. Phase 10 My Toolkit & Quick Access remains planned as documented above.

## Phase 06 implementation record
All nine Nepali Utilities implemented under separate user authorization; fixed licensed data and limits in NEPALI_DATA.md. Phase 10 My Toolkit & Quick Access remains future-only. Phase 11 cross-browser release qualification and Phase 12 deployment are not part of this milestone.

## Authorized essentials milestones after Phase 06
A: password protection, known-owner-password unlock, Info/XMP metadata, PDF↔PNG, page sizing/margins, raster grayscale, contact sheets. B: passport photo/sheets, bidirectional Base64, DPI metadata, color picker, reliable solid-background removal, color adjustments, flip/mirror and collage. Focused tests and local checkpoint per milestone; one combined regression run at the end. Defer unreliable implementations explicitly. Word/Excel/PowerPoint are deferred; Phase 10 My Toolkit & Quick Access remains unchanged. No deployment authorized.
