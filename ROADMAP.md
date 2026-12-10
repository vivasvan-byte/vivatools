# VivaTools roadmap — early v1.0

Revised 2026-12-10. Prioritize essential, practical tools and a stable early release over tool count. MASTER_PLAN.md defines scope; TOOL_REGISTRY.md defines stable IDs. Preserve all existing functionality. Each remaining priority requires explicit authorization: this roadmap does not authorize implementation, GitHub creation, pushing or deployment.

## Current checkpoint

The original 41 tools are preserved. Essentials A adds eight PDF tools; Essentials B adds eight image tools, giving 57 unique tools: 20 PDF, 20 Image, 8 Office Productivity and 9 Nepali Utilities. Bidirectional Base64 is one tool. Limits and sources are recorded in NEPALI_DATA.md and ESSENTIAL_TOOLS.md. The current session completes only Essentials B, documentation, validation and a local commit.

Completed history: Phase 00 planning; Phase 01 foundation; Phase 02 PDF; Phase 03 Image; Phase 05 Office; Phase 06 Nepali; Essentials A PDF checkpoint. Phase 04 standalone Word/Excel/PowerPoint was skipped and remains deferred. Retain original phase numbers as historical references rather than renumbering accepted work.

## Remaining priorities — ordered, not implemented now

| Order | Priority | Acceptance gate |
|---|---|---|
| 1 | Document Scanner and local OCR | Explicit tool scope; local capture/import and document correction; reviewed engine/model/language-data licenses and download sizes; opt-in assets; bounded cancellable processing; English/Nepali fixture accuracy and honest OCR limitations; no silent upload |
| 2 | My Toolkit, Favorites and Quick Access — Phase 10 | Star/unstar, personal toolkit, recently used/most used, custom drag-and-drop and keyboard ordering, favorites-only view; browser-local preferences; reset/clear and storage-denied behavior; no login/database/paid API |
| 3 | Offline PWA — Phase 10 | Offline shell and previously available assets; clear first-download requirements; service-worker updates/cache deletion; no caching sensitive input files or passwords; install/update/offline tests |
| 4 | Final UI polish and optimization — Phase 11 | Preserve working functionality; bilingual accessibility, responsive themes, dependency/license review, browser/device coverage, performance/memory budgets and full release regressions; resolve blockers before release |
| 5 | GitHub and production deployment — Phase 12 | Separate explicit authorization for repository/remote/push and hosting; finalized project license and notices; verified hosting limits; HTTPS/domain configuration, production smoke tests, rollback and release notes |

## Deferred outside early v1.0

All nonessential planned tools/capabilities are deferred: standalone Word, Excel and PowerPoint; extra file utilities; general local-AI assistance; arbitrary-scene AI background segmentation; advanced document conversions; business-document expansion, bulk certificate/ID-card generation and reusable multi-tool workflow automation. Existing Office generators and all other working tools remain available. Revisit deferred work only through explicit user authorization, not as a prerequisite to finishing the current milestone.

My Toolkit & Quick Access remains Phase 10 with its full planned feature set. Priorities above are planning updates only. No future-priority implementation, remote repository or deployment is part of this session.

## Validation and checkpoint policy

Use focused fixture/browser tests for each implementation milestone and a local Git checkpoint. At the end of the essentials pair run one combined regression suite, strict TypeScript checking and production build. Verify actual generated outputs, failure behavior, cancellation and resource cleanup. Record limitations and any deferred tool honestly; never mark placeholders functional. Resume from checkpoints after interruption rather than repeat completed work.
