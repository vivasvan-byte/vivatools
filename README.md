# VivaTools

VivaTools is a planned free, open-source, privacy-first office productivity web application with English and Nepali support. It is **under development: planning only; no runnable application or functional tools exist yet**.

The initial release targets 41 tools: 12 PDF, 12 image, 8 office productivity and 9 Nepali utilities. The long-term vision spans nine categories and approximately 160 tools powered by shared engines.

No mandatory accounts, advertisements, subscriptions, branding watermarks or paid APIs. Browser-local processing is the default; files must never upload silently. Offline/PWA support is planned where feasible.

Read [MASTER_PLAN.md](MASTER_PLAN.md), [ROADMAP.md](ROADMAP.md), [TOOL_REGISTRY.md](TOOL_REGISTRY.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [PROGRESS.md](PROGRESS.md). Future contributors should follow [AGENTS.md](AGENTS.md).

Target stack: React, TypeScript, Vite and browser-native processing, with individually reviewed dependencies. Nothing is installed yet; there are no build/run commands at this stage. MIT is proposed, pending dependency review. The intended GitHub repository and website are future targets, not published services.

## Phase 01 update
The interface foundation now runs locally. All 40 tools remain Coming Soon, with no processing functionality. Use `npm run dev` for development, `npm run build` for a checked production build, and `npm run preview` to preview it. `npm test` validates the registry. See PROGRESS.md for validation limits and DEPENDENCIES.md for the dependency review. Earlier planning-only statements above describe the Phase 00 baseline.

## Phase 02 update
All 12 initial PDF tools now run locally in the browser. The other 28 tools remain Coming Soon. PDF inputs and outputs stay in memory; no upload or backend is used. See TOOL_REGISTRY.md for supported operations and limits. `npm run test:browser` runs Edge-based PDF fixture workflows against the local preview at port 4173. Build first with `npm run build`, then start `npm run preview` in another terminal.

## Phase 03 update
All 12 image tools are now available alongside the 12 PDF tools. Image processing stays in cancellable browser workers; batch resize/rename include ZIP downloads. JPEG, PNG and static WebP are supported within documented limits. Remaining Office/Nepali tools remain Coming Soon. My Toolkit & Quick Access is planned for Phase 10 only. Run `npm test` for registry/format checks and `npm run test:browser` for image/PDF workflows against the production preview.

## Office Productivity milestone
Eight office tools now support local business PDFs, CVs, certificates, QR codes, Unicode counting and percentage calculations. Document previews render the actual PDFs with embedded Noto fonts and tested Devanagari shaping. Personal form content is held in memory only. The initial release target is 41 tools; the new standalone Nepal VAT Calculator remains planned. Phase 10 My Toolkit & Quick Access remains future work. See PROGRESS.md for tests and supported limits.
