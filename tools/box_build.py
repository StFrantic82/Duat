# Couvercle et fond de boîte (boîte télescopique) pour le Print & Play
# python3 tools/box_build.py  -> print/box_cover.jpg (20 x 13 cm) et print/box_back.jpg (19,4 x 12,4 cm), 200 dpi
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
DPI = 200
px = lambda cm: round(cm / 2.54 * DPI)
FT = lambda n, s: ImageFont.truetype(P('tools', 'fonts', n), s)
INK = (52, 32, 14)
random.seed(7)

def parchment(w, h):
    base = Image.new('RGB', (w, h), (241, 228, 199))
    noise = Image.effect_noise((w // 3, h // 3), 22).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    base = Image.blend(base, Image.merge('RGB', [noise.point(lambda v: 200 + v * 0.18)] * 3), 0.18)
    # motif d'éventails de lotus (repris du dos des cartes Vie, très léger)
    lb = Image.open(P('tts', 'life_back.jpg')).convert('RGB').crop((80, 80, 150, 150)).resize((90, 90))
    tile = Image.new('RGB', (w, h))
    for y in range(0, h, 90):
        for x in range(0, w, 90): tile.paste(lb, (x, y))
    base = Image.blend(base, tile, 0.2)
    # vignette
    v = Image.new('L', (w, h), 0); d = ImageDraw.Draw(v)
    for i in range(40): d.rectangle((i * 6, i * 6, w - i * 6, h - i * 6), outline=int(255 * i / 40))
    v = v.filter(ImageFilter.GaussianBlur(40))
    dark = Image.new('RGB', (w, h), (210, 184, 138))
    return Image.composite(base, dark, v)

def border(im, t):
    """Cadre égyptien (frise bleu/or du dos des cartes Vie), étiré sur les 4 côtés."""
    src = Image.open(P('tts', 'life_back.jpg')).convert('RGB'); S = src.width
    b = 62  # épaisseur de la frise dans l'image source
    corner = src.crop((0, 0, b, b)).resize((t, t), Image.LANCZOS)
    seg = src.crop((b + 40, 0, b + 120, b)).resize((round(80 * t / b), t), Image.LANCZOS)
    w, h = im.size
    top = Image.new('RGB', (w - 2 * t, t))
    for x in range(0, top.width, seg.width): top.paste(seg, (x, 0))
    im.paste(top, (t, 0)); im.paste(top.transpose(Image.ROTATE_180), (t, h - t))
    side = Image.new('RGB', (h - 2 * t, t))
    for x in range(0, side.width, seg.width): side.paste(seg, (x, 0))
    im.paste(side.transpose(Image.ROTATE_90), (0, t)); im.paste(side.transpose(Image.ROTATE_270), (w - t, t))
    im.paste(corner, (0, 0)); im.paste(corner.transpose(Image.FLIP_LEFT_RIGHT), (w - t, 0))
    im.paste(corner.transpose(Image.FLIP_TOP_BOTTOM), (0, h - t)); im.paste(corner.transpose(Image.ROTATE_180), (w - t, h - t))
    ImageDraw.Draw(im).rectangle((t, t, w - t - 1, h - t - 1), outline=(150, 105, 40), width=3)

def gold_text(im, xy, text, font, anchor='mm', stroke=5):
    w, h = im.size
    mask = Image.new('L', (w, h), 0); ImageDraw.Draw(mask).text(xy, text, font=font, fill=255, anchor=anchor)
    bb = mask.getbbox()
    grad = Image.new('RGB', (1, 256))
    stops = [(0, (255, 236, 150)), (0.42, (240, 182, 46)), (0.66, (184, 120, 15)), (1, (110, 67, 10))]
    for y in range(256):
        f = y / 255
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= f <= b:
                k = (f - a) / (b - a); grad.putpixel((0, y), tuple(round(ca[i] + (cb[i] - ca[i]) * k) for i in range(3)))
    g = grad.resize((w, bb[3] - bb[1]))
    fill = Image.new('RGB', (w, h)); fill.paste(g, (0, bb[1]))
    sh = Image.new('L', (w, h), 0); ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), text, font=font, fill=150, anchor=anchor, stroke_width=stroke)
    im.paste((40, 22, 8), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ol = Image.new('L', (w, h), 0); ImageDraw.Draw(ol).text(xy, text, font=font, fill=255, anchor=anchor, stroke_width=stroke)
    im.paste((44, 27, 16), (0, 0), ol)
    im.paste(fill, (0, 0), mask)

def rounded(img, r):
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, img.width - 1, img.height - 1), r, fill=255)
    out = img.convert('RGBA'); out.putalpha(m); return out

def shadowed(im, piece, xy, blur=10, off=(6, 8)):
    sh = Image.new('RGBA', (piece.width + 60, piece.height + 60), (0, 0, 0, 0))
    a = piece.split()[3] if piece.mode == 'RGBA' else Image.new('L', piece.size, 255)
    sh.paste((30, 18, 6, 140), (30, 30), a); sh = sh.filter(ImageFilter.GaussianBlur(blur))
    im.paste(sh, (xy[0] - 30 + off[0], xy[1] - 30 + off[1]), sh)
    im.paste(piece, xy, piece if piece.mode == 'RGBA' else None)

def guardian_panel(gid, w):
    g = Image.open(P('tts', 'guardian%d_orig.jpg' % gid)).convert('RGB').crop((86, 262, 386, 862))
    return g.resize((w, round(g.height * w / g.width)), Image.LANCZOS)

def cranio(h):
    c = Image.open(P('assets', 'cranio.png')).convert('RGBA'); return c.resize((round(c.width * h / c.height), h), Image.LANCZOS)

