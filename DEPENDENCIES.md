# Phase 01 dependency review

Registry metadata reviewed before installation. Direct UI packages use MIT or ISC; TypeScript uses Apache-2.0. Node 26 satisfies Vite and Router engine ranges. Packages are browser UI or build tooling; no file processing libraries, fonts, models or remote services added. Locked transitive licenses follow below; preserve upstream notices on distribution. npm install reported zero known vulnerabilities. Exact versions pinned in package.json and package-lock.json.

node_modules/@jridgewell/gen-mapping | 0.3.13 | MIT
node_modules/@jridgewell/remapping | 2.3.5 | MIT
node_modules/@jridgewell/resolve-uri | 3.1.3 | MIT
node_modules/@jridgewell/sourcemap-codec | 1.6.0 | MIT
node_modules/@jridgewell/trace-mapping | 0.3.31 | MIT
node_modules/@oxc-project/types | 0.161.0 | MIT
node_modules/@rolldown/binding-android-arm-eabi | 1.4.0 | MIT
node_modules/@rolldown/binding-android-arm64 | 1.4.0 | MIT
node_modules/@rolldown/binding-darwin-arm64 | 1.4.0 | MIT
node_modules/@rolldown/binding-darwin-x64 | 1.4.0 | MIT
node_modules/@rolldown/binding-freebsd-x64 | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-arm-gnueabihf | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-arm64-gnu | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-arm64-musl | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-ppc64-gnu | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-s390x-gnu | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-x64-gnu | 1.4.0 | MIT
node_modules/@rolldown/binding-linux-x64-musl | 1.4.0 | MIT
node_modules/@rolldown/binding-openharmony-arm64 | 1.4.0 | MIT
node_modules/@rolldown/binding-wasm32-wasi | 1.4.0 | MIT
node_modules/@rolldown/binding-win32-arm64-msvc | 1.4.0 | MIT
node_modules/@rolldown/binding-win32-x64-msvc | 1.4.0 | MIT
node_modules/@rolldown/pluginutils | 1.1.2 | MIT
node_modules/@tailwindcss/node | 4.3.5 | MIT
node_modules/@tailwindcss/oxide | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-android-arm64 | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-darwin-arm64 | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-darwin-x64 | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-freebsd-x64 | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-linux-arm-gnueabihf | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-linux-arm64-gnu | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-linux-arm64-musl | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-linux-x64-gnu | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-linux-x64-musl | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core | 1.11.3 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime | 1.11.3 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/wasi-threads | 1.2.3 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@napi-rs/wasm-runtime | 1.2.2 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@tybys/wasm-util | 0.10.3 | MIT
node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/tslib | 2.8.1 | 0BSD
node_modules/@tailwindcss/oxide-win32-arm64-msvc | 4.3.5 | MIT
node_modules/@tailwindcss/oxide-win32-x64-msvc | 4.3.5 | MIT
node_modules/@tailwindcss/vite | 4.3.5 | MIT
node_modules/@types/react | 19.3.3 | MIT
node_modules/@types/react-dom | 19.3.0 | MIT
node_modules/@typescript/typescript-aix-ppc64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-darwin-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-darwin-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-freebsd-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-freebsd-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-arm | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-loong64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-mips64el | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-ppc64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-riscv64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-s390x | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-linux-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-netbsd-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-netbsd-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-openbsd-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-openbsd-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-sunos-x64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-win32-arm64 | 7.0.2 | Apache-2.0
node_modules/@typescript/typescript-win32-x64 | 7.0.2 | Apache-2.0
node_modules/cookie | 1.1.1 | MIT
node_modules/csstype | 3.2.4 | MIT
node_modules/detect-libc | 2.1.2 | Apache-2.0
node_modules/enhanced-resolve | 5.27.2 | MIT
node_modules/fdir | 6.5.0 | MIT
node_modules/fsevents | 2.3.3 | MIT
node_modules/graceful-fs | 4.2.12 | BlueOak-1.0.0
node_modules/jiti | 2.7.0 | MIT
node_modules/lightningcss | 1.33.0 | MPL-2.0
node_modules/lightningcss-android-arm64 | 1.33.0 | MPL-2.0
node_modules/lightningcss-darwin-arm64 | 1.33.0 | MPL-2.0
node_modules/lightningcss-darwin-x64 | 1.33.0 | MPL-2.0
node_modules/lightningcss-freebsd-x64 | 1.33.0 | MPL-2.0
node_modules/lightningcss-linux-arm-gnueabihf | 1.33.0 | MPL-2.0
node_modules/lightningcss-linux-arm64-gnu | 1.33.0 | MPL-2.0
node_modules/lightningcss-linux-arm64-musl | 1.33.0 | MPL-2.0
node_modules/lightningcss-linux-x64-gnu | 1.33.0 | MPL-2.0
node_modules/lightningcss-linux-x64-musl | 1.33.0 | MPL-2.0
node_modules/lightningcss-win32-arm64-msvc | 1.33.0 | MPL-2.0
node_modules/lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0
node_modules/lucide-react | 1.89.0 | ISC
node_modules/magic-string | 1.4.5 | MIT
node_modules/nanoid | 3.3.20 | MIT
node_modules/napi-windows-process-start-time | 0.1.0 | MIT
node_modules/picocolors | 1.1.1 | ISC
node_modules/picomatch | 4.0.7 | MIT
node_modules/postcss | 8.5.34 | MIT
node_modules/react | 19.3.1 | MIT
node_modules/react-dom | 19.3.1 | MIT
node_modules/react-router | 7.18.7 | MIT
node_modules/react-router-dom | 7.18.7 | MIT
node_modules/rolldown | 1.4.0 | MIT
node_modules/scheduler | 0.28.0 | MIT
node_modules/set-cookie-parser | 2.7.3 | MIT
node_modules/source-map-js | 1.3.0 | BSD-3-Clause
node_modules/tailwindcss | 4.3.5 | MIT
node_modules/tapable | 2.3.6 | MIT
node_modules/tinyglobby | 0.2.17 | MIT
node_modules/typescript | 7.0.2 | Apache-2.0
node_modules/vite | 8.4.2 | MIT

