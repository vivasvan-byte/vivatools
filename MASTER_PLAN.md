# VivaTools master plan

## Vision and principles
Build a professional, free, open-source, privacy-first office productivity web application: a practical alternative to multiple document and image utility websites. Free use, no mandatory registration, advertisements, subscription, watermarks, or paid APIs. User-requested watermark tools remain supported; VivaTools adds no branding watermark.

Process files locally wherever feasible. Never upload user files silently; any future remote processing requires explicit informed consent. No mandatory backend. Preserve original files. Provide English and Nepali, light and dark themes, responsive desktop/mobile layouts, accessible consistent UI, PWA support and offline operation where feasible. Ship only functional tools. Exclude audio, video and developer utility categories.

## Scope
Nine categories: PDF Tools, Image Tools, Word Tools, Excel Tools, PowerPoint Tools, Office Productivity Tools, AI Productivity Tools, File Utilities, Nepali Utilities.

Prioritize essential, practical tools over tool count. No numerical expansion target. Standalone Word, Excel and PowerPoint categories are deferred; preserve the existing Office Productivity tools.

Preserved baseline: 41 functional tools (12 PDF, 12 Image, 8 Office Productivity, 9 Nepali Utilities). Authorized essentials expansion: Milestone A adds eight PDF tools; Milestone B targets eight image tools, with honest deferral of unreliable implementations. TOOL_REGISTRY.md is the canonical named inventory. Other categories are future expansion and must not appear as working tools until validated.

Early v1.0 priorities: complete My Toolkit/Favorites/Quick Access and offline PWA in the authorized Phase 10 milestone, then final UI polish/optimization and separately authorized GitHub/production deployment. Defer Document Scanner, OCR, AI and all nonessential planned tools to future updates. No new processing tools in this milestone; preserve all 57 verified tools. Standalone Word/Excel/PowerPoint, extra generators, advanced converters and workflow automation remain deferred.

## Technology and constraints
Target React, TypeScript, Vite, Tailwind CSS, Lucide React, React Router, Web Workers, IndexedDB, Service Worker, Vitest and Playwright. No dependencies are installed in Phase 00.

Candidates: PDF.js, pdf-lib, Canvas API, OpenCV.js, SheetJS Community Edition, docx.js, PptxGenJS, Tesseract.js, ONNX Runtime Web, Transformers.js, JSZip and Web Crypto API. Candidates are not approved dependencies. Review exact version, license, transitive dependencies, browser suitability, maintenance, security, bundle size and distribution obligations before introduction. Review model weights, fonts and datasets separately. Native browser APIs are capabilities, not packages.

Lazy-load heavy libraries; use workers for expensive work. Bound memory, batch concurrency and input limits. Report actual progress, or honest indeterminate states. Handle invalid, large, encrypted and unsupported files. Release workers, buffers and object URLs. Do not promise perfect Office conversion fidelity or implement cosmetic/insecure PDF redaction. Document browser limitations and assess optional desktop processing separately. Validate Nepali calendar and conversion accuracy using vetted data and reference fixtures.

## Distribution and delivery
Original VivaTools code is MIT licensed; third-party notices and font/data licenses remain separately applicable. See RELEASE_AUDIT.md. Future repository: vivasvan-byte/vivatools. Proposed website: tools.bickyrajak.com.np. Proposed hosting: Cloudflare Pages free tier, subject to verified limits at deployment time. None is created or configured by Phase 00.

ROADMAP.md defines phase gates; ARCHITECTURE.md defines technical boundaries; PROGRESS.md records actual state. Phase 00 authorizes local Git setup, identity and planning documents only. No application scaffolding, source, dependency installs, remote repository, push, deployment, APIs, keys, databases or global Git changes.

## Phase 10 — My Toolkit & Quick Access and offline PWA
Star/unstar favorite tools; a personal quick-access toolkit; recently used and most used tools; custom drag-and-drop ordering; favorites-only view; persistent browser-local preferences. No login, database or paid API. Implemented in the separately authorized release-preparation milestone. Usage means tool-page visits, not successful processing; store only tool IDs, counts and timestamps. Clear history preserves favorites. Offline installation caches only versioned shipped assets, with integrity verification, recovery and updates that wait for all tabs to close. No input documents are cached.

## Nepal VAT Calculator — Phase 06
Add a standalone Nepal VAT Calculator to Nepali Utilities (stable ID nepali-vat). Default VAT preset 13%, configurable rate, VAT-inclusive/exclusive modes, net/VAT/total amounts, NPR formatting and English/Nepali UI. This increases the initial release target to 41. Completed in the separately authorized Nepali Utilities milestone. The Office milestone originally used VAT only within business documents. See NEPALI_DATA.md for arithmetic and applicability limits.

## Early v1.0 release boundary — revised 2026-12-10
Current working catalog: 57 unique tools (20 PDF, 20 Image, 8 Office, 9 Nepali), preserving the original 41. Bidirectional Base64 is one tool. Prioritize stabilization and the release gates above; no numerical expansion goal. Current authorization covers Phase 11 UI polish only, followed by validation, documentation, local commit and preview restart. Preserve the 57 processing tools, engines, routes, local preferences and safe offline behavior. No deployment. Roadmap entries are not permission to implement future work, create GitHub remotes or deploy.

## Phase 11 — final v1.0 UI polish
Compact bilingual homepage, cards and toolkit dashboard; original SVG branding and consistent PWA icons; release-ready copy and v1.0 badge; accessible light/dark themes, keyboard/touch states and reduced-motion support. No engine rewrite or new processing tools/dependencies. Real-device certification, finalized project license and separately authorized production publication remain release gates.

## Phase 12 — publication authorization
The user authorized public vivasvan-byte/vivatools with complete history, v1.0.0 tag/release and production ZIP; Cloudflare Pages free plan on main with npm run build / dist; tools.bickyrajak.com.np subdomain only. Preserve all tools and approved UI. No root-domain, nameserver, email or unrelated-site changes. Live verification and account authorization are release gates.
