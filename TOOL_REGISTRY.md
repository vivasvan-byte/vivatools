# Initial tool registry

The 12 PDF entries are **available** after Phase 02 fixture and browser tests; the other 28 entries remain **planned**. IDs are permanent. Dependencies below are candidates requiring version/license/browser review before installation. Native APIs require capability checks. Every tool preserves originals and must handle invalid inputs, cancellation and resource cleanup where applicable. Categories outside these four have no initial-release entries.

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
| image-compress | Compress Image | Image | Decode and re-encode with selected quality | Canvas | Encoder support varies; lossless PNG may not shrink | Planned |
| image-resize | Resize Image | Image | Scale to explicit dimensions/aspect policy | Canvas | Pixel/memory limits; avoid unintended distortion | Planned |
| image-crop | Crop Image | Image | Export selected pixel rectangle | Canvas | Orientation and coordinate accuracy | Planned |
| image-rotate | Rotate Image | Image | Transform canvas and resize bounds | Canvas | Re-encoding may be lossy; transparent corner policy | Planned |
| image-jpg-to-png | JPG to PNG | Image | Decode JPEG and encode PNG | Canvas | No quality recovery; output may grow | Planned |
| image-png-to-jpg | PNG to JPG | Image | Flatten alpha on chosen background, encode JPEG | Canvas | Transparency lost; explicit background and quality | Planned |
| image-to-webp | Convert to WebP | Image | Re-encode static supported image | Canvas | Verify actual MIME; reject unsupported encoder; no animation preservation | Planned |
| image-remove-metadata | Remove Image Metadata | Image | Decode pixels, normalize orientation, re-encode and inspect | Canvas; metadata verifier TBD | Define supported metadata classes; test EXIF/GPS removal; no blanket privacy guarantee | Planned |
| image-watermark | Image Watermark | Image | Composite user text/logo and export | Canvas | Font availability; output quality; not copy protection | Planned |
| image-batch-resize | Batch Image Resize | Image | Queue shared resize engine and package outputs | Canvas, JSZip | Bounded concurrency/archive size; per-file errors | Planned |
| image-batch-rename | Batch Image Rename | Image | Rename exported copies without changing bytes | File/Blob API, JSZip | Cannot rename originals in place; collisions and unsafe names | Planned |
| image-compare | Image Comparison | Image | Side-by-side/slider and optional pixel difference | Canvas | Normalize dimensions explicitly; visual comparison not semantic equivalence | Planned |
| office-invoice | Invoice Generator | Office Productivity | Validated structured template and downloadable document | pdf-lib; font assets TBD | Decimal-safe totals; user-entered taxes/currency; not jurisdictional compliance guarantee | Planned |
| office-quotation | Quotation Generator | Office Productivity | Shared business template engine | pdf-lib; font assets TBD | Totals, dates, currency and layout; no automatic legal terms | Planned |
| office-receipt | Receipt Generator | Office Productivity | Shared receipt template and export | pdf-lib; font assets TBD | User-provided payment details; not payment verification | Planned |
| office-cv | CV Builder | Office Productivity | Structured sections and paginated PDF | pdf-lib; font assets TBD | Overflow/font coverage; no ATS compatibility guarantee | Planned |
| office-certificate | Certificate Generator | Office Productivity | Layout text and optional artwork in template | pdf-lib, Canvas; fonts TBD | Single certificate initially; licensed assets and Unicode shaping review | Planned |
| office-qr | QR Code Generator | Office Productivity | Encode supplied text locally, export image | QR encoder TBD, Canvas | Payload limits; scan validation; do not fetch encoded URLs | Planned |
| office-word-count | Word Counter | Office Productivity | Unicode-aware text segmentation | Intl.Segmenter with reviewed fallback | Define word rules for English/Nepali; counts depend on segmentation | Planned |
| office-percentage | Percentage Calculator | Office Productivity | Pure numeric calculations | Native TypeScript | Explicit modes; zero denominators and rounding | Planned |
| nepali-bs-to-ad | BS to AD Date Converter | Nepali Utilities | Lookup validated BS month-length data | Vetted calendar dataset/engine TBD | Explicit supported year range; reject invalid dates; no extrapolation | Planned |
| nepali-ad-to-bs | AD to BS Date Converter | Nepali Utilities | Invert shared date mapping | Same calendar dataset/engine | Range boundaries, leap dates and round-trip verification | Planned |
| nepali-calendar | Nepali Calendar | Nepali Utilities | Shared BS/AD engine renders month grid | Same calendar dataset/engine, Intl | Asia/Kathmandu today; holidays excluded until separately vetted | Planned |
| nepali-preeti-to-unicode | Preeti to Unicode | Nepali Utilities | Context-sensitive glyph mapping and reordering | Vetted licensed mapping TBD | Preeti variant and punctuation ambiguities; reference fixture corpus | Planned |
| nepali-unicode-to-preeti | Unicode to Preeti | Nepali Utilities | Reverse mapping with explicit warnings | Same mapping engine; font license review | Not lossless for all Unicode; warn on unsupported characters | Planned |
| nepali-age | Age Calculator | Nepali Utilities | Calendar-aware difference from birth date to reference date | Shared date engine, native date arithmetic | Explicit AD/BS basis; future dates, leap days and month-end semantics | Planned |
| nepali-number-words | Number to Words | Nepali Utilities | Rule-based English/Nepali text generation | Reviewed linguistic rules TBD | Declare numeric range, negative/decimal rules and lakh/crore grouping | Planned |
| nepali-land-area | Nepali Land Area Converter | Nepali Utilities | Convert via canonical area using documented factors | Pure TypeScript; vetted unit references | Separate ropani/aana/paisa/daam and bigha/kattha/dhur; rounding and regional conventions | Planned |

Totals: PDF 12 + Image 12 + Office Productivity 8 + Nepali Utilities 8 = 40. Shared engines reduce implementation duplication without merging tool IDs. Future tools receive new IDs only after scope approval.

## Phase 02 shared limits
PDF input is rejected if encrypted, invalid, larger than 40 MiB total, or over 200 pages. At most 20 files; outputs capped at 40 MiB. No uploads. Processing uses a cancellable worker; PDF.js render/text work supports task cancellation. Page copying may lose document-level forms/bookmarks; edits invalidate signatures. JPEG input embeds original pixels (EXIF orientation not applied). PDF text extraction is not OCR. The remaining categories stay planned.
