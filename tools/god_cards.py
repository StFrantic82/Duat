# Cartes Dieu (41 × 63 mm) qui remplaceraient les cartes Dévotion : 24 cartes + dos, PDF à imprimer
# python3 tools/god_cards.py -> print/duat-cartes-dieu.pdf (+ images dans print/dieux/)
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import box_build as BB
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(R, *a)
DPI = 300; W, H = round(41 / 25.4 * DPI), round(63 / 25.4 * DPI)  # 484 × 744
FT = lambda n, s: ImageFont.truetype(P('tools', 'fonts', n), s)
INK = (44, 27, 14)
OUT = P('print', 'dieux'); os.makedirs(OUT, exist_ok=True)

# dieu : (couleur, visuel) ; visuel = ('tete', n° de Gardien) ou ('icone', fichier)
GODS = {
    'Thot':   ((28, 70, 150), ('tete', 7)),
    'Ptah':   ((222, 140, 20), ('icone', 'iR2.png')),
    'Osiris': ((46, 120, 60), ('icone', 'iR1.png')),
    'Maât':   ((170, 40, 50), ('icone', 'balance_clean.png')),
    'Anubis': ((60, 60, 66), ('tete', 8)),
    'Isis':   ((110, 70, 150), ('icone', 'iAK.png')),
    'Horus':  ((205, 105, 20), ('tete', 4)),
    'Khépri': ((20, 120, 120), ('icone', 'scarab.png')),
}
TYPES = {'I': ('⚡', 'Immédiate', 'Appliquez l’effet, puis défaussez la carte.'),
         'P': ('∞', 'Permanente', 'Gardez-la devant vous jusqu’à la fin de la partie.'),
         'R': ('⌛', 'Réserve', 'Gardez-la en main ; défaussez-la pour utiliser l’effet.')}
TOK = {'R3': 'iR3.png', 'R2': 'iR2.png', 'R1': 'iR1.png', 'BAL': 'balance_clean.png', 'CN': 'iCN.png', 'CB': 'iCB.png', 'PV': 'iPV.png', 'SC': 'scarab.png'}
CARDS = [
    ('Thot', 'I', 'Gagnez un jeton Connaissance : posez-le à gauche ou à droite de votre jeu.', 'R3'),
    ('Thot', 'P', 'Chaque fois que vous piochez une carte Dieu, piochez-en 2, gardez-en 1 et défaussez l’autre.', None),
    ('Thot', 'R', 'Regardez les 3 prochaines cartes Vie de la pioche et remettez-les dans l’ordre de votre choix.', None),
    ('Ptah', 'I', 'Gagnez un jeton Artisanat : posez-le à gauche ou à droite de votre jeu.', 'R2'),
    ('Ptah', 'P', 'Vos changements de direction coûtent 1 Scarabée de moins.', None),
    ('Ptah', 'R', 'Posez votre carte Vie à n’importe quel emplacement autorisé, sans suivre la direction imposée.', None),
    ('Osiris', 'I', 'Gagnez un jeton Agriculture : posez-le à gauche ou à droite de votre jeu.', 'R1'),
    ('Osiris', 'P', 'En fin de partie, Ammout ne peut pas vous dévorer : un écart de 3 ou plus compte comme un écart de 2.', None),
    ('Osiris', 'R', 'Glissez une carte de la rivière sous la pioche et révélez-en une nouvelle à sa place.', None),
    ('Maât', 'I', 'Gagnez un jeton Balance : posez-le à gauche ou à droite de votre jeu.', 'BAL'),
    ('Maât', 'P', 'En fin de partie, gagnez 1 PV par Balance visible dans votre jeu.', None),
    ('Maât', 'R', 'En fin de partie : ignorez une icône cœur de votre choix pour calculer votre écart.', None),
    ('Anubis', 'I', 'Gagnez un jeton cœur noir : posez-le à gauche de votre jeu.', 'CN'),
    ('Anubis', 'P', 'Vous pouvez revendiquer jusqu’à 5 Gardiens au lieu de 4.', None),
    ('Anubis', 'R', 'Récupérez vos marqueurs Gardien dépensés et retirés du jeu.', None),
    ('Isis', 'I', 'Gagnez un jeton cœur blanc : posez-le à droite de votre jeu.', 'CB'),
    ('Isis', 'P', 'Le prérequis de chaque Gardien est réduit de 1 pour vous.', None),
    ('Isis', 'R', 'Quand vous revendiquez un Gardien en 2e place, prenez quand même ses PV hauts.', None),
    ('Horus', 'I', 'Gagnez 2 PV.', 'PV'),
    ('Horus', 'P', 'En fin de partie, gagnez 2 PV par Gardien que vous avez revendiqué en 1re place.', None),
    ('Horus', 'R', 'Choisissez votre carte Vie en premier ce tour-ci.', None),
    ('Khépri', 'I', 'Gagnez 1 Scarabée.', 'SC'),
    ('Khépri', 'P', 'À chaque manche, la première carte que vous prenez coûte 1 Scarabée de moins.', None),
    ('Khépri', 'R', 'Gagnez autant de Scarabées que d’Ankh visibles dans votre jeu (3 au plus).', None),
]

