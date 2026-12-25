#!/usr/bin/env python3
"""Exact V4 roofline-car logo extracted from approved concept, transparent assets."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/workspace/v4-cab"); BRAND = os.path.join(ROOT, "public/brand")
SRC = os.path.expanduser("~/workspace/your_files/media-generation-premium-logo-concept-sheet-2x2-0-ea45482a-b5d1-4285-8cfe-744ef613ea0b.webp")
BLACK = (10,10,10,255); WHITE=(255,255,255,255); GOLD=(198,161,91,255)
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

im = Image.open(SRC).convert("RGB").crop((860,940,1520,1430))
im = im.resize((im.width*2, im.height*2), Image.LANCZOS)

def transparent(img):
    px = img.load(); out = Image.new("RGBA", img.size)
    op = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r,g,b = px[x,y]; m = min(r,g,b)
            a = 255 if m < 200 else max(0, int((255-m)/55*255))
            op[x,y] = (r,g,b,a)
    return out

def white_version(img):
    out = img.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r,g,b,a = px[x,y]
            if a and max(r,g,b)-min(r,g,b) < 40 and r < 160:
                px[x,y] = (255,255,255,a)
    return out

dark = transparent(im)
# replace CAB RENTALS with CAR RENTALS
_d = ImageDraw.Draw(dark)
_d.rectangle([0, 815, dark.width, dark.height], fill=(0,0,0,0))
_f = ImageFont.truetype(FONT_R, 62)
_t = "C A R   R E N T A L S"
_tw = _d.textlength(_t, font=_f)
_d.text(((dark.width-_tw)/2, 845), _t, font=_f, fill=(10,10,10,255))
white = white_version(dark)
mark_dark = dark.crop((0,0,dark.width,730))
mark_white = white.crop((0,0,white.width,730))

def save(img, name, width):
    img.resize((width, round(width*img.height/img.width)), Image.LANCZOS).save(os.path.join(BRAND,name))

for name,img,w in [("logo-dark-1024.png",dark,1024),("logo-dark-2048.png",dark,1320),
                   ("logo-white-1024.png",white,1024),("logo-white-2048.png",white,1320),
                   ("logo-stacked-dark-1024.png",dark,1024),("logo-stacked-white-1024.png",white,1024),
                   ("logo-mark-dark-512.png",mark_dark,512),("logo-mark-dark-1024.png",mark_dark,1024),
                   ("logo-mark-white-512.png",mark_white,512),("logo-mark-white-1024.png",mark_white,1024)]:
    save(img,name,w)

# SVG wrappers referencing PNG (exact artwork)
for name, png in [("logo.svg","logo-dark-1024.png"),("logo-dark.svg","logo-dark-1024.png"),
                  ("logo-white.svg","logo-white-1024.png"),("logo-mark.svg","logo-mark-dark-1024.png"),
                  ("logo-mark-white.svg","logo-mark-white-1024.png")]:
    open(os.path.join(BRAND,name),"w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1320 980" role="img" aria-label="V4 Cab Rentals">'
        f'<image href="{png}" width="1320" height="980"/></svg>\n')

def favicon(size):
    S=8; img=Image.new("RGBA",(size*S,size*S),(0,0,0,0)); d=ImageDraw.Draw(img)
    d.rounded_rectangle([0,0,size*S-1,size*S-1],radius=size*S//5,fill=BLACK)
    mk=mark_white.resize((round(size*S*0.86), round(size*S*0.86*mark_white.height/mark_white.width)), Image.LANCZOS)
    img.alpha_composite(mk,((size*S-mk.width)//2,(size*S-mk.height)//2))
    return img.resize((size,size),Image.LANCZOS)
favicon(32).save(os.path.join(ROOT,"public/favicon-32.png"))
favicon(180).save(os.path.join(ROOT,"public/apple-touch-icon.png"))
favicon(64).save(os.path.join(ROOT,"public/favicon.ico"),format="ICO",sizes=[(64,64),(32,32),(16,16)])
open(os.path.join(ROOT,"public/favicon.svg"),"w").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0a0a0a"/>'
    '<image href="/brand/logo-mark-white-512.png" x="5" y="10" width="54" height="44"/></svg>\n')

og=Image.new("RGBA",(1200,630),BLACK)
lk=white.resize((620,round(620*white.height/white.width)),Image.LANCZOS)
og.alpha_composite(lk,((1200-lk.width)//2,55))
d=ImageDraw.Draw(og); f=ImageFont.truetype(FONT_R,30)
msg="Rental cars delivered in Calicut & Calicut Airport"; tw=d.textlength(msg,font=f)
d.text(((1200-tw)/2,560),msg,font=f,fill=(210,210,210,255))
og.convert("RGB").save(os.path.join(ROOT,"public/og-image.png"))
print("exact logo assets done", dark.size)
