# Module 03: PPTX — Anatomy and Limits

PPTX is zip + XML (PresentationML), 16:9 (12192000×6858000 EMU). Minimum: master + blank layout + theme + textbox slides.

## Container Parts

`[Content_Types].xml` → `_rels/.rels` → `ppt/presentation.xml` → `ppt/_rels/presentation.xml.rels` → `ppt/slideMasters/slideMaster1.xml` (+rels to layout and theme) → `ppt/slideLayouts/slideLayout1.xml` → `ppt/theme/theme1.xml` → `ppt/slides/slideN.xml` (+rels to layout per slide).

Slides use textbox elements (not placeholders), so the layout stays blank. PowerPoint and LibreOffice open the container cleanly.

## Input Format

One slide per line: `Title|bullet1;bullet2;bullet3`. Without `|`, creates a title-only slide. Supports Cyrillic (UTF-8 XML).

## Limits

No images, charts, diagrams, speaker notes, transitions, or custom master themes (uses one dark-blue "Minimal" palette). For image slides, use headless LibreOffice or an external library.

## Verification

Open in PowerPoint or LibreOffice; check XML well-formedness. Selftest: `node scripts/build-pptx.mjs --selftest`.
