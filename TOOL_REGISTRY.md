# Initial tool registry

All 57 entries (20 PDF, 20 Image, 8 Office and 9 Nepali) are **available** after fixture and browser tests. Nepali data sources, supported ranges and conversion limits are documented in NEPALI_DATA.md. IDs are permanent. Dependencies below are candidates requiring version/license/browser review before installation. Native APIs require capability checks. Every tool preserves originals and must handle invalid inputs, cancellation and resource cleanup where applicable. Categories outside these four have no initial-release entries.

| Stable ID | Tool | Category | Processing approach | Candidate dependencies | Limitations / acceptance focus | Status |
|---|---|---|---|---|---|---|
| pdf-merge | Merge PDF | PDF | Copy selected pages into new document | pdf-lib | Memory/page limits; encrypted files unsupported initially; signatures invalidated | Available |
| pdf-split | Split PDF | PDF | Create files from validated page ranges | pdf-lib | One PDF per selected page; individual downloads | Available |
| pdf-rotate | Rotate PDF | PDF | Apply page rotation metadata | pdf-lib | Right-angle rotations; preserve page content | Available |
| pdf-organize | Organize PDF | PDF | Thumbnail preview and ordered page copy | PDF.js, pdf-lib | One-page preview; selected order; preserve exact chosen order | Available |
| pdf-delete-pages | Delete PDF Pages | PDF | Copy remaining pages | pdf-lib | Reject empty result and invalid selections | Available |
| pdf-extract-pages | Extract PDF Pages | PDF | Copy chosen pages into one output | pdf-lib | Explicit order and duplicate-page semantics | Available |
| pdf-jpg-to-pdf | JPG to PDF | PDF | Embed images on sized pages | pdf-lib, Canvas | Orientation, page sizing and large image limits | Available |
| pdf-to-jpg | PDF to JPG | PDF | Render pages then encode JPEG | PDF.js, Canvas | 144 DPI JPEG; white background; individual downloads; 16 MP per page | Available |
| pdf-watermark | PDF Watermark | PDF | Add user-chosen ASCII text overlay | pdf-lib | ASCII text only (1–100 characters); centered; not copy protection | Available |
| pdf-page-numbers | PDF Page Numbers | PDF | Draw numbers with configurable start/position | pdf-lib | Page boxes, rotation and embedded font coverage | Available |
| pdf-text-extract | PDF Text Extraction | PDF | Extract text layer into text output | PDF.js | Reading order imperfect; scanned pages require future OCR | Available |
| pdf-compress-basic | Basic PDF Compression | PDF | Lossless object-stream reserialization; returns original if no reduction | pdf-lib | No guaranteed reduction; compare sizes; no rasterization; signatures/PDF-A not preserved | Available |
| image-compress | Compress Image | Image | Decode and re-encode with selected quality | Canvas | Encoder support varies; lossless PNG may not shrink | Available |
| image-resize | Resize Image | Image | Scale to explicit dimensions/aspect policy | Canvas | Pixel/memory limits; avoid unintended distortion | Available |
| image-crop | Crop Image | Image | Export selected pixel rectangle | Canvas | Orientation and coordinate accuracy | Available |
| image-rotate | Rotate Image | Image | Transform canvas and resize bounds | Canvas | Re-encoding may be lossy; transparent corner policy | Available |
| image-jpg-to-png | JPG to PNG | Image | Decode JPEG and encode PNG | Canvas | No quality recovery; output may grow | Available |
| image-png-to-jpg | PNG to JPG | Image | Flatten alpha on chosen background, encode JPEG | Canvas | Transparency lost; explicit background and quality | Available |
| image-to-webp | Convert to WebP | Image | Re-encode static supported image | Canvas | Verify actual MIME; reject unsupported encoder; no animation preservation | Available |
| image-remove-metadata | Remove Image Metadata | Image | Decode pixels, normalize orientation, re-encode and inspect | Canvas; strict PNG chunk verifier | PNG output with only IHDR/IDAT/IEND; EXIF/GPS/XMP/ICC/text chunks absent; not pixel anonymization | Available |
| image-watermark | Image Watermark | Image | Composite centered user text and export | Canvas | Font availability; output quality; not copy protection | Available |
| image-batch-resize | Batch Image Resize | Image | Queue shared resize engine and package outputs | Canvas, JSZip | Bounded concurrency/archive size; per-file errors | Available |
| image-batch-rename | Batch Image Rename | Image | Rename exported copies without changing bytes | File/Blob API, JSZip | Cannot rename originals in place; collisions and unsafe names | Available |
| image-compare | Image Comparison | Image | Side-by-side and before/after slider | Canvas | Normalize dimensions explicitly; visual comparison not semantic equivalence | Available |
| office-invoice | Invoice Generator | Office Productivity | Validated structured template and downloadable document | pdf-lib, fontkit; embedded OFL Noto fonts | Decimal-safe totals; user-entered taxes/currency; not jurisdictional compliance guarantee | Available |
| office-quotation | Quotation Generator | Office Productivity | Shared business template engine | pdf-lib, fontkit; embedded OFL Noto fonts | Totals, dates, currency and layout; no automatic legal terms | Available |
| office-receipt | Receipt Generator | Office Productivity | Shared receipt template and export | pdf-lib, fontkit; embedded OFL Noto fonts | User-provided payment details; not payment verification | Available |
| office-cv | CV Builder | Office Productivity | Structured sections and paginated PDF | pdf-lib, fontkit; embedded OFL Noto fonts | Overflow/font coverage; no ATS compatibility guarantee | Available |
| office-certificate | Certificate Generator | Office Productivity | Layout text and optional artwork in template | pdf-lib, fontkit, Canvas; embedded OFL Noto fonts | Single certificate initially; licensed assets and Unicode shaping review | Available |
| office-qr | QR Code Generator | Office Productivity | Encode supplied text locally, export image | qrcode (MIT), Canvas, SVG | Payload limits; scan validation; do not fetch encoded URLs | Available |
| office-word-count | Word Counter | Office Productivity | Unicode-aware text segmentation | Intl.Segmenter (modern browser required) | Define word rules for English/Nepali; counts depend on segmentation | Available |
| office-percentage | Percentage Calculator | Office Productivity | Pure numeric calculations | Native TypeScript | 12 significant digits; explicit modes; zero denominators and rounding | Available |
| nepali-bs-to-ad | BS to AD Date Converter | Nepali Utilities | Strict BS civil-day conversion | Vendored Nepali-Date 3.4.2 data, MIT | BS 2000-01-01–2090-12-30; no extrapolation | Available |
| nepali-ad-to-bs | AD to BS Date Converter | Nepali Utilities | Strict AD civil-day conversion | Shared BS month table and native UTC arithmetic | AD 1943-04-14–2034-04-13; leap/date validation | Available |
| nepali-calendar | Nepali Calendar | Nepali Utilities | Monthly BS grid, paired AD dates, selection and print | Shared local calendar engine | No holiday, festival, tithi or Panchanga dataset | Available |
| nepali-preeti-to-unicode | Preeti to Unicode | Nepali Utilities | Preeti map and reordering in cancellable worker | Pinned nepalibhasha MIT mapping | 10,000 characters; 200 per token; assumes Preeti-only input | Available |
| nepali-unicode-to-preeti | Unicode to Preeti | Nepali Utilities | Canonical inverse and strict round-trip guard | Shared MIT map, locally authored inverse | Mixed Latin/unsupported sequences rejected; no perfect legacy round trip | Available |
| nepali-age | Age Calculator | Nepali Utilities | BS births converted to Gregorian civil age and birthdays | Shared date engine | AD results; Feb 29 becomes Feb 28; month-end clamping; future births rejected | Available |
| nepali-number-words | Number to Words | Nepali Utilities | Exact BigInt and string number spelling | Vendored CLDR 48, Unicode-3.0 | 12 integer digits; 6 decimals or 2 for NPR; lakh/crore/arab/kharab | Available |
| nepali-land-area | Nepali Land Area Converter | Nepali Utilities | Exact rational area and normalized compound output | Documented Nepal factors; native BigInt | 12 units; half-up display at 6 decimals; not official survey | Available |
| nepali-vat | Nepal VAT Calculator | Nepali Utilities | Inclusive/exclusive paisa-exact VAT calculations | Existing Office decimal/round/money helpers | 13% preset; 0–100% rate; half-up; calculation not tax advice | Available |

