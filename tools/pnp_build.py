# Print & Play de Duat (sans dos de cartes) -> print/duat-print-and-play.pdf
# python3 tools/pnp_build.py   (depuis la racine du dépôt)
import io, json, subprocess, os
from PIL import Image
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
D = json.loads(subprocess.check_output(['node', '-e', "const D=require('%s');console.log(JSON.stringify({c:D.CARDS.length,d:D.DEVOTION.length,p:D.CHARS.map(c=>c.img)}))" % P('engine.js')]))
INK = (0.24, 0.16, 0.08)
LIGHT = os.environ.get('PNP_LIGHT') == '1'  # version allégée (< 7 Mo) pour le Drive
OUT = P('print', 'duat-print-and-play-leger.pdf' if LIGHT else 'duat-print-and-play.pdf')
os.makedirs(P('print'), exist_ok=True)

def img(path, upscale=1):
    im = Image.open(path)
    if im.mode == 'RGBA':
        bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    else:
        im = im.convert('RGB')
    if LIGHT:
        upscale = 1; im.thumbnail((1100, 1100), Image.LANCZOS)
    if upscale > 1: im = im.resize((im.width * upscale, im.height * upscale), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=62 if LIGHT else 92); b.seek(0); return ImageReader(b)

def crop_marks(c, x, y, w, h, l=4 * mm):
    c.setStrokeColorRGB(0.55, 0.5, 0.45); c.setLineWidth(0.25)
    for X in (x, x + w):
        c.line(X, y - l - 1 * mm, X, y - 1 * mm); c.line(X, y + h + 1 * mm, X, y + h + l + 1 * mm)
    for Y in (y, y + h):
        c.line(x - l - 1 * mm, Y, x - 1 * mm, Y); c.line(x + w + 1 * mm, Y, x + w + l + 1 * mm, Y)

def header(c, title, W, H):
    c.setFillColorRGB(*INK); c.setFont('Helvetica-Bold', 11); c.drawString(12 * mm, H - 10 * mm, 'DUAT · Print & Play')
    c.setFont('Helvetica', 9); c.drawRightString(W - 12 * mm, H - 10 * mm, title)

