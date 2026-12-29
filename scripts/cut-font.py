"""Makes src/fonts/AlloLatin.woff2, the small Allo every visitor loads, from the full one in allo-font.

    pip install fonttools brotli
    python3 scripts/cut-font.py        (after npm ci, from the root of the repo)

It keeps the Latin letters and signs below, weights 400 to 700, every optical size, and the one roundness the
foundation uses (--font-roundness: 20). Run it again when allo-font, that roundness or the weights in use change.
It prints the unicode-range for src/app/layout.tsx: what only the full font has.
"""

import os

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SOURCE = "node_modules/allo-font/fonts/webfonts/AlloVariable.woff2"
TARGET = "src/fonts/AlloLatin.woff2"
AXES = {"ROND": 20, "wght": (400, 700)}
WANTED = {
    *range(0x20, 0x7F), *range(0xA0, 0x100), *range(0x2010, 0x2028), *range(0x2190, 0x2194),
    *map(ord, "ıŒœˆ˚˜‰‹›€™−"),
}


def ranges(codes):
    out = []
    for code in sorted(codes):
        if out and code == out[-1][1] + 1:
            out[-1][1] = code
        else:
            out.append([code, code])
    return ", ".join(f"U+{a:X}-{b:X}" if a != b else f"U+{a:X}" for a, b in out)


full = TTFont(SOURCE)
everything = set(full.getBestCmap())

options = subset.Options()
options.name_IDs = ["*"]  # the licence is in there
options.recalc_timestamp = False
cutter = subset.Subsetter(options)
cutter.populate(unicodes=WANTED)
cutter.subset(full)
cut = instantiateVariableFont(full, AXES)
cut.recalcTimestamp = False
cut.flavor = "woff2"
cut.save(TARGET)

kept = set(TTFont(TARGET).getBestCmap())
assert kept == WANTED & everything, "characters are missing from the cut"
rest = {code for code in everything - kept if not 0xE000 <= code < 0xF900}  # without Allo's own private signs
print(f"{TARGET}: {os.path.getsize(TARGET)} bytes, {len(kept)} characters\n\n{ranges(rest)}")
