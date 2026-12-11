# Met à jour les valeurs imprimées sur les visuels du plateau (barème Balance) et des Gardiens (PV)
import sys; sys.exit("Obsolète depuis le 11/12/2026 : les plateaux et Gardiens sont les visuels finaux de l'auteur (valeurs déjà imprimées).")
# à partir des images d'origine de l'auteur (tts/*_orig.jpg). python3 tools/patch_values.py
import os, json, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(R, *a)
E = json.loads(subprocess.check_output(['node', '-e', "const D=require('%s');console.log(JSON.stringify({b:D.BAL_TABLE,g:D.GUARDIANS.map(g=>g.pv)}))" % P('engine.js')]))
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
BROWN = (52, 30, 12)

def orig(name):
    o = P('tts', name.replace('.jpg', '_orig.jpg'))
    if not os.path.exists(o): Image.open(P('tts', name)).save(o, quality=95)
    return Image.open(o).convert('RGB')

def fill(im, box, src):
    patch = im.crop(src).filter(ImageFilter.GaussianBlur(2))
    x0, y0, x1, y1 = box
    for y in range(y0, y1, patch.height):
        for x in range(x0, x1, patch.width):
            im.paste(patch.crop((0, 0, min(patch.width, x1 - x), min(patch.height, y1 - y))), (x, y))

def text_fit(d, xy_right, y_mid, s, maxw, h):
    size = h
    while True:
        f = ImageFont.truetype(FB, size); bb = d.textbbox((0, 0), s, font=f, stroke_width=3)
        if bb[2] - bb[0] <= maxw or size < 20: break
        size -= 2
    w = bb[2] - bb[0]; x = xy_right - w
    d.text((x, y_mid - (bb[3] - bb[1]) // 2 - bb[1]), s, font=f, fill=BROWN, stroke_width=3, stroke_fill=(250, 240, 215))

# Plateaux : lignes du barème (écart 2, 1, 0), panneau à x = 4450 sur 5000 px
for name in ('board45.jpg', 'board23.jpg'):
    im = orig(name); X = 4450
    feather = im.crop((X + 258, 340, X + 325, 420))
    d = ImageDraw.Draw(im)
    for diff, (y0, y1) in ((2, (340, 420)), (1, (555, 635)), (0, (750, 828))):
        fill(im, (X + 2, y0, X + 372, y1), (X + 40, 440, X + 150, 470))
        s = '%d par ⚖ :  %d' % (1, E['b'][str(diff)][1]) if False else '× %d' % E['b'][str(diff)][1]  # V8-2EQ : PV par Balance
        text_fit(d, X + 262, (y0 + y1) // 2, s, 255, 60)
        im.paste(feather, (X + 263, y0), mask=None)
    im.save(P('tts', name), quality=92)
    im.resize((2600, 520), Image.LANCZOS).save(P('assets', name), quality=90)

# Gardiens : PV 1er / suivants en bas de la tuile
for i, pv in enumerate(E['g'], start=1):
    name = 'guardian%d.jpg' % i; im = orig(name); d = ImageDraw.Draw(im)
    for (x0, x1, right), v in (((15, 132, 128), pv[0]), ((250, 345, 340), pv[1])):
        fill(im, (x0, 1062, x1, 1152), (150, 1160, 240, 1178))
        text_fit(d, right, 1107, str(v), x1 - x0 - 4, 78)
    im.save(P('tts', name), quality=92)
    im.resize((236, 590), Image.LANCZOS).save(P('assets', 'g%da.jpg' % i), quality=90)
print('ok', E['g'])
