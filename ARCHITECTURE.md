# Browser-first architecture

Architectural contracts; implemented Phase 10 platform services are recorded below.

## Boundaries
- Application shell: React + TypeScript, Vite, React Router, localized navigation, theme and accessibility primitives. Tailwind and Lucide are candidates for presentation.
- Tool catalog: stable registry IDs, category, localized metadata, capabilities and lazy adapter imports. Planned entries are not exposed as functional tools.
- Tool adapters: validate user options, compose shared engines, present preview/progress/download. No duplicate processing logic.
- Shared engines: PDF page operations/rendering/text; image decode/transform/encode; document templates; text/numeric utilities; Nepali calendar/mapping/units; archive/export. Future OCR/AI and Office formats stay isolated.
- Platform services: file validation, capability detection, worker scheduling, persistence consent, download lifecycle, localization, error handling and offline cache policy.

## Job and resource contract
Jobs have an ID, tool ID, typed options, validated input descriptors and cancellation signal. Worker messages carry job ID, stage, measured completed/total work where available, warnings and typed result/error. Use indeterminate progress when total work is unknown; never invent percentages. Ignore stale results from cancelled jobs. Outputs include actual MIME type, filename, size and warnings.

Transfer ArrayBuffers where possible, queue work with bounded concurrency, process pages/images incrementally and set limits from browser/device measurements. OffscreenCanvas is feature-detected; fall back to bounded main-thread chunks or explicit unsupported messaging. Cancellation terminates non-cooperative workers. Always revoke object URLs and release canvases, workers and buffers after completion/error/cancellation. Keep input files immutable.

## Privacy and offline
Default file handling is ephemeral memory. IndexedDB saves drafts/settings only through an explicit retention choice, with clear deletion controls and quota/error handling. Do not log content or filenames to remote services. Network requests for code/assets are distinct from file uploads; no processing service receives files silently. Future remote options require explicit consent and separate review.

Service Worker caches versioned shell/static assets; optional large models/language packs require explicit download and size disclosure. Never cache user documents implicitly. Offline capability depends on assets already being available. Provide cache eviction and update handling that does not interrupt active jobs. Treat stored and rendered document content as untrusted; avoid executing embedded scripts or unsafe HTML.

## Output integrity and edge cases
Validate signatures, dimensions/page counts and formats rather than trusting extensions alone. Reject unsupported encryption or malformed inputs clearly. PDF edits may invalidate signatures; disclose this. Compression is best-effort and must show before/after sizes; return the original or explain when no reduction is achieved. Raster recompression is a separate explicit lossy option because it can remove text/accessibility/vector content. Metadata removal must verify the output encoder's behavior, not assume all metadata vanished.

Document exports prioritize predictable templates, with no fidelity promise for arbitrary Office conversion. Nepali dates require a versioned, licensed, vetted dataset with defined range; never extrapolate BS dates. Define timezone and calendar semantics for age calculations. Preeti mapping is versioned and ambiguous reverse mappings are disclosed. Land conversion distinguishes Terai and hill units and states factors.

## Dependency and validation gates
For every package record exact version/source, SPDX license, transitive obligations, maintenance/security, browser/worker support, offline assets, bundle/memory costs and alternatives before adoption. PDF.js/pdf-lib, Canvas, JSZip and doc-template libraries are provisional; no license approval is implied. QR and Nepali data/mapping providers remain undecided. AI model weights and training/data notices need separate review.

Vitest covers pure engines and fixtures; Playwright covers actual browser operations, downloads, offline behavior, keyboard use, localization, errors and cancellation. Use synthetic/public licensed fixtures without private user documents. Set measured performance budgets in Phase 01 and validate on desktop and constrained mobile browsers. Capability fallback must be explicit, never silently upload. React/TypeScript/Vite versions and package engine ranges will be pinned and checked in Phase 01.

## Implemented Phase 10 platform services
`src/toolkit.tsx` owns versioned local preferences (known available IDs, ordered favorites, visit counts/timestamps), bounds/sanitizes stored values and synchronizes browser tabs. Storage failure falls back to memory with an indicator; clearing usage preserves favorites. No input content or filenames persist.

`node scripts/build-pwa.mjs` runs after Vite and hashes all shipped dist assets plus the service-worker template. The worker installs with four concurrent downloads, verifies SHA-256 bytes, and caches only allowlisted same-origin static GET assets without queries. Navigation serves the cached app shell without caching requested URLs. POST, blob, external and arbitrary requests are not cached. Natural waiting activation avoids interrupting jobs; activation deletes only obsolete VivaTools cache versions. Status checks detect missing assets; explicit retry restores them without page reload. No new runtime/build dependencies. See OFFLINE.md.
