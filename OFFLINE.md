# Offline app and local toolkit

Implemented 2026-12-10 without new dependencies or processing tools. The catalog remains 57 tools. App icons use the original geometric VivaTools V mark, with no external font or image license requirement.

## Local preferences and privacy

`viva-toolkit-v1` stores only version, ordered favorite tool IDs and per-tool visit count/last-visit timestamp. Recent/most used means page visits, not completed processing. Only known Available IDs survive validation; duplicates/invalid counts are removed and counts are capped at 1,000,000. Storage events synchronize tabs; simultaneous writes are best-effort last-writer-wins, not an accounting ledger. Storage denial/full quota falls back to session memory and displays a warning. Clear usage history preserves favorites. Remove favorites with stars; clear all site data through browser settings to erase preferences and offline assets.

Documents, images, passwords, text inputs and generated outputs remain ephemeral. No accounts, analytics, uploads, API or backend. Theme and language retain their existing local keys.

## Offline contract

The production build creates `dist/sw.js` from a fixed inventory of shipped files. Current bundle after UI polish: 239 assets, approximately 11.3 MiB uncompressed (network transfer can be smaller with compression). It includes application chunks, workers, QPDF WASM, PDF.js resources and Office fonts. No AI model is downloaded. First complete setup requires connectivity and sufficient browser storage. The footer reports preparing, ready or incomplete status; online/offline reflects the browser connection signal, not a guaranteed internet test. Storage can be evicted by the browser; focus/status checks detect missing assets and Retry restores them without reloading active work.

Installation downloads at most four assets concurrently and verifies SHA-256 hashes. Any installation failure rejects the new worker and removes its partial cache. Recovery fetches only the same static allowlist, with integrity verification. The worker caches only exact same-origin GET asset paths without query strings. Navigation returns the cached shell but never adds navigation URLs to the cache. It does not cache POST, arbitrary URLs, external requests, blob URLs or uploaded user files.

Versions derive from asset contents plus worker code. An update waits naturally while existing VivaTools tabs/app windows remain open; there is no skipWaiting or forced reload. Save work, close **all** VivaTools windows, then reopen. Activation removes only obsolete `vivatools-static-*` caches and preserves other cache namespaces. Temporary space may approach twice the app bundle during updates. A failed update leaves the old version usable.

## Installation and hosting limits

Use a supporting desktop/mobile browser on HTTPS or localhost. The manifest supplies standalone display, root scope/start URL and 192/512 icons including a maskable icon; an Apple touch icon is included. An install button appears when the browser offers its install event. Otherwise use the browser menu; iOS uses Share → Add to Home Screen. Private browsing, policy restrictions and browser/device support can disable installation or persistence. No OS installation is performed by tests.

Development mode does not register the worker. Use the production build/preview for offline checks. Future hosting must serve at the origin root, provide SPA navigation fallback, correct MIME types and HTTPS, avoid stale caching of sw.js/index.html, and deploy complete asset sets atomically. Retain old hashed assets during deployment transitions where practical. No deployment or remote repository is authorized by this milestone.

## Validation

Focused Edge checks verify manifest installability in a persistent browser profile, icon decoding, fixed asset inventory, actual offline PDF encryption, image output, Nepali date conversion and a Nepali receipt PDF/preview with embedded fonts. An uncached network request must fail during the offline test. Tests verify no private fixture names/passwords in stored preferences and unchanged cache keys after processing.

Recovery/update checks cover missing cache entries, rejected asset hashes, retry without reload, multiple open tabs, waiting updates and deletion of only obsolete app caches. Toolkit checks cover favorites/filter/order, drag and keyboard controls, persistence, cross-tab clear, storage failure, valid stored schema and mobile Nepali themes. Processing regressions block service workers so request-interception/cancellation tests remain deterministic; dedicated PWA tests enable real service workers. Physical iOS/Android installation, broad device/browser certification and production hosting smoke tests remain release QA.
