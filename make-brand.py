#!/usr/bin/env python3
"""V4 Cab v3 brand: premium full-black car silhouette logo + assets."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/workspace/v4-cab")
BRAND = os.path.join(ROOT, "public/brand")
os.makedirs(BRAND, exist_ok=True)
BLACK = (10, 10, 10, 255)
WHITE = (255, 255, 255, 255)
GOLD = (198, 161, 91, 255)
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# Car silhouette in 120x64 space: sleek sedan, windows + wheels punched out
BODY = [(4,46),(4,40),(8,35),(22,31),(36,20),(48,15),(72,15),
        (84,18),(96,27),(110,30),(116,34),(117,40),(117,46)]
WIN1 = [(38,27),(47,19.5),(55,18),(61,18),(61,27)]
WIN2 = [(65,18),(72,18),(82,20.5),(91,27),(65,27)]
WHEELS = [(31,46,8),(93,46,8)]  # cx, cy, r

def car_mask(scale=8):
    """Alpha mask of the car mark at 120x64 * scale."""
    img = Image.new("L", (120*scale, 64*scale), 0)
    d = ImageDraw.Draw(img)
    d.polygon([(x*scale, y*scale) for x, y in BODY], fill=255)
    for win in (WIN1, WIN2):
        d.polygon([(x*scale, y*scale) for x, y in win], fill=0)
    for cx, cy, r in WHEELS:
        d.ellipse([(cx-r)*scale, (cy-r)*scale, (cx+r)*scale, (cy+r)*scale], fill=0)
        hr = 2.6
        d.ellipse([(cx-hr)*scale, (cy-hr)*scale, (cx+hr)*scale, (cy+hr)*scale], fill=255)
    # ground line
    d.rectangle([10*scale, 56*scale, 110*scale, 58.5*scale], fill=255)
    return img

def mark_png(color, width):
    m = car_mask()
    img = Image.new("RGBA", m.size, color)
    img.putalpha(m)
    h = round(width * 64 / 120)
    return img.resize((width, h), Image.LANCZOS)

def lockup_png(color, width, tag_color=None):
    # canvas in 460x120 space: mark 150 wide at left, text right
    S = 4
    img = Image.new("RGBA", (460*S, 120*S), (0, 0, 0, 0))
    mk = mark_png(color, 150*S)
    img.alpha_composite(mk, (0, (120*S - mk.height)//2))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT_B, 58*S)
    d.text((172*S, 18*S), "V4 CAB", font=f, fill=color)
    ft = ImageFont.truetype(FONT_B, 15*S)
    tag = "SELF-DRIVE  RENTALS"
    d.text((175*S, 86*S), tag, font=ft, fill=tag_color or color)
    h = round(width * 120 / 460)
    return img.resize((width, h), Image.LANCZOS)

# --- PNG assets (transparent) ---
for name, color, w in [
    ("logo-mark-dark-512.png", BLACK, 512), ("logo-mark-dark-1024.png", BLACK, 1024),
    ("logo-mark-white-512.png", WHITE, 512), ("logo-mark-white-1024.png", WHITE, 1024),
]:
    mark_png(color, w).save(os.path.join(BRAND, name))
for name, color, w in [
    ("logo-dark-1024.png", BLACK, 1024), ("logo-dark-2048.png", BLACK, 2048),
    ("logo-white-1024.png", WHITE, 1024), ("logo-white-2048.png", WHITE, 2048),
]:
    lockup_png(color, w).save(os.path.join(BRAND, name))

# --- SVG assets ---
def pts(p): return " ".join(f"{x},{y}" for x, y in p)
def car_svg(color):
    wheels = "".join(
        f'<circle cx="{cx}" cy="{cy}" r="{r}"/><circle cx="{cx}" cy="{cy}" r="2.6" fill="{color}"/>'
        for cx, cy, r in WHEELS)
    return (f'<path fill-rule="evenodd" fill="{color}" d="M{pts(BODY).replace(" ", " L")} Z '
            f'M{pts(WIN1).replace(" ", " L")} Z M{pts(WIN2).replace(" ", " L")} Z '
            + "".join(f'M{cx-r},{cy} a{r},{r} 0 1,0 {2*r},0 a{r},{r} 0 1,0 {-2*r},0 ' for cx, cy, r in WHEELS)
            + f'"/><rect x="10" y="56" width="100" height="2.5" fill="{color}"/>'
            + "".join(f'<circle cx="{cx}" cy="{cy}" r="2.6" fill="{color}"/>' for cx, cy, r in WHEELS))

def mark_svg(color):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64" role="img" aria-label="V4 Cab">'
            f'{car_svg(color)}</svg>\n')

def lockup_svg(color):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 120" role="img" aria-label="V4 Cab — Self-drive rentals">'
            f'<g transform="translate(0,20) scale(1.25)">{car_svg(color)}</g>'
            f'<text x="172" y="72" font-family="Inter, Arial, sans-serif" font-size="58" font-weight="800" letter-spacing="1" fill="{color}">V4 CAB</text>'
            f'<text x="175" y="102" font-family="Inter, Arial, sans-serif" font-size="16.5" font-weight="700" letter-spacing="4.5" fill="{color}">SELF-DRIVE RENTALS</text></svg>\n')

open(os.path.join(BRAND, "logo-mark.svg"), "w").write(mark_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-mark-white.svg"), "w").write(mark_svg("#ffffff"))
open(os.path.join(BRAND, "logo.svg"), "w").write(lockup_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-dark.svg"), "w").write(lockup_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-white.svg"), "w").write(lockup_svg("#ffffff"))

# favicon: black rounded square, white car
fav_svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
           f'<rect width="64" height="64" rx="12" fill="#0a0a0a"/>'
           f'<g transform="translate(6,16) scale(0.433)">{car_svg("#ffffff")}</g></svg>\n')
open(os.path.join(ROOT, "public/favicon.svg"), "w").write(fav_svg)

def favicon_png(size):
    S = 8
    img = Image.new("RGBA", (size*S, size*S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size*S-1, size*S-1], radius=size*S//5, fill=BLACK)
    mk = mark_png(WHITE, round(size*S*0.82))
    img.alpha_composite(mk, ((size*S-mk.width)//2, (size*S-mk.height)//2))
    return img.resize((size, size), Image.LANCZOS)

favicon_png(32).save(os.path.join(ROOT, "public/favicon-32.png"))
favicon_png(180).save(os.path.join(ROOT, "public/apple-touch-icon.png"))
favicon_png(64).save(os.path.join(ROOT, "public/favicon.ico"), format="ICO", sizes=[(64, 64), (32, 32), (16, 16)])

# OG image: full black, white lockup, gold rule
og = Image.new("RGBA", (1200, 630), BLACK)
lk = lockup_png(WHITE, 820, tag_color=GOLD)
og.alpha_composite(lk, ((1200-lk.width)//2, 215))
d = ImageDraw.Draw(og)
d.rectangle([520, 455, 680, 459], fill=GOLD)
f = ImageFont.truetype(FONT_R, 30)
msg = "Rental cars delivered in Calicut & Calicut Airport"
tw = d.textlength(msg, font=f)
d.text(((1200-tw)/2, 490), msg, font=f, fill=(210, 210, 210, 255))
og.convert("RGB").save(os.path.join(ROOT, "public/og-image.png"))
og_svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">'
          f'<rect width="1200" height="630" fill="#0a0a0a"/>'
          f'<g transform="translate(190,215) scale(1.78)">{lockup_svg("#ffffff").split(">",1)[1].rsplit("</svg>",1)[0]}</g>'
          f'<rect x="520" y="455" width="160" height="4" fill="#c6a15b"/></svg>\n')
open(os.path.join(BRAND, "og-image.svg"), "w").write(og_svg)
print("brand assets done")