## Phase 02 dependency and asset review
- pdf-lib 1.17.1: MIT; mature browser/worker PDF editing library, not a renderer/OCR or full PDF fidelity engine. Upstream release cadence is slow, so malformed-input handling and fixtures are required. Transitive @pdf-lib/standard-fonts and @pdf-lib/upng are MIT; pako and tslib are permissive (see lockfile). No remote runtime required.
- pdfjs-dist 6.5.438: Apache-2.0; maintained Mozilla PDF rendering/text engine. Node requirement >=22.13 or >=24 is met by Node 26. Worker and CMaps/WASM assets are served locally, loaded only with PDF routes. Optional native canvas is a Node dependency and not in browser runtime.
- @playwright/test 1.65.2: Apache-2.0, development-only; uses installed Microsoft Edge for browser tests. No browser download required.
- Local assets in public/pdf-assets preserve upstream licenses. Adobe CMaps and Foxit fonts use BSD-style notices; OpenJPEG/JBIG2/qcms use permissive notices; QuickJS uses MIT. Liberation Sans binaries are deliberately excluded because their bundled license is GPL-2.0 with font exception; system sans-serif fallback may vary by device. LICENSE_LIBERATION is retained as provenance, not a claim that the font ships. No model or remote font added.
- npm install reported zero known vulnerabilities. Exact dependencies pinned and locked. Preserve all upstream license/copyright notices on distribution. Project MIT decision remains pending overall release review.

References: https://pdf-lib.js.org/docs/api/classes/pdfdocument ; https://mozilla.github.io/pdf.js/ ; installed package LICENSE files and public/pdf-assets notices.

## Phase 03 dependency review
Only JSZip 3.10.2 was added (MIT option selected from MIT OR GPL-3.0-or-later). It supports browser workers and TypeScript and generates ZIP files locally. Native createImageBitmap, OffscreenCanvas and Blob APIs handle decoding, orientation, transforms and encoding; no image-processing dependency, external font or remote API is used. Unsupported browser capabilities produce an explicit error.

JSZip is mature; upstream releases are infrequent. Only bounded archive creation is used (no archive extraction or untrusted ZIP paths). STORE mode avoids wasting CPU recompressing image formats; streamFiles reduces intermediate buffering, but final ZIP remains in memory. Aggregate limits are enforced; cancellation terminates the worker. Runtime transitive dependencies include lie/immediate, readable-stream and its shims (MIT), pako (MIT/Zlib), and setimmediate (MIT). Copyright/license texts are included in public/image-third-party-notices.txt. Exact versions are in package-lock.json. Installation audit reported zero known vulnerabilities. This is not a guarantee against undisclosed vulnerabilities.

