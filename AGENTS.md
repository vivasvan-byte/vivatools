# Instructions for future sessions

- Work only in F:\VivaTools; inspect current Git state and read MASTER_PLAN.md, ROADMAP.md, ARCHITECTURE.md and PROGRESS.md before changes.
- Execute only the authorized phase. Phase 00 stops after planning and conditional local initial commit. Do not infer authorization for Phase 01.
- Keep MASTER_PLAN.md authoritative for scope and TOOL_REGISTRY.md authoritative for stable tool IDs. Update progress and relevant plans when implementation decisions change.
- Preserve privacy: local processing first, no silent uploads, no mandatory accounts/backend/paid APIs, no analytics carrying document content. Never expose credentials or private file data in logs.
- Ship real functionality only. Preserve original user files. No cosmetic PDF redaction, perfect-conversion claims, ads, subscriptions or imposed watermarks.
- Use shared typed engines and thin tool adapters; lazy-load heavy dependencies and run expensive work in cancellable workers with bounded memory and honest progress.
- Review exact dependency/model/font/data licenses and browser suitability before installing. Proposed MIT is not yet finalized.
- Include English/Nepali, accessibility, responsive layout and both themes in implementation acceptance. Validate Nepali conversions against vetted fixtures and explicit supported ranges.
- Test meaningful behavior, failures and resource cleanup. Do not mark planned tools functional before acceptance evidence exists.
- Never change global Git configuration or create remotes, push, deploy, configure services or request keys without scope authorization. Avoid unrelated directory scans and unrelated edits.
- Keep documentation concise; report blockers honestly. No sub-agent delegation unless explicitly requested.
