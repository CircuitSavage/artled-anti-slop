"""Measure text contrast over images on the actual glyph pixels (artled rule PA1).

Take two screenshots of the same viewport: one normal, one with the text hidden (visibility: hidden).
Then pass each text box as name,x,y,w,h,#hex,needed:

  python tools/glyph-contrast.py with-text.png without-text.png "h1,163,165,701,263,#2B241C,3" "sub,163,451,457,72,#2B241C,4.5"

The script finds the pixels the text changed (padded by 3px), takes the lightest and darkest background
pixel under them, and reports the worst contrast against the text colour.
"""
import sys
from PIL import Image, ImageChops, ImageFilter


def lum(c):
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = c[:3]
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def ratio(a, b):
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(2)
    with_text = Image.open(sys.argv[1]).convert('RGB')
    without = Image.open(sys.argv[2]).convert('RGB')
    failed = False
    for spec in sys.argv[3:]:
        name, x, y, w, h, hexcol, need = spec.split(',')
        x, y, w, h, need = int(x), int(y), int(w), int(h), float(need)
        fg = lum(tuple(int(hexcol.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)))
        a = with_text.crop((x, y, x + w, y + h))
        b = without.crop((x, y, x + w, y + h))
        mask = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(7))
        lums = [lum(b.getpixel((i, j))) for i in range(w) for j in range(h) if mask.getpixel((i, j))]
        if not lums:
            print(f'{name:8s} no text pixels found in the box')
            continue
        worst = min(ratio(fg, max(lums)), ratio(fg, min(lums)))
        ok = worst >= need
        failed |= not ok
        print(f'{name:8s} worst {worst:.2f}:1  need {need}  {"PASS" if ok else "FAIL"}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
