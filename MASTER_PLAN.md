# VivaTools master plan

## Vision and principles
Build a professional, free, open-source, privacy-first office productivity web application: a practical alternative to multiple document and image utility websites. Free use, no mandatory registration, advertisements, subscription, watermarks, or paid APIs. User-requested watermark tools remain supported; VivaTools adds no branding watermark.

Process files locally wherever feasible. Never upload user files silently; any future remote processing requires explicit informed consent. No mandatory backend. Preserve original files. Provide English and Nepali, light and dark themes, responsive desktop/mobile layouts, accessible consistent UI, PWA support and offline operation where feasible. Ship only functional tools. Exclude audio, video and developer utility categories.

## Scope
Nine categories: PDF Tools, Image Tools, Word Tools, Excel Tools, PowerPoint Tools, Office Productivity Tools, AI Productivity Tools, File Utilities, Nepali Utilities.

Prioritize essential, practical tools over tool count. No numerical expansion target. Standalone Word, Excel and PowerPoint categories are deferred; preserve the existing Office Productivity tools.

Preserved baseline: 41 functional tools (12 PDF, 12 Image, 8 Office Productivity, 9 Nepali Utilities). Authorized essentials expansion: Milestone A adds eight PDF tools; Milestone B targets eight image tools, with honest deferral of unreliable implementations. TOOL_REGISTRY.md is the canonical named inventory. Other categories are future expansion and must not appear as working tools until validated.

Early v1.0 priorities, in order: Document Scanner and local OCR; My Toolkit/Favorites/Quick Access (Phase 10); offline PWA; final UI polish and optimization; then separately authorized GitHub and production deployment. None of these priorities is implemented in the current essentials milestone. Defer all other nonessential plans, including standalone Word/Excel/PowerPoint, business-document expansion, bulk certificates/ID cards, general local-AI assistance, advanced converters and workflow automation. Passport Photo Maker belongs to the completed essentials work, not future expansion.

## Technology and constraints
Target React, TypeScript, Vite, Tailwind CSS, Lucide React, React Router, Web Workers, IndexedDB, Service Worker, Vitest and Playwright. No dependencies are installed in Phase 00.

Candidates: PDF.js, pdf-lib, Canvas API, OpenCV.js, SheetJS Community Edition, docx.js, PptxGenJS, Tesseract.js, ONNX Runtime Web, Transformers.js, JSZip and Web Crypto API. Candidates are not approved dependencies. Review exact version, license, transitive dependencies, browser suitability, maintenance, security, bundle size and distribution obligations before introduction. Review model weights, fonts and datasets separately. Native browser APIs are capabilities, not packages.

Lazy-load heavy libraries; use workers for expensive work. Bound memory, batch concurrency and input limits. Report actual progress, or honest indeterminate states. Handle invalid, large, encrypted and unsupported files. Release workers, buffers and object URLs. Do not promise perfect Office conversion fidelity or implement cosmetic/insecure PDF redaction. Document browser limitations and assess optional desktop processing separately. Validate Nepali calendar and conversion accuracy using vetted data and reference fixtures.

## Distribution and delivery
Proposed MIT license, pending dependency review; no license grant file yet. Future repository: vivasvan-byte/vivatools. Proposed website: tools.bickyrajak.com.np. Proposed hosting: Cloudflare Pages free tier, subject to verified limits at deployment time. None is created or configured by Phase 00.

ROADMAP.md defines phase gates; ARCHITECTURE.md defines technical boundaries; PROGRESS.md records actual state. Phase 00 authorizes local Git setup, identity and planning documents only. No application scaffolding, source, dependency installs, remote repository, push, deployment, APIs, keys, databases or global Git changes.

## Phase 10 — My Toolkit & Quick Access (planned only)
Star/unstar favorite tools; a personal quick-access toolkit; recently used and most used tools; custom drag-and-drop ordering; favorites-only view; persistent browser-local preferences. No login, database or paid API. This personalization is future Phase 10 scope and is not implemented in Phase 03.

## Nepal VAT Calculator — Phase 06
Add a standalone Nepal VAT Calculator to Nepali Utilities (stable ID nepali-vat). Default VAT preset 13%, configurable rate, VAT-inclusive/exclusive modes, net/VAT/total amounts, NPR formatting and English/Nepali UI. This increases the initial release target to 41. Completed in the separately authorized Nepali Utilities milestone. The Office milestone originally used VAT only within business documents. See NEPALI_DATA.md for arithmetic and applicability limits.

## Early v1.0 release boundary — revised 2026-12-10
Current working catalog: 57 unique tools (20 PDF, 20 Image, 8 Office, 9 Nepali), preserving the original 41. Bidirectional Base64 is one tool. Prioritize stabilization and the five ordered priorities above; no numerical expansion goal. Current authorization ends after image milestone validation and local commit. Roadmap entries are not permission to implement future work, create GitHub remotes or deploy.
