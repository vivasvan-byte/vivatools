# VivaTools 2.0.0 — Release Notes (Local QA Checkpoint)

Status: **Ready for final owner release approval** (on local branch `v2-dev`; not yet merged to `main`, pushed, or deployed).

## Highlights
- **Focused 27-Tool Catalog:** 12 Essential Document Tools, 6 Additional PDF Tools, and all 9 preserved Nepali Utilities.
- **Premium VivaTools 2.0 UI:** Deep navy hero, electric cyan/royal blue accents, vibrant custom document SVG illustrations for all 27 tools, responsive 5/3/2 grid, dedicated Nepali Tools section, and unified light/dark workspace design.
- **Multi-Output Result Workspace & ZIP Downloads:** Individual checkboxes (all selected by default), Select All / Deselect All, selected count & size, image thumbnails with lightbox preview, individual downloads, and lossless `STORE` ZIP downloads with progress.
- **Upgraded JPG to PDF:** Combine all images into one PDF or convert each into a separate PDF (with ZIP download), input thumbnails & reordering, A4/Letter/Fit page sizes, Auto/Portrait/Landscape orientation, margins, and automatic EXIF orientation without JPEG recompression.
- **Inline PDF Text Extraction:** Native selectable preview immediately below the processing area with Plain & Layout-Aware modes, Copy All, Copy Selected, per-page Copy, optional TXT download, adjustable text size, Unicode/Nepali support, and clear OCR warnings for scanned PDFs.
- **High-Quality PDF to JPG / PNG:** Direct rendering presets (`150 DPI / 85%`, `300 DPI / 95%` default, `600 DPI / 100%`), custom JPEG quality slider, lossless PNG option, actual pixel dimensions display, sequential page rendering, and explicit memory warnings (never silently downscales).
- **Visual PDF Editor (`pdf-edit`):** Left thumbnail sidebar, top toolbar, DPR canvas, contextual properties panel, Undo/Redo, zoom/fit controls, Draw/Type/Upload signatures, text (with lazy-loaded English & Nepali Unicode font embedding), images, shapes, freehand pen, highlighter, and lossless PDF export without rasterizing original pages.
- **Local Office Conversions (`pdf-to-word`, `word-to-pdf`, `pdf-to-excel`, `excel-to-pdf`):** Zero new npm dependencies; built with audited `jszip`, `pdfjs-dist`, `pdf-lib`, and lazy-loaded `fontkit` + local OFL Noto fonts. Genuine OOXML `.docx`/`.xlsx` archives and selectable vector PDFs with inline editable table preview (PDF → Excel) and worksheet picker (Excel → PDF).
- **Security & Hardening:** ZIP-bomb/entry-count/path-traversal guards on OOXML imports, SHA-256 verified offline PWA cache with automatic cleanup of old `vivatools-static-*` caches on activation, and zero external document uploads.

## Known Limitations
- Scanned image-only PDFs require OCR (not bundled).
- Visual PDF Editor adds overlays and does not edit existing native PDF text streams or perform cryptographic redaction.
- Complex Word elements (SmartArt, charts, text boxes) and complex Excel features (charts, pivot tables, uncached formulas) are not rendered.
- Legacy binary `.doc` / `.xls` files are not supported (only `.docx` / `.xlsx`).
