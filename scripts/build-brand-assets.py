"""Generate favicons, PWA icons, UI logos and the social preview image
from the 2000x2000 source logos in public/OC-Logo*/.

Run from the project root:  python scripts/build-brand-assets.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "brand"
OUT.mkdir(exist_ok=True)

WHITE = Image.open(PUBLIC / "OC-Logo-transparent" / "logo-white-transaprent.png").convert("RGBA")
BLACK = Image.open(PUBLIC / "OC-Logo-transparent" / "logo-black-transparent.png").convert("RGBA")

BG_DARK = (26, 26, 46)  # --bg of the dark theme (#1a1a2e)
ACCENT = (232, 168, 124)  # --accent (#e8a87c)
TEXT_DIM = (136, 136, 170)


def trimmed(img):
    return img.crop(img.getchannel("A").getbbox())


def fit(img, size):
    """Scale img to fit inside size=(w, h), keeping aspect ratio."""
    w, h = img.size
    s = min(size[0] / w, size[1] / h)
    return img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)


def square_icon(size, content_ratio, bg=(0, 0, 0, 255), logo=None, radius=0):
    """Logo centred on a square background, occupying content_ratio of the width."""
    logo = trimmed(logo or WHITE)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bg_layer = Image.new("RGBA", (size, size), bg)
    if radius:
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius, fill=255)
        canvas.paste(bg_layer, (0, 0), mask)
    else:
        canvas = bg_layer
    mark = fit(logo, (round(size * content_ratio), round(size * content_ratio)))
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    return canvas


# --- UI logos (trimmed, transparent) -------------------------------------
fit(trimmed(WHITE), (256, 256)).save(OUT / "logo-white.png", optimize=True)
fit(trimmed(BLACK), (256, 256)).save(OUT / "logo-black.png", optimize=True)

# --- Favicons: tight crop so the monogram stays legible at 16px ----------
fav = square_icon(256, 0.9, bg=(0, 0, 0, 255), radius=48)
fav.resize((32, 32), Image.LANCZOS).save(OUT / "favicon-32.png", optimize=True)
fav.save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

# --- Apple touch icon (iOS rounds corners itself; no transparency) -------
square_icon(180, 0.76).save(OUT / "apple-touch-icon.png", optimize=True)

# --- PWA icons -----------------------------------------------------------
square_icon(192, 0.78).save(OUT / "icon-192.png", optimize=True)
square_icon(512, 0.78).save(OUT / "icon-512.png", optimize=True)
# Maskable: keep the mark inside the 80% safe circle
square_icon(512, 0.56).save(OUT / "icon-maskable-512.png", optimize=True)

# --- Social preview (Open Graph / Twitter), 1200x630 ---------------------
og = Image.new("RGBA", (1200, 630), BG_DARK + (255,))
draw = ImageDraw.Draw(og)
# dashed frame, echoing the terminal welcome box
for x in range(40, 1160, 14):
    draw.line((x, 40, x + 7, 40), fill=(90, 90, 138), width=2)
    draw.line((x, 589, x + 7, 589), fill=(90, 90, 138), width=2)
for y in range(40, 590, 14):
    draw.line((40, y, 40, y + 7), fill=(90, 90, 138), width=2)
    draw.line((1159, y, 1159, y + 7), fill=(90, 90, 138), width=2)

mark = fit(trimmed(WHITE), (360, 360))
og.alpha_composite(mark, (110, (630 - mark.height) // 2))
draw.line((530, 190, 530, 440), fill=(90, 90, 138), width=2)

fonts = Path("C:/Windows/Fonts")
bold = ImageFont.truetype(str(fonts / "consolab.ttf"), 60)
reg = ImageFont.truetype(str(fonts / "consola.ttf"), 30)
small = ImageFont.truetype(str(fonts / "consola.ttf"), 24)
draw.text((580, 205), "Omkaar", font=bold, fill=(226, 226, 240))
draw.text((580, 275), "Chakraborty", font=bold, fill=(226, 226, 240))
draw.text((580, 365), "Backend & Full-Stack Engineer", font=reg, fill=ACCENT)
draw.text((580, 410), "> Bangalore, India", font=small, fill=TEXT_DIM)
og.convert("RGB").save(PUBLIC / "og-image.png", optimize=True)

for p in sorted(OUT.iterdir()) + [PUBLIC / "favicon.ico", PUBLIC / "og-image.png"]:
    print(f"{p.relative_to(ROOT)}  {p.stat().st_size // 1024} KB")
