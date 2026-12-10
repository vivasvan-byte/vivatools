# v1.0.0 release audit

Reviewed 2026-12-10. Scope: complete reachable Git history, current source, locked dependency metadata, shipped assets and production build. This records evidence, not a guarantee that automated pattern matching can identify every possible secret.

## Privacy and history

- All 10 pre-release commits and 477 reachable objects inventoried; text blobs scanned for recognized access-token/private-key forms, credential assignments and private user-home paths. Binary paths were inventoried separately: only original icons and documented upstream fonts/CMaps/WASM are present.
- No service credentials, private user-home paths or uploaded documents found. Two password-assignment matches are synthetic PDF encryption test fixtures, not real credentials. No rewrite is needed; complete history is retained.
- One commit identity email, GitHub noreply. Project-root references in historical planning files are intentional, not private user-home paths. Upstream author contacts in license notices are public attribution and must remain.
- No tracked/history node_modules, dist, test-results, tmp, private inputs, credential files or release ZIPs. Ignore rules cover those artifacts. Screenshots added to README show the application's empty/synthetic UI only.

## License disposition

Original VivaTools source, documentation and artwork use MIT (LICENSE). Dependencies are not relicensed. Runtime licenses are MIT/ISC/BSD/Zlib/Apache-2.0 and related permissive notices; JSZip's MIT alternative is selected. Noto fonts remain unmodified SIL OFL 1.1; Unicode data keeps its Unicode notice. Build-only Lightning CSS MPL-2.0 components are neither modified nor distributed in the production ZIP. No models are bundled.

- Reviewed all 177 locked dependency entries: none lacked license metadata; the root application now declares MIT. Native optional/build packages are not browser runtime assets.
- Compared all 197 public PDF resources to the installed pdfjs-dist package: byte-identical. Adobe/Foxit/OpenJPEG/JBIG2/qcms/QuickJS notices retained. Liberation Sans font binaries are excluded; historical license text is retained for provenance.
- Both bundled Noto TTF hashes match the official-source hashes in public/office-fonts/README.md; OFL text accompanies them.
- Added complete installed runtime license files and existing PDF/image/Office/Nepali/QPDF notices to production distribution. isarray's license is in its README; native canvas platform licensing comes from its parent package and is Node-only.
- @pdf-lib/fontkit 1.1.1 declares MIT but upstream provides no standalone root copyright/license file. Retained that declaration, actual author/contributor metadata and standard MIT terms without inventing an upstream copyright notice. Original embedded copyright/Apache Brotli comments are preserved. Additional embedded-package notices were retrieved from official npm artifacts using the upstream yarn.lock (35 conservative resolutions where multiple versions exist), not installed or executed. Existing Unicode notices also remain. This upstream packaging limitation is documented rather than represented as a supplied LICENSE file.

Sources: [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0), [OFL FAQ](https://openfontlicense.org/ofl-faq/), [MPL FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/), exact installed packages, official npm metadata/artifacts and [fontkit upstream](https://github.com/Hopding/fontkit). Full shipped texts are in public/*third-party-notices.txt and the asset directories. See DEPENDENCIES.md for versions and processing limitations.

## Hosting preparation

Cloudflare Pages free hosting: main / npm run build / dist. Default SPA fallback, no root 404.html; explicit manifest/worker/WASM MIME headers. Hosting control files are excluded from the offline cache. The cached shell uses `/`, avoiding Cloudflare's canonical index.html redirect. Integrity checks, no input-file caching and natural waiting updates are unchanged.

Cloudflare account sign-in is required before project creation/domain configuration. No root DNS, nameserver, email or unrelated site changes are authorized. Live production verification remains pending until recorded in PROGRESS.md.