def icon(f, s):
    im = Image.open(P('assets', f)).convert('RGBA'); im = im.crop(im.split()[3].point(lambda a: 255 if a > 60 else 0).getbbox()); k = s / max(im.size); return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)

def disc(color, vis, d):
    """Médaillon rond : tête du dieu (illustration des Gardiens) ou emblème sur fond de couleur."""
    S = d * 2
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S - 1, S - 1), fill=255)
    if vis[0] == 'tete':
        g = Image.open(P('tts', 'guardian%d_orig.jpg' % vis[1])).convert('RGB').crop((150, 245, 370, 465)).resize((S, S), Image.LANCZOS)
        inner = g.convert('RGBA')
    else:
        inner = Image.new('RGBA', (S, S), color + (255,))
        glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse((S * .2, S * .2, S * .8, S * .8), fill=70)
        inner.paste((255, 236, 170), (0, 0), glow.filter(ImageFilter.GaussianBlur(S * .08)))
        t = icon(vis[1], int(S * .7)); inner.alpha_composite(t, ((S - t.width) // 2, (S - t.height) // 2))
    inner.putalpha(m)
    out = Image.new('RGBA', (S + 24, S + 24), (0, 0, 0, 0)); dd = ImageDraw.Draw(out)
    dd.ellipse((0, 0, S + 23, S + 23), fill=(184, 134, 47)); dd.ellipse((6, 6, S + 17, S + 17), fill=(110, 67, 10))
    out.alpha_composite(inner, (12, 12))
    return out.resize(((S + 24) // 2, (S + 24) // 2), Image.LANCZOS)

def wrap(d, text, font, width):
    lines, line = [], ''
    for w_ in text.replace(' :', '\u00a0:').replace(' ;', '\u00a0;').split(' '):
        t = (line + ' ' + w_).strip()
        if d.textlength(t, font=font) > width and line: lines.append(line); line = w_
        else: line = t
    return lines + [line]

def front(god, typ, text, tok, n):
    color, vis = GODS[god]
    im = BB.parchment(W, H); t = 30
    d = ImageDraw.Draw(im)
    # bandeau du nom
    d.rounded_rectangle((t + 14, t + 14, W - t - 14, t + 82), 14, fill=color, outline=(184, 134, 47), width=4)
    d.text((W // 2, t + 49), god.upper(), font=FT('MarcellusSC.ttf', 44), fill=(255, 244, 214), anchor='mm')
    md = disc(color, vis, 150); im.paste(md, ((W - md.width) // 2, t + 98), md)
    y = t + 98 + md.height + 8
    sym, lab, rule = TYPES[typ]
    sym_f = FT('AlegreyaSans-Bold.ttf', 30) if typ != 'P' else ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
    if typ == 'R': sym_f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
    if typ == 'I': sym_f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
    badge = f'{sym}  {lab}'
    bw = d.textlength(lab, font=FT('AlegreyaSans-Bold.ttf', 30)) + 70
    d.rounded_rectangle(((W - bw) // 2, y, (W + bw) // 2, y + 44), 22, fill=(250, 240, 214), outline=color, width=3)
    if typ == 'R':  # sablier dessiné (pas de glyphe dans les polices)
        hx, hy = (W - bw) // 2 + 30, y + 22
        d.polygon([(hx - 9, hy - 13), (hx + 9, hy - 13), (hx, hy), (hx + 9, hy + 13), (hx - 9, hy + 13), (hx, hy)], fill=color)
        d.line((hx - 11, hy - 14, hx + 11, hy - 14), fill=color, width=3); d.line((hx - 11, hy + 14, hx + 11, hy + 14), fill=color, width=3)
    else: d.text(((W - bw) // 2 + 22, y + 22), sym, font=sym_f, fill=color, anchor='lm')
    d.text(((W - bw) // 2 + 54, y + 23), lab, font=FT('AlegreyaSans-Bold.ttf', 30), fill=INK, anchor='lm')
    y += 60
    if tok:
        ti = icon(TOK[tok], 96)
        if tok == 'PV':
            d.text((W // 2 - 30, y + 48), '2', font=ImageFont.truetype('/home/claude/ana/fonts/BerlinSansFBDemi.ttf', 80) if os.path.exists('/home/claude/ana/fonts/BerlinSansFBDemi.ttf') else FT('AlegreyaSans-Bold.ttf', 80), fill=INK, anchor='rm')
            im.paste(ti, (W // 2 - 20, y), ti)
        else: im.paste(ti, ((W - ti.width) // 2, y), ti)
        y += 112
    F = FT('AlegreyaSans.ttf', 31)
    lines = wrap(d, text, F, W - 2 * t - 50)
    for l in lines: d.text((W // 2, y), l, font=F, fill=INK, anchor='ma'); y += 37
    # rappel du type, en petit, en bas
    Fs = FT('AlegreyaSans.ttf', 21)
    rl = wrap(d, rule, Fs, W - 2 * t - 60); yb = H - t - 22 - 25 * len(rl)
    d.line((t + 60, yb - 10, W - t - 60, yb - 10), fill=(184, 134, 47), width=2)
    for l in rl: d.text((W // 2, yb), l, font=Fs, fill=(95, 70, 45), anchor='ma'); yb += 25
    d.text((W - t - 16, H - t - 12), str(n), font=FT('AlegreyaSans.ttf', 20), fill=(95, 70, 45), anchor='rs')
    BB.border(im, t)
    return im

def back():
    im = BB.parchment(W, H); t = 30; d = ImageDraw.Draw(im)
    g = Image.new('L', (W, H), 0); ImageDraw.Draw(g).ellipse((W * .14, H * .26, W * .86, H * .74), fill=160)
    im.paste((255, 230, 150), (0, 0), g.filter(ImageFilter.GaussianBlur(40)))
    a = icon('iAK.png', 330); im.paste(a, ((W - a.width) // 2, (H - a.height) // 2 - 10), a)
    BB.gold_text(im, (W // 2, t + 70), 'DUAT', FT('MarcellusSC.ttf', 64), stroke=3)
    d.text((W // 2, H - t - 60), 'Cartes Dieu', font=FT('MarcellusSC.ttf', 34), fill=INK, anchor='mm')
    BB.border(im, t)
    return im

def crop_marks(c, x, y, w, h, L=3 * mm):
    c.setLineWidth(.3); c.setStrokeColorRGB(.3, .3, .3)
    for (px, py, dx, dy) in [(x, y, -1, -1), (x + w, y, 1, -1), (x, y + h, -1, 1), (x + w, y + h, 1, 1)]:
        c.line(px, py + dy * 1 * mm, px, py + dy * (1 * mm + L)); c.line(px + dx * 1 * mm, py, px + dx * (1 * mm + L), py)

if __name__ == '__main__':
    files = []
    for n, (god, typ, text, tok) in enumerate(CARDS, 1):
        f = os.path.join(OUT, 'dieu%02d.jpg' % n); front(god, typ, text, tok, n).save(f, quality=92, dpi=(DPI, DPI)); files.append(f)
    bf = os.path.join(OUT, 'dos.jpg'); back().save(bf, quality=92, dpi=(DPI, DPI))
    pdf = P('print', 'duat-cartes-dieu.pdf'); c = canvas.Canvas(pdf, pagesize=A4); PW, PH = A4
    cw, ch = 41 * mm, 63 * mm; cols, rows = 4, 4; ox = (PW - cols * cw) / 2; oy = (PH - rows * ch) / 2 - 4 * mm
    def head(txt):
        c.setFont('Helvetica-Bold', 9); c.drawString(15 * mm, PH - 12 * mm, 'DUAT · Cartes Dieu (41 × 63 mm)'); c.setFont('Helvetica', 8); c.drawRightString(PW - 15 * mm, PH - 12 * mm, txt)
    for p0 in range(0, len(files), 16):
        page = files[p0:p0 + 16]
        for face in ('recto', 'verso'):
            head('%s – cartes %d à %d%s' % (face, p0 + 1, p0 + len(page), '' if face == 'recto' else ' : dos, recto-verso bord long'))
            for i, f in enumerate(page):
                col, row = i % cols, i // cols
                if face == 'verso': col = cols - 1 - col
                x = ox + col * cw; y = oy + (rows - 1 - row) * ch
                c.drawImage(ImageReader(f if face == 'recto' else bf), x, y, cw, ch); crop_marks(c, x, y, cw, ch)
            c.showPage()
    c.save(); print(pdf, os.path.getsize(pdf) // 1024, 'Ko')