| pdf-protect | Protect PDF with Password | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-unlock | Unlock PDF with Known Password | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-metadata | PDF Metadata Viewer and Remover | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-to-png | PDF to PNG | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-png-to-pdf | PNG to PDF | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-page-size | PDF Page Size and Margin Adjustment | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-grayscale | PDF Grayscale Converter | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |
| pdf-contact-sheet | PDF Contact Sheet Generator | PDF | Browser-local shared PDF engines | QPDF 12.2.0 / pdf-lib / PDF.js / Canvas | See ESSENTIAL_TOOLS.md; 20 MiB, 50 pages; explicit raster/metadata/password limits | Available |

| image-passport | Passport Size Photo Maker | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-base64 | Image to Base64 and Base64 to Image | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-dpi | Image DPI Settings | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-color-picker | Image Color Picker | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-background-remove | Image Background Removal | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-adjust | Image Color and Brightness Adjustment | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-flip | Image Flip and Mirror | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |
| image-collage | Image Collage Maker | Image | Local Canvas/worker; existing image decoder | Native APIs; existing pdf-lib for photo sheets | See ESSENTIAL_TOOLS.md; bounded pixels; explicit DPI/background/color limits | Available |

Totals: PDF 20 + Image 20 + Office Productivity 8 + Nepali Utilities 9 = 57. Shared engines reduce implementation duplication without merging tool IDs. Future tools receive new IDs only after scope approval.