def card_pages(c, files, title, size=63 * mm, cols=3, rows=4, upscale=2):
    W, H = A4; gap = 0
    ox = (W - cols * size) / 2; oy = (H - rows * size) / 2 - 4 * mm
    for p in range(0, len(files), cols * rows):
        header(c, title, W, H)
        for i, f in enumerate(files[p:p + cols * rows]):
            cx = ox + (i % cols) * (size + gap); cy = oy + (rows - 1 - i // cols) * (size + gap)
            c.drawImage(img(f, upscale), cx, cy, size, size)
            crop_marks(c, cx, cy, size, size)
        c.showPage()

c = canvas.Canvas(OUT, pagesize=A4)
c.setTitle('Duat – Print & Play'); c.setAuthor('Johannes Goupy & Matthieu Verdier')
W, H = A4
# Couverture
c.setFillColorRGB(*INK)
c.setFont('Helvetica-Bold', 30); c.drawCentredString(W / 2, H - 50 * mm, 'DUAT')
c.setFont('Helvetica', 13); c.drawCentredString(W / 2, H - 60 * mm, 'Print & Play – prototype (sans dos de cartes)')
c.setFont('Helvetica', 9.5); c.drawCentredString(W / 2, H - 67 * mm, 'Un jeu de Johannes Goupy & Matthieu Verdier – Cranio Creations')
lines = [
    'Impression : A4, échelle 100 % (« taille réelle », sans « ajuster à la page »), recto seul.',
    'Découpez le long des traits de coupe. Les cartes Vie et Dévotion font 63 × 63 mm.',
    '',
    'Contenu :',
    '  • 2 plateaux Duat (4-5 et 2-3 joueurs) de 60 × 12 cm, chacun en 3 parties de 20 cm',
    '  • 9 tuiles Gardien de 4 × 10 cm avec leur dos (7 par page, à plier et coller)',
    '  • %d cartes Personnage de 8 × 8 cm avec leur dos (6 par page, A4 paysage)' % len(D['p']),
    '  • %d cartes Vie' % D['c'],
    '  • %d cartes Dévotion' % D['d'],
    '  • Marqueurs : 1 marqueur Âme + 4 marqueurs Gardien par couleur (5 couleurs), 25 jetons Scarabée',
    '  • Feuilles de score (6 par page)',
    '  • Couvercle (20 × 13 cm) et fond (19,4 × 12,4 cm) d’une boîte télescopique',
    '  • Règles du jeu',
    '',
    'Les visuels des cartes sont provisoires : leurs valeurs suivent l’équilibrage de l’app (10/12/2026).',
]
y = H - 90 * mm
for l in lines:
    c.setFont('Helvetica-Bold' if l.endswith(':') else 'Helvetica', 10.5); c.drawString(30 * mm, y, l); y -= 6.5 * mm
c.showPage()

# Boîte télescopique : couvercle 20 x 13 cm et fond 19,4 x 12,4 cm (tools/box_build.py)
subprocess.check_call(['python3', P('tools', 'box_build.py')], stdout=subprocess.DEVNULL)
header(c, 'Boîte : couvercle (20 × 13 cm) et fond (19,4 × 12,4 cm)', W, H)
y = H - 18 * mm - 130 * mm
for f, w_, h_, lab in [('box_cover.jpg', 200, 130, 'Couvercle'), ('box_back.jpg', 194, 124, 'Fond (3 mm de moins de chaque côté)')]:
    x = (W - w_ * mm) / 2
    c.drawImage(img(P('print', f)), x, y, w_ * mm, h_ * mm); crop_marks(c, x, y, w_ * mm, h_ * mm, 3 * mm)
    c.setFont('Helvetica', 7.5); c.setFillColorRGB(*INK); c.drawString(x, y - 4.5 * mm, lab)
    y -= 124 * mm + 9 * mm
c.showPage()

# Plateaux : 60 cm × 12 cm, coupés en 3 parties de 20 cm ; 2 parties par page A4
BW_MM, PART_MM = 600, 200
parts = []
for name, f in (('Plateau 4-5 joueurs', 'board45.jpg'), ('Plateau 2-3 joueurs', 'board23.jpg')):
    src = Image.open(P('tts', f)).convert('RGB'); bw, bh = src.size
    for k in range(3):
        part = src.crop((round(bw * k / 3), 0, round(bw * (k + 1) / 3), bh))
        parts.append(('%s – partie %d / 3' % (name, k + 1), part))
ph = PART_MM * mm * parts[0][1].height / parts[0][1].width  # 12 cm
for p0 in range(0, len(parts), 2):
    header(c, 'Plateaux (60 × 12 cm, 3 parties de 20 cm à assembler bord à bord)', W, H)
    for r, (label, part) in enumerate(parts[p0:p0 + 2]):
        if LIGHT: part = part.resize((1500, round(1500 * part.height / part.width)), Image.LANCZOS)
        b = io.BytesIO(); part.save(b, 'JPEG', quality=70 if LIGHT else 92); b.seek(0)
        x = (W - PART_MM * mm) / 2; yy = H - 30 * mm - (r + 1) * ph - r * 16 * mm
        c.drawImage(ImageReader(b), x, yy, PART_MM * mm, ph); crop_marks(c, x, yy, PART_MM * mm, ph, 3 * mm)
        c.setFont('Helvetica', 8.5); c.setFillColorRGB(*INK); c.drawString(x, yy + ph + 3 * mm, label)
    c.showPage()

# Gardiens : tuiles de 4 × 10 cm, 7 par page A4 paysage ; chaque recto a son dos juste en dessous,
# tourné de 180°, pour plier le long du trait pointillé et coller.
gw, gh = 40 * mm, 100 * mm
LW, LH = landscape(A4)
for p0 in (0, 7):
    ids = list(range(1, 10))[p0:p0 + 7]
    c.setPageSize((LW, LH))
    ox = (LW - len(ids) * gw) / 2 if p0 == 0 else (LW - 7 * gw) / 2; oy = (LH - 2 * gh) / 2
    for k, gid in enumerate(ids):
        x = ox + k * gw
        c.drawImage(img(P('tts', 'guardian%d.jpg' % gid)), x, oy + gh, gw, gh)
        back = Image.open(P('tts', 'guardian_back%d.jpg' % ((gid - 1) // 3 + 1))).convert('RGB').rotate(180)
        b = io.BytesIO(); back.save(b, 'JPEG', quality=72 if LIGHT else 92); b.seek(0)
        c.drawImage(ImageReader(b), x, oy, gw, gh)
    tw = len(ids) * gw
    c.setStrokeColorRGB(0.45, 0.4, 0.35); c.setLineWidth(0.3)
    c.rect(ox, oy, tw, 2 * gh)
    for k in range(1, len(ids)): c.line(ox + k * gw, oy, ox + k * gw, oy + 2 * gh)
    c.setDash(3, 2); c.line(ox, oy + gh, ox + tw, oy + gh); c.setDash()
    c.setFont('Helvetica', 7.5); c.setFillColorRGB(*INK)
    c.drawString(ox, oy + 2 * gh + 1.5 * mm, 'DUAT · Gardiens (4 × 10 cm) – découpez, pliez sur le pointillé et collez recto contre dos')
    c.showPage()
c.setPageSize(A4)

# Personnages : 8 × 8 cm, 6 par page A4 paysage (3 × 2), puis la page de leurs dos placée en miroir (recto-verso, bord long)
CS = 80 * mm; c.setPageSize((LW, LH))
cox = (LW - 3 * CS) / 2; coy = (LH - 2 * CS) / 2 - 3 * mm
chars = [P('assets', '%s.jpg' % p) for p in D['p']]
for p0 in range(0, len(chars), 6):
    page = chars[p0:p0 + 6]
    for face in ('recto', 'verso'):
        header(c, 'Personnages (8 × 8 cm) – %s' % ('recto' if face == 'recto' else 'verso : dos, imprimer en recto-verso bord long ou coller au dos'), LW, LH)
        for i, f in enumerate(page):
            col, row = i % 3, i // 3
            if face == 'verso': col = 2 - col
            cx = cox + col * CS; cy = coy + (1 - row) * CS
            c.drawImage(img(f if face == 'recto' else P('tts', 'characters_back.jpg')), cx, cy, CS, CS); crop_marks(c, cx, cy, CS, CS)
        c.showPage()
c.setPageSize(A4)

# Cartes : Vie et Dévotion à la suite (12 par page, sans page à moitié vide)
cards = [(P('assets', 'cards', 'c%d.jpg' % i), 'Vie') for i in range(1, D['c'] + 1)] + \
        [(P('assets', 'cards', 'd%d.jpg' % (101 + i)), 'Dévotion') for i in range(D['d'])]
size, cols, rows = 63 * mm, 3, 4
ox = (W - cols * size) / 2; oy = (H - rows * size) / 2 - 4 * mm
for p0 in range(0, len(cards), cols * rows):
    page = cards[p0:p0 + cols * rows]
    kinds = []
    for _, k in page:
        if k not in kinds: kinds.append(k)
    header(c, 'Cartes ' + ' + '.join(kinds), W, H)
    for i, (f, _) in enumerate(page):
        cx = ox + (i % cols) * size; cy = oy + (rows - 1 - i // cols) * size
        c.drawImage(img(f), cx, cy, size, size); crop_marks(c, cx, cy, size, size)
    c.showPage()

# Marqueurs et jetons
header(c, 'Marqueurs et jetons Scarabée', W, H)
cols = ['blue', 'gold', 'purple', 'red', 'teal']
d1, d2, d3 = 20 * mm, 18 * mm, 18 * mm
y = H - 30 * mm
c.setFont('Helvetica', 9); c.drawString(15 * mm, y + 3 * mm, 'Marqueurs Âme (1 par couleur) et marqueurs Gardien (4 par couleur)')
for r, col in enumerate(cols):
    yy = y - (r + 1) * (d1 + 5 * mm)
    for k in range(5):
        x = 20 * mm + k * (d1 + 8 * mm)
        c.drawImage(img(P('assets', 'ba_%s.png' % col)), x, yy, d1, d1, mask=None)
        c.setStrokeColorRGB(0.55, 0.5, 0.45); c.setLineWidth(0.25); c.circle(x + d1 / 2, yy + d1 / 2, d1 / 2 + 0.6 * mm)
y2 = y - 5 * (d1 + 5 * mm) - 14 * mm
c.drawString(15 * mm, y2 + 3 * mm, '25 jetons Scarabée')
for k in range(25):
    x = 20 * mm + (k % 8) * (d3 + 4.5 * mm); yy = y2 - (k // 8 + 1) * (d3 + 4 * mm)
    c.drawImage(img(P('tts', 'scarab_disc.jpg')), x, yy, d3, d3)
c.showPage()
c.save()

# Feuilles de score et règles en fin de document
w = PdfWriter()
for f in (OUT, P('print', 'feuilles-de-score.pdf')) + (() if LIGHT else (P('rules', 'regles-duat-fr.pdf'),)):
    if os.path.exists(f):
        for pg in PdfReader(f).pages: w.add_page(pg)
with open(OUT, 'wb') as fh: w.write(fh)
print(OUT, len(PdfReader(OUT).pages), 'pages', round(os.path.getsize(OUT) / 1e6, 1), 'Mo')
