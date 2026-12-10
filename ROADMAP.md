# VivaTools roadmap — early v1.0

Revised 2026-12-10. MASTER_PLAN.md defines scope; TOOL_REGISTRY.md defines stable IDs. Preserve all 57 verified tools (20 PDF, 20 Image, 8 Office, 9 Nepali). No numerical expansion goal. Roadmap entries do not authorize future implementation, remotes, pushing or deployment.

## Completed platform foundation — Phase 10

My Toolkit: favorite stars, dedicated page, drag and keyboard/touch ordering, homepage Quick Access, recent/most visited tools, favorites-only filtering, browser-local persistence and clear usage history. Counts represent tool-page visits, never inferred successful processing. Sensitive input data is not retained. Only available tools and nonempty categories appear publicly.

Offline PWA: manifest and original app icons; installable on supporting browsers; complete versioned static asset cache including workers, WASM, PDF assets and fonts. Initial download requires connectivity. SHA-256 integrity checks, bounded installation concurrency, incomplete-cache detection/retry and natural waiting updates. No uploaded files are cached; no forced refresh of active work. See OFFLINE.md for requirements and test evidence.

## Remaining v1.0 gates — separate authorization required

| Order | Priority | Acceptance gate |
|---|---|---|
| 1 | Release QA | Phase 11 UI polish is complete locally; remaining gates are physical-device/browser certification, final project-license decision, release notes and production-specific performance/hosting checks |
| 2 | GitHub and production deployment — Phase 12 | Explicit authorization for repository/remote/push and hosting; finalized project license and notices; verified hosting limits; HTTPS, root SPA routing, service-worker cache headers, atomic asset deployment, production smoke tests and rollback |

## Deferred to future updates

Document Scanner, local OCR and AI (including arbitrary-scene background segmentation) are outside early v1.0. Also deferred: standalone Word/Excel/PowerPoint categories, extra file tools, advanced document conversions, business-document expansion, bulk certificates/ID cards and workflow automation. Existing Office tools and reliable flat-background removal remain available. No new processing tools were added in Phase 10.

## History and validation

Completed history: Phase 00 planning, 01 foundation, 02 PDF, 03 Image, 05 Office, 06 Nepali, Essentials A PDF and B Image. Phase 04 standalone Office formats remains deferred. Phase 10 implements My Toolkit & Quick Access and offline PWA. Phase 11 UI polish adds the compact v1.0 interface, branding and responsive bilingual themes without new tools or engine changes. Retain historical numbering.

Use focused behavioral tests followed by one combined regression, strict TypeScript and production build. Verify actual outputs and failure behavior. Record limitations honestly and create a local checkpoint. Phase 12 publication is now explicitly authorized for vivasvan-byte/vivatools, Cloudflare Pages free hosting and tools.bickyrajak.com.np only. Stop after successful publication and verification.
