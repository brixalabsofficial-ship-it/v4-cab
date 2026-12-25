#!/usr/bin/env python3
"""V4 Cab final brand: V4 roofline typography, full black + champagne gold."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/workspace/v4-cab")
BRAND = os.path.join(ROOT, "public/brand")
os.makedirs(BRAND, exist_ok=True)
BLACK = (10, 10, 10, 255); WHITE = (255, 255, 255, 255); GOLD = (198, 161, 91, 255)
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def bez(p0, p1, p2, p3, n=80):
    pts = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        x = u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0]
        y = u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]
        pts.append((x, y))
    return pts

def roofline(d, ox, oy, w, color, gold, lw):
    # sleek car roofline swoosh in w x w*0.30 box at ox,oy
    h = w * 0.30
    main = bez((ox, oy+h*0.95), (ox+w*0.30, oy-h*0.25), (ox+w*0.70, oy-h*0.18), (ox+w, oy+h*0.72))
    d.line(main, fill=color, width=lw, joint="curve")
    upper = bez((ox+w*0.07, oy+h*0.72), (ox+w*0.34, oy-h*0.42), (ox+w*0.68, oy-h*0.34), (ox+w*0.95, oy+h*0.5))
    d.line(upper, fill=gold, width=max(2, lw//2), joint="curve")
    # window hint
    win = bez((ox+w*0.32, oy+h*0.62), (ox+w*0.46, oy+h*0.02), (ox+w*0.62, oy+h*0.04), (ox+w*0.78, oy+h*0.55))
    d.line(win, fill=color, width=max(2, lw//2), joint="curve")

def mark_png(color, width, gold=GOLD):
    S = 4; W, H = 240*S, 170*S
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    roofline(d, 8*S, 18*S, 224*S, color, gold, 7*S)
    f = ImageFont.truetype(FONT_B, 118*S)
    t = "V4"; tw = d.textlength(t, font=f)
    d.text(((W-tw)/2, 52*S), t, font=f, fill=color)
    return img.resize((width, round(width*170/240)), Image.LANCZOS)

def stacked_png(color, width):
    S = 4; W, H = 360*S, 300*S
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    mk = mark_png(color, 300*S); img.alpha_composite(mk, ((W-mk.width)//2, 0))
    d.rectangle([50*S, 238*S, 310*S, 242*S], fill=GOLD)
    f = ImageFont.truetype(FONT_B, 30*S); t = "C A B   R E N T A L S"
    tw = d.textlength(t, font=f); d.text(((W-tw)/2, 256*S), t, font=f, fill=color)
    return img.resize((width, round(width*300/360)), Image.LANCZOS)

def horizontal_png(color, width):
    S = 4; W, H = 520*S, 170*S
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    mk = mark_png(color, 210*S); img.alpha_composite(mk, (0, (H-mk.height)//2))
    f = ImageFont.truetype(FONT_B, 84*S); d.text((238*S, 22*S), "CAB", font=f, fill=color)
    d.rectangle([242*S, 118*S, 330*S, 122*S], fill=GOLD)
    ft = ImageFont.truetype(FONT_B, 19*S); d.text((242*S, 132*S), "SELF-DRIVE RENTALS", font=ft, fill=color)
    return img.resize((width, round(width*170/520)), Image.LANCZOS)

for name, color, w in [("logo-mark-dark-512.png", BLACK, 512), ("logo-mark-dark-1024.png", BLACK, 1024),
                       ("logo-mark-white-512.png", WHITE, 512), ("logo-mark-white-1024.png", WHITE, 1024)]:
    mark_png(color, w).save(os.path.join(BRAND, name))
for name, color, w in [("logo-dark-1024.png", BLACK, 1024), ("logo-dark-2048.png", BLACK, 2048),
                       ("logo-white-1024.png", WHITE, 1024), ("logo-white-2048.png", WHITE, 2048)]:
    horizontal_png(color, w).save(os.path.join(BRAND, name))
stacked_png(BLACK, 1024).save(os.path.join(BRAND, "logo-stacked-dark-1024.png"))
stacked_png(WHITE, 1024).save(os.path.join(BRAND, "logo-stacked-white-1024.png"))

ROOF = ('<path d="M8,58 C75,0 165,2 232,44" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
        '<path d="M24,46 C85,-8 160,-6 220,32" fill="none" stroke="#c6a15b" stroke-width="3.5" stroke-linecap="round"/>'
        '<path d="M84,40 C112,14 148,14 188,36" fill="none" stroke="{c}" stroke-width="3.5" stroke-linecap="round"/>')
def mark_svg(c):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 170" role="img" aria-label="V4 Cab">'
            + ROOF.format(c=c)
            + f'<text x="120" y="162" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="118" font-weight="800" fill="{c}">V4</text></svg>\n')
def horiz_svg(c):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 170" role="img" aria-label="V4 Cab — Self-drive rentals">'
            f'<g transform="scale(0.875)">' + ROOF.format(c=c)
            + f'<text x="120" y="162" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="118" font-weight="800" fill="{c}">V4</text></g>'
            f'<text x="238" y="102" font-family="Inter, Arial, sans-serif" font-size="84" font-weight="800" fill="{c}">CAB</text>'
            f'<rect x="242" y="118" width="88" height="4" fill="#c6a15b"/>'
            f'<text x="242" y="150" font-family="Inter, Arial, sans-serif" font-size="19" font-weight="700" letter-spacing="2" fill="{c}">SELF-DRIVE RENTALS</text></svg>\n')
open(os.path.join(BRAND, "logo-mark.svg"), "w").write(mark_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-mark-white.svg"), "w").write(mark_svg("#ffffff"))
open(os.path.join(BRAND, "logo.svg"), "w").write(horiz_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-dark.svg"), "w").write(horiz_svg("#0a0a0a"))
open(os.path.join(BRAND, "logo-white.svg"), "w").write(horiz_svg("#ffffff"))

fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0a0a0a"/>'
       f'<g transform="translate(7,12) scale(0.208)">' + ROOF.format(c="#ffffff")
       + '<text x="120" y="162" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="118" font-weight="800" fill="#ffffff">V4</text></g></svg>\n')
open(os.path.join(ROOT, "public/favicon.svg"), "w").write(fav)

def favicon_png(size):
    S = 8; img = Image.new("RGBA", (size*S, size*S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size*S-1, size*S-1], radius=size*S//5, fill=BLACK)
    mk = mark_png(WHITE, round(size*S*0.8))
    img.alpha_composite(mk, ((size*S-mk.width)//2, (size*S-mk.height)//2))
    return img.resize((size, size), Image.LANCZOS)
favicon_png(32).save(os.path.join(ROOT, "public/favicon-32.png"))
favicon_png(180).save(os.path.join(ROOT, "public/apple-touch-icon.png"))
favicon_png(64).save(os.path.join(ROOT, "public/favicon.ico"), format="ICO", sizes=[(64, 64), (32, 32), (16, 16)])

og = Image.new("RGBA", (1200, 630), BLACK)
lk = stacked_png(WHITE, 560); og.alpha_composite(lk, ((1200-lk.width)//2, 70))
d = ImageDraw.Draw(og); f = ImageFont.truetype(FONT_R, 30)
msg = "Rental cars delivered in Calicut & Calicut Airport"
tw = d.textlength(msg, font=f); d.text(((1200-tw)/2, 560), msg, font=f, fill=(210, 210, 210, 255))
og.convert("RGB").save(os.path.join(ROOT, "public/og-image.png"))
print("v4 roofline brand done")
