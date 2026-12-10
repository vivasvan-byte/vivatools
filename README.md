# VivaTools v1.0.0

**Everyday tools. One place.** Developed by Vivasvan Byte.

57 free, browser-local tools: **20 PDF, 20 image, 8 office and 9 Nepali utilities**. English/Nepali interface, light/dark themes, responsive layouts, favorites and an installable offline PWA. No account, paid API, backend, ads or imposed watermark.

![VivaTools desktop](docs/screenshots/desktop.png)

<details><summary>Mobile Nepali / dark theme</summary>

![Mobile Nepali interface](docs/screenshots/mobile-nepali-dark.png)

</details>

## Features

- **PDF:** merge, split, rotate, organize/delete/extract pages, JPG/PNG conversion, watermarks, page numbers, text extraction, basic lossless optimization, AES-256 protection, known-owner-password unlock, metadata, page sizes/margins, grayscale and contact sheets.
- **Image:** compression, resize/crop/rotate, JPG/PNG/WebP conversion, metadata removal, watermarking, batch resize/rename, comparison, passport photo sheets, Base64, DPI metadata, color picker, flat-background removal, color adjustment, flip/mirror and collages.
- **Office:** invoice, quotation, receipt, CV and certificate PDFs, QR codes, Unicode word count and percentage calculations.
- **Nepali:** BS/AD dates, calendar, Preeti/Unicode, age, number words, land areas and VAT.
- **My Toolkit:** ordered favorites, recent/most visited tools and clearable local history.

The [tool registry](TOOL_REGISTRY.md) lists permanent IDs and limits. Scanner, OCR, AI and standalone Word/Excel/PowerPoint tools are deferred.

## Run locally

Use Node.js **22.13+** (or a compatible newer LTS) and npm. Local release validation used Node 26.13.1; Pages uses the Node 22 line selected by `.node-version`.

```sh
npm ci
npm run dev
```

Production build and preview:

```sh
npm run build
npm run preview -- --port 4173 --strictPort
```

Open `http://127.0.0.1:4173`. For an existing stale Vite preview lock only, `--bypass-lock` can be added while keeping `--strictPort`. A release ZIP contains static production files; serve its contents from an HTTP(S) origin root. Opening `index.html` via `file://` does not support workers or PWA installation.

## Validation

```sh
npm test
npm run typecheck
npm run test:browser
```

Browser tests expect a built preview on port 4173 and installed Microsoft Edge. Tests use synthetic fixtures, actual output inspection and independent QR decoding. The UI-polish checkpoint passed 17 unit tests and 81 Edge browser tests. Release-specific hosting/PWA results are recorded in [PROGRESS.md](PROGRESS.md). Physical-device testing is not claimed.

## Privacy and offline use

Files, passwords, document form contents and processing results remain in browser memory. No application uploads or processing API exists. Only theme/language, favorite tool IDs and visit counts/timestamps are stored locally. History counts page visits, not successful processing; clear it in My Toolkit. Clear browser site data to remove all preferences and offline assets. Hosting providers still receive ordinary page/asset requests and may retain standard access logs; document contents are not included.

First offline setup needs a complete application download (about 11.5 MiB uncompressed, depending on included notices). The service worker caches only shipped static assets, never uploaded documents. It verifies asset hashes, detects missing caches and waits for all VivaTools tabs/windows to close before activating updates. Save work, close every app window, then reopen when an update is ready. Browser storage can be evicted; installation and browser APIs vary by platform. See [OFFLINE.md](OFFLINE.md).

## Known limitations

- PDF changes may invalidate signatures. Grayscale/contact sheets rasterize; metadata removal is not redaction. Compression cannot guarantee a smaller file. Unlock requires the correct owner password; no security bypass.
- Image processing supports bounded JPEG, PNG and static WebP inputs. Canvas can change color profiles/metadata; flat-background removal is not AI subject segmentation. DPI metadata cannot create detail; passport output does not guarantee official acceptance.
- Office documents embed Noto fonts and support tested English/Nepali shaping. Other scripts and universal ATS/extraction fidelity are not promised.
- BS dates are limited to **2000-01-01–2090-12-30** (AD **1943-04-14–2034-04-13**). Preeti conversion has documented ambiguities; land/VAT results are calculations, not official surveys or tax advice.
- Large files are deliberately bounded to protect memory. Browser/device capabilities, clipboard permissions and physical printing vary.

Details: [ESSENTIAL_TOOLS.md](ESSENTIAL_TOOLS.md), [NEPALI_DATA.md](NEPALI_DATA.md), [tool registry](TOOL_REGISTRY.md).

## Hosting

Cloudflare Pages configuration: project `vivatools`, production branch `main`, build `npm run build`, output `dist`, free plan. Default Pages SPA fallback serves tool routes; no root `404.html` is shipped. `_headers` supplies MIME/cache controls for the manifest, worker and WASM. Build-time PWA inventory excludes hosting control files and uses `/` for the app shell to avoid canonical HTML redirects. Do not enable HTML/script rewriting or injected analytics: integrity checks require original bytes. Keep the Pages URL available when adding a custom domain. Only `tools.bickyrajak.com.np` is authorized; root services/nameservers/email must remain untouched.

Publication status and verified URLs are recorded in [PROGRESS.md](PROGRESS.md) and the [GitHub release](https://github.com/vivasvan-byte/vivatools/releases/tag/v1.0.0).

## License and contributions

Original VivaTools code and artwork are [MIT licensed](LICENSE). Third-party components, data and fonts retain their own licenses; this is not a relicensing of dependencies. Complete shipped notices are under `public/*third-party-notices.txt`, `public/pdf-assets` and `public/office-fonts`. See [DEPENDENCIES.md](DEPENDENCIES.md) and [RELEASE_AUDIT.md](RELEASE_AUDIT.md). Preserve those notices in redistributions.

Follow [AGENTS.md](AGENTS.md) and the [architecture](ARCHITECTURE.md). Keep processing local, preserve input files and add meaningful fixtures before changing tool availability.
