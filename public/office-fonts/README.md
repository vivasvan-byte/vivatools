# Office fonts

Unmodified static TrueType fonts downloaded from the official notofonts/noto-fonts repository. SIL Open Font License 1.1, retained in OFL.txt. Fonts are served locally and fully embedded in generated PDFs; no CDN or installed-system-font dependency.

- NotoSans-Regular.ttf: https://raw.githubusercontent.com/notofonts/noto-fonts/main/hinted/ttf/NotoSans/NotoSans-Regular.ttf
  SHA256 b85c38ecea8a7cfb39c24e395a4007474fa5a4fc864f6ee33309eb4948d232d5
- NotoSansDevanagari-Regular.ttf: https://raw.githubusercontent.com/notofonts/noto-fonts/main/hinted/ttf/NotoSansDevanagari/NotoSansDevanagari-Regular.ttf
  SHA256 385e78e6359a9d88a0f243d53b1209d7548361ba2194e2b9ec779bcaa7e8949d

Fontkit performs OpenType substitution and positioning. Full-font PDF embedding preserves glyph IDs. Each positioned glyph receives its own text matrix, including x/y offsets and advances; ordinary pdf-lib drawText is not used for complex script. Missing glyph IDs fail export instead of silently substituting boxes. English/Nepali fixtures are visually checked with independent Poppler rendering as well as PDF.js. Other scripts are not promised. Text extraction order/ligature mapping may vary by reader; ATS compatibility is not guaranteed.