## Phase 02 shared limits
PDF input is rejected if encrypted, invalid, larger than 40 MiB total, or over 200 pages. At most 20 files; outputs capped at 40 MiB. No uploads. Processing uses a cancellable worker; PDF.js render/text work supports task cancellation. Page copying may lose document-level forms/bookmarks; edits invalidate signatures. JPEG input embeds original pixels (EXIF orientation not applied). PDF text extraction is not OCR. The remaining categories stay planned.

## Phase 03 shared image limits
JPEG, PNG and static WebP only. Header checks before native decoding; explicit EXIF orientation. 40 MiB aggregate input/output, 20 files, 12 MP per image, 24 MP aggregate, 8192 px maximum side. OffscreenCanvas workers with cancellation and sequential batches. Native browser sRGB/8-bit export may alter color/profile fidelity; no HDR or animation support. PNG/WebP preserve alpha; JPEG uses selected solid background. Metadata removal exports verified critical-chunk-only PNG. Batch rename preserves bytes and metadata; numbered sanitized filenames prevent ZIP collisions. Batch resize/rename provide ZIP plus individual downloads. Unsupported browser encoders are rejected; originals remain unchanged.

## Office milestone limits and conventions
All eight Office tools are browser-local. Document forms are memory-only; full Noto Sans/Devanagari fonts are embedded with shaped glyph positioning. A4 PDFs auto-paginate up to 15 pages; certificates must fit one page. Invoice/quotation: up to 40 rows, quantity 3 decimals, money/rates 2 decimals, line/discount/tax half-up rounding, independent VAT and other tax on discounted subtotal, 1 billion currency-unit total cap, selectable NPR/INR/USD/EUR/GBP. No tax-compliance certification. Optional JPEG/PNG logos/photos/signatures are validated and normalized; 4 MiB/12 MP input limits. CV/certificate offer modern/classic templates. QR PNG and SVG independently scan-tested for all five payload types and L/M/Q/H levels; minimum contrast and module size enforced. Word count uses Unicode graphemes and locale segmentation; reading/speaking rates are estimates. Percentage math uses finite floating-point values and rejects zero denominators. Standalone nepali-vat was subsequently implemented in Phase 06 with the same monetary primitives.

## Release-preparation catalog policy
The count remains 57 unique processing tools. My Toolkit, Quick Access and offline installation are platform features, not additional tools. Public lists filter to Available entries and nonempty categories. Document Scanner, OCR, AI and all nonessential proposed tools remain deferred.
