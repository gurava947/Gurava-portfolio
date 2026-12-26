"""Cuts the Material Symbols font down to the icons the site shows.

The full font is 373 KB for 4,300 icons and the site shows a few dozen, so every visit to the resume
page paid for thousands of icons nobody sees. The list of names is packages/ui/styles/fonts/icon-names.json,
and apps/web/src/styles/icon-font.test.js fails when a component uses an icon that is not in it.

To add an icon: put its name in the list, then run
    pip install fonttools brotli
    python scripts/make-icon-font.py
"""

import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / "node_modules/@fontsource/material-symbols-rounded/files/material-symbols-rounded-latin-400-normal.woff2"
NAMES = ROOT / "packages/ui/styles/fonts/icon-names.json"
TARGET = ROOT / "packages/ui/styles/fonts/icons.woff2"


def ligatures(font):
    """Icon name -> glyph. The font draws an icon when its name is typed, through a ligature."""
    letters = {glyph: chr(code) for code, glyph in font.getBestCmap().items()}
    found = {}
    for lookup in font["GSUB"].table.LookupList.Lookup:
        for table in lookup.SubTable:
            table = getattr(table, "ExtSubTable", table)
            for first, entries in getattr(table, "ligatures", {}).items():
                for entry in entries:
                    glyphs = [first, *entry.Component]
                    if all(glyph in letters for glyph in glyphs):
                        found["".join(letters[glyph] for glyph in glyphs)] = entry.LigGlyph
    return found


def main():
    names = json.loads(NAMES.read_text())
    font = TTFont(SOURCE)
    known = ligatures(font)
    unknown = [name for name in names if name not in known]
    if unknown:
        raise SystemExit(f"Not in Material Symbols: {', '.join(unknown)}")

    options = subset.Options(flavor="woff2", layout_features=["*"], layout_closure=False)
    cutter = subset.Subsetter(options)
    cutter.populate(glyphs=[known[name] for name in names], unicodes=sorted({ord(letter) for name in names for letter in name}))
    cutter.subset(font)

    missing = [name for name in names if name not in ligatures(font)]
    if missing:
        raise SystemExit(f"Lost while cutting: {', '.join(missing)}")
    font.flavor = "woff2"
    font.save(TARGET)
    print(f"{len(names)} icons, {TARGET.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
