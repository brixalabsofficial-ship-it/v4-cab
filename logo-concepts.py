#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import importlib.util, os
spec = importlib.util.spec_from_file_location("brand", os.path.expanduser("~/workspace/v4-cab/make-brand.py"))
# don't exec whole script (it writes assets, harmless but slow); instead copy mask fn via exec of top part
src = open(os.path.expanduser("~/workspace/v4-cab/make-brand.py")).read().split("# --- PNG assets")[0]
ns = {}
exec(src, ns)
car_mask, BLACK, WHITE, GOLD = ns["car_mask"], ns["BLACK"], ns["WHITE"], ns["GOLD"]
FONT_B = ns["FONT_B"]

def car(color, width):
    m = car_mask()
    img = Image.new("RGBA", m.size, color); img.putalpha(m)
    return img.resize((width, round(width*64/120)), Image.LANCZOS)

S = 3
W, H = 560*S, 300*S
sheet = Image.new("RGB", (W*2, H*2), (250, 250, 249))
d = ImageDraw.Draw(sheet)
fb = lambda s: ImageFont.truetype(FONT_B, s*S)

def label(x, y, t):
    d.text((x+24*S, y+18*S), t, font=fb(20), fill=(120,120,120))

# A: circular emblem, gold ring, white car
x, y = 0, 0; label(x, y, "A")
cx, cy, r = x+150*S, y+160*S, 105*S
d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=BLACK)
d.ellipse([cx-r+7*S, cy-r+7*S, cx+r-7*S, cy+r-7*S], outline=GOLD, width=3*S)
c = car(WHITE, 160*S); sheet.paste(c, (cx-c.width//2, cy-c.height//2-14*S), c)
t = "V4"; tw = d.textlength(t, font=fb(34)); d.text((cx-tw/2, cy+38*S), t, font=fb(34), fill=WHITE)
d.text((x+290*S, y+105*S), "V4 CAB", font=fb(52), fill=BLACK)
d.text((x+293*S, y+172*S), "SELF-DRIVE RENTALS", font=fb(16), fill=(90,90,90))
d.rectangle([x+293*S, y+160*S, x+360*S, y+164*S], fill=GOLD)

# B: shield emblem, car front
x, y = W, 0; label(x, y, "B")
cx = x+150*S
shield = [(cx-85*S, y+55*S),(cx+85*S, y+55*S),(cx+85*S, y+150*S),(cx, y+255*S),(cx-85*S, y+150*S)]
d.polygon(shield, fill=BLACK)
# car front: windshield + body + headlights
d.polygon([(cx-48*S,y+118*S),(cx-34*S,y+88*S),(cx+34*S,y+88*S),(cx+48*S,y+118*S)], fill=WHITE)
d.rounded_rectangle([cx-62*S, y+122*S, cx+62*S, y+152*S], radius=10*S, fill=WHITE)
for hx in (cx-44*S, cx+44*S):
    d.ellipse([hx-11*S, y+130*S, hx+11*S, y+142*S], fill=BLACK)
d.rectangle([cx-22*S, y+134*S, cx+22*S, y+140*S], fill=BLACK)
t = "V4"; tw = d.textlength(t, font=fb(30)); d.text((cx-tw/2, y+168*S), t, font=fb(30), fill=GOLD)
d.text((x+290*S, y+105*S), "V4 CAB", font=fb(52), fill=BLACK)
d.text((x+293*S, y+172*S), "SELF-DRIVE RENTALS", font=fb(16), fill=(90,90,90))
d.rectangle([x+293*S, y+160*S, x+360*S, y+164*S], fill=GOLD)

# C: key fob
x, y = 0, H; label(x, y, "C")
cx, cy = x+150*S, y+165*S
d.ellipse([cx-34*S, cy-118*S, cx+34*S, cy-50*S], outline=BLACK, width=9*S)  # key ring
d.rounded_rectangle([cx-62*S, cy-62*S, cx+62*S, cy+95*S], radius=26*S, fill=BLACK)
c = car(WHITE, 96*S); sheet.paste(c, (cx-c.width//2, cy-38*S), c)
t = "V4"; tw = d.textlength(t, font=fb(36)); d.text((cx-tw/2, cy+28*S), t, font=fb(36), fill=WHITE)
d.ellipse([cx-7*S, cy+78*S, cx+7*S, cy+92*S], fill=GOLD)
d.text((x+290*S, y+105*S), "V4 CAB", font=fb(52), fill=BLACK)
d.text((x+293*S, y+172*S), "SELF-DRIVE RENTALS", font=fb(16), fill=(90,90,90))
d.rectangle([x+293*S, y+160*S, x+360*S, y+164*S], fill=GOLD)

# D: steering wheel with V4 center
x, y = W, H; label(x, y, "D")
cx, cy, r = x+150*S, y+160*S, 100*S
d.ellipse([cx-r, cy-r, cx+r, cy+r], outline=BLACK, width=16*S)
d.line([cx-r+14*S, cy+6*S, cx-30*S, cy+6*S], fill=BLACK, width=13*S)
d.line([cx+30*S, cy+6*S, cx+r-14*S, cy+6*S], fill=BLACK, width=13*S)
d.line([cx, cy+28*S, cx, cy+r-14*S], fill=BLACK, width=13*S)
d.ellipse([cx-38*S, cy-32*S, cx+38*S, cy+44*S], fill=BLACK)
t = "V4"; tw = d.textlength(t, font=fb(34)); d.text((cx-tw/2, cy-16*S), t, font=fb(34), fill=WHITE)
d.text((x+290*S, y+105*S), "V4 CAB", font=fb(52), fill=BLACK)
d.text((x+293*S, y+172*S), "SELF-DRIVE RENTALS", font=fb(16), fill=(90,90,90))
d.rectangle([x+293*S, y+160*S, x+360*S, y+164*S], fill=GOLD)

d.line([W,0,W,H*2], fill=(225,225,222), width=2)
d.line([0,H,W*2,H], fill=(225,225,222), width=2)
sheet = sheet.resize((1120, 600), Image.LANCZOS)
os.makedirs(os.path.expanduser("~/workspace/your_files"), exist_ok=True)
sheet.save(os.path.expanduser("~/workspace/your_files/v4-cab-logo-concepts.png"))
print("done")