Metadata removal is a PNG-only output contract: re-encode oriented pixels, remove all ancillary chunks, then verify only IHDR/IDAT/IEND. It does not sanitize visible or steganographic pixel data. Browser sRGB output and system fonts impose documented color/text limitations.

## Office Productivity milestone dependency review
- qrcode 1.5.4 (MIT): mature open-source QR encoder with browser support; local module-matrix encoding, four-module quiet zone, L/M/Q/H error correction. PNG/SVG are rendered locally and independently decoded in tests. Browser runtime uses dijkstrajs (MIT); pngjs/yargs are package CLI/Node dependencies, not browser uploads or services. Input length/dimensions/contrast are bounded; QR output is never injected as arbitrary SVG markup.
- @pdf-lib/fontkit 1.1.1 (MIT): custom-font embedding and OpenType shaping; regenerator-runtime 0.14.1 (MIT) is required by its Indic shaping implementation. These are mature but infrequently released dependencies; complex-script regression fixtures are retained. Full embedded TTFs and explicit glyph positioning handle conjuncts/marks; no unsupported generic drawText claim.
- @types/qrcode 1.5.6 (MIT) and @zxing/library 0.23.0 (Apache-2.0) are development-only typing/independent scan validation dependencies. No external scan service.
- Official unmodified Noto Sans and Noto Sans Devanagari static TTFs use SIL OFL 1.1. Source URLs, content hashes and redistribution license are retained under public/office-fonts. Fonts are bundled locally, not fetched from a third-party service at runtime. The generated PDF fully embeds both fonts, which increases file size but avoids glyph-ID/subsetting mismatches.
- Runtime notices retained in public/office-third-party-notices.txt. Exact versions locked. npm installation audit reported no known vulnerabilities. Project-wide MIT release review remains a separate gate; retain third-party notices and font license on distribution.

## Nepali Utilities dependency/data review — 2026-12-10
No npm packages installed. Reviewed and vendored only fixed, dependency-free data/rules: nepali-date-converter 3.4.2 month table (MIT), nepalibhasha/nepali-fonts pinned Preeti map/rules (MIT), Unicode CLDR 48 Nepali number spellings (Unicode-3.0). Full notices shipped in public/nepali-third-party-notices.txt; exact sources, hashes, rejected package candidates and conversion limits in NEPALI_DATA.md. No font added; existing Devanagari-capable UI font stack is retained. These are community/data standards sources, not official certification; updates require manual review, reference fixtures and range checks. Preeti text is bounded and isolated in a terminable worker. Native Intl, Date, BigInt, Clipboard, Blob, download and print APIs need no processing service. Nepali lazy UI chunk ~10.8 kB gzip, text worker ~3.6 kB uncompressed; homepage structure is unchanged. Existing dependencies and lockfile unchanged.

## Essentials dependency review — Milestone A
Added @arshad-shah/qpdf-wasm 0.1.0 after inspecting exact wrapper/binary licenses and source. MIT wrapper, QPDF 12.2.0 Apache-2.0, zlib, libjpeg-turbo BSD/IJG and Emscripten MIT/NCSA notices retained in public/essential-third-party-notices.txt. No runtime transitive npm dependencies; local lazy WASM about 2.824 MB (776 kB gzip). New wrapper acceptance verified actual AES-256 revision 6 encryption, decryption, wrong/user-only password rejection and metadata cleanup in Edge. Existing PDF/image engines reused, not rewritten. Full limits and sources in ESSENTIAL_TOOLS.md. npm installation audit reported no known vulnerabilities. No AI model added.

## Essentials image dependency review — Milestone B
No new image dependencies or models. Native Canvas/ImageBitmap, existing validated decoding/PNG sanitizer and existing pdf-lib generate outputs. Original edge-connected color flood fill implements explicitly scoped solid-background removal; no model weights, downloads or license obligations added. Broad scene segmentation is deferred. Nepal photo presets use official factual dimension guidance, with a historical MRP preset labeled accordingly. Sources, color/DPI/physical-print limitations and memory bounds are documented in ESSENTIAL_TOOLS.md. Existing dependency/font notices remain unchanged.

## v1.0.0 distribution review
MIT finalized for original code only. All 177 locked dependency entries reviewed; bundled PDF resources and font hashes verified. Complete runtime and fontkit embedded notices added. JSZip MIT alternative selected; build-only MPL components are not distributed in the browser ZIP. Fontkit upstream root-notice packaging limitation is explicitly recorded in RELEASE_AUDIT.md. No dependency or engine was changed.
