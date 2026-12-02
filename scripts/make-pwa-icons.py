"""Builds the PWA icons in public/icons/ (192, 512 and a maskable 512).

Usage:
  python3 scripts/make-pwa-icons.py path/to/real-book-cover.png   # uses the real artwork
  python3 scripts/make-pwa-icons.py                               # neutral maroon/gold placeholder

The real artwork is centre-cropped to a square. The maskable icon keeps the important
part inside the central 80% "safe zone" so Android can round or crop it freely.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

MAROON, GOLD = (87, 37, 60), (177, 138, 69)
out = Path(__file__).resolve().parent.parent / "public" / "icons"
out.mkdir(parents=True, exist_ok=True)

def square(img):
    w, h = img.size
    s = min(w, h)
    return img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))

def placeholder(size):
    im = Image.new("RGB", (size, size), MAROON)
    d = ImageDraw.Draw(im)
    m = int(size * 0.22)
    d.ellipse((m, m, size - m, size - m), outline=GOLD, width=max(2, size // 40))
    c = size // 2
    r = int(size * 0.06)
    d.ellipse((c - r, c - r, c + r, c + r), fill=GOLD)
    return im

src = None
if len(sys.argv) > 1:
    src = square(Image.open(sys.argv[1]).convert("RGB"))
    src.load()

def make(size, safe=1.0):
    if src is None:
        return placeholder(size)
    if safe >= 1.0:
        return src.resize((size, size), Image.LANCZOS)
    canvas = Image.new("RGB", (size, size), MAROON)
    inner = int(size * safe)
    canvas.paste(src.resize((inner, inner), Image.LANCZOS), ((size - inner) // 2, (size - inner) // 2))
    return canvas

make(192).save(out / "icon-192.png", "PNG", optimize=True)
make(512).save(out / "icon-512.png", "PNG", optimize=True)
make(512, safe=0.8).save(out / "icon-maskable-512.png", "PNG", optimize=True)
print("icons written to", out, "(real artwork)" if src else "(placeholder)")