# ---------- Couvercle 20 x 13 cm ----------
def cover():
    W, H = px(20), px(13); im = parchment(W, H); t = 58
    # procession des 9 Gardiens
    n, gap = 9, 6; pw = (W - 2 * t - 40 - gap * (n - 1)) // n
    panels = [guardian_panel(g, pw) for g in range(1, 10)]
    ph = panels[0].height; y0 = H - t - 120 - ph
    band = Image.new('RGB', (n * pw + gap * (n - 1) + 16, ph + 16), (176, 128, 42))
    x = 8
    for p in panels: band.paste(p, (x, 8)); x += pw + gap
    shadowed(im, rounded(band, 10), ((W - band.width) // 2, y0 - 8))
    d = ImageDraw.Draw(im)
    gold_text(im, (W // 2, t + 150), 'DUAT', FT('MarcellusSC.ttf', 250), stroke=6)
    d.text((W // 2, t + 300), 'Le voyage de l’âme jusqu’au jugement d’Osiris', font=FT('AlegreyaSans.ttf', 44), fill=INK, anchor='mm')
    yb = H - t - 60
    d.text((t + 40, yb), 'Johannes Goupy & Matthieu Verdier', font=FT('AlegreyaSans-Bold.ttf', 40), fill=INK, anchor='lm')
    d.text((W // 2 + 120, yb), '2–5 joueurs  ·  30 min', font=FT('AlegreyaSans-Bold.ttf', 40), fill=INK, anchor='mm')
    c = cranio(100); im.paste(c, (W - t - 30 - c.width, yb - c.height // 2), c)
    border(im, t)
    return im

# ---------- Fond 19,4 x 12,4 cm (boîte télescopique : 3 mm de moins de chaque côté) ----------
def back():
    W, H = px(19.4), px(12.4); im = parchment(W, H); t = 52; d = ImageDraw.Draw(im)
    gold_text(im, (t + 40, t + 80), 'DUAT', FT('MarcellusSC.ttf', 120), anchor='lm', stroke=4)
    F = FT('AlegreyaSans.ttf', 31); FB = FT('AlegreyaSans-Bold.ttf', 31)
    pitch = ("Dans l’Égypte ancienne, l’âme des défunts traverse le Duat, le monde souterrain, "
             "avant d’être pesée face à Osiris. Pendant 8 manches, choisissez les cartes Vie qui "
             "façonnent votre existence, franchissez les portes gardées par les dieux et gardez "
             "votre cœur en équilibre : s’il penche trop d’un côté, Ammout le dévorera !")
    def wrap(text, font, width):
        out, line = [], ''
        for w_ in text.split():
            test = (line + ' ' + w_).strip()
            if d.textlength(test, font=font) > width: out.append(line); line = w_
            else: line = test
        return out + [line]
    colw = 760; y = t + 170
    for l in wrap(pitch, F, colw): d.text((t + 40, y), l, font=F, fill=INK); y += 40
    y += 34; d.text((t + 40, y), 'Contenu', font=FT('MarcellusSC.ttf', 38), fill=(120, 70, 12)); y += 52
    items = ['1 plateau Duat recto verso', '9 tuiles Gardien', '10 cartes Personnage', '53 cartes Vie', '30 cartes Dévotion',
             '25 jetons Scarabée', '5 marqueurs Âme et 20 marqueurs Gardien', '1 carnet de scoring']
    half = (len(items) + 1) // 2
    for k, it in enumerate(items):
        xx = t + 40 + (k // half) * 400; yy = y + (k % half) * 46
        d.text((xx, yy), '–  ' + it, font=FT('AlegreyaSans.ttf', 30), fill=INK)
    # matériel en éventail à droite
    rx = W - t - 40
    life = rounded(Image.open(P('assets', 'cards', 'c3.jpg')).convert('RGB').resize((250, 250), Image.LANCZOS), 10)
    ch = rounded(Image.open(P('assets', 'p01.jpg')).convert('RGB').resize((250, 250), Image.LANCZOS), 10)
    dv = rounded(Image.open(P('assets', 'cards', 'd101.jpg')).convert('RGB').resize((250, 250), Image.LANCZOS), 10)
    gd = rounded(Image.open(P('tts', 'guardian4_orig.jpg')).convert('RGB').resize((150, 375), Image.LANCZOS), 8)
    for piece, (x_, y_, rot) in [(dv, (rx - 430, t + 60, 8)), (ch, (rx - 300, t + 120, -6)), (life, (rx - 470, t + 330, -4))]:
        p_ = piece.rotate(rot, expand=True, resample=Image.BICUBIC); shadowed(im, p_, (x_, y_))
    shadowed(im, gd.rotate(5, expand=True, resample=Image.BICUBIC), (rx - 170, t + 300))
    yb = H - t - 70
    d.text((t + 40, yb), '2–5 joueurs  ·  30 minutes', font=FB, fill=INK, anchor='lm')
    d.text((W // 2 + 60, yb), 'Johannes Goupy & Matthieu Verdier', font=F, fill=INK, anchor='mm')
    c = cranio(84); im.paste(c, (W - t - 30 - c.width, yb - c.height // 2), c)
    d.text((W - t - 40 - c.width, yb), 'Prototype · Print & Play', font=FT('AlegreyaSans.ttf', 24), fill=(110, 80, 50), anchor='rm')
    border(im, t)
    return im

if __name__ == '__main__':
    os.makedirs(P('print'), exist_ok=True)
    cover().save(P('print', 'box_cover.jpg'), quality=93, dpi=(DPI, DPI))
    back().save(P('print', 'box_back.jpg'), quality=93, dpi=(DPI, DPI))
    print('ok')
