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
OUT = P('print', 'duat-print-and-play.pdf')
os.makedirs(P('print'), exist_ok=True)

def img(path, upscale=1):
    im = Image.open(path)
    if im.mode == 'RGBA':
        bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    else:
        im = im.convert('RGB')
    if upscale > 1: im = im.resize((im.width * upscale, im.height * upscale), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=92); b.seek(0); return ImageReader(b)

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
    'Impression : A4, échelle 100 % (« taille réelle »), recto seul.',
    'Découpez le long des traits de coupe. Les cartes font 63 × 63 mm.',
    '',
    'Contenu :',
    '  • 2 plateaux Duat (4-5 joueurs et 2-3 joueurs), chacun en 2 moitiés à assembler',
    '  • 9 tuiles Gardien (recto) et leurs 9 dos, à coller au verso',
    '  • %d cartes Personnage de départ' % len(D['p']),
    '  • %d cartes Vie' % D['c'],
    '  • %d cartes Dévotion' % D['d'],
    '  • Marqueurs : 1 marqueur Âme + 4 marqueurs Gardien par couleur (5 couleurs), 25 jetons Scarabée',
    '  • Feuilles de score (6 par page)',
    '  • Règles du jeu',
    '',
    'Les visuels des cartes sont provisoires : leurs valeurs suivent l’équilibrage de l’app (10/12/2026).',
]
y = H - 90 * mm
for l in lines:
    c.setFont('Helvetica-Bold' if l.endswith(':') else 'Helvetica', 10.5); c.drawString(30 * mm, y, l); y -= 6.5 * mm
c.showPage()

# Plateaux : chaque plateau coupé en deux moitiés (A4 paysage), recouvrement de 8 mm
for name, f in (('Plateau 4-5 joueurs', 'board45.jpg'), ('Plateau 2-3 joueurs', 'board23.jpg')):
    src = Image.open(P('tts', f)).convert('RGB'); bw, bh = src.size
    LW, LH = landscape(A4)
    full_w = 2 * (LW - 24 * mm) - 8 * mm  # longueur totale imprimée
    full_h = full_w * bh / bw
    for half in (0, 1):
        c.setPageSize((LW, LH)); header(c, '%s – moitié %s / 2' % (name, 'gauche' if half == 0 else 'droite'), LW, LH)
        x0 = 0 if half == 0 else int(bw / 2 - bw * 8 * mm / full_w / 2)
        x1 = int(bw / 2 + bw * 8 * mm / full_w / 2) if half == 0 else bw
        part = src.crop((x0, 0, x1, bh)); pw = (x1 - x0) / bw * full_w
        b = io.BytesIO(); part.save(b, 'JPEG', quality=92); b.seek(0)
        px = (LW - pw) / 2; py = (LH - full_h) / 2
        c.drawImage(ImageReader(b), px, py, pw, full_h); crop_marks(c, px, py, pw, full_h)
        c.setFont('Helvetica-Oblique', 8); c.drawCentredString(LW / 2, py - 9 * mm, 'Superposez les 8 mm de la bande centrale pour assembler les deux moitiés.')
        c.showPage()
c.setPageSize(A4)

# Gardiens : 9 recto, puis 9 dos aux mêmes places (33 × 82,5 mm)
gw, gh = 33 * mm, 82.5 * mm
for title, files in (('Tuiles Gardien (recto)', [P('tts', 'guardian%d.jpg' % i) for i in range(1, 10)]),
                     ('Dos des tuiles Gardien (à coller au verso, même position)', [P('tts', 'guardian_back%d.jpg' % ((i - 1) // 3 + 1)) for i in range(1, 10)])):
    header(c, title, W, H)
    ox = (W - 5 * gw) / 2; oy = H - 25 * mm - gh
    for i, f in enumerate(files):
        x = ox + (i % 5) * gw; yy = oy - (i // 5) * (gh + 8 * mm)
        c.drawImage(img(f), x, yy, gw, gh); crop_marks(c, x, yy, gw, gh, 3 * mm)
    c.showPage()

# Cartes
card_pages(c, [P('assets', '%s.jpg' % p) for p in D['p']], 'Personnages de départ', upscale=1)
card_pages(c, [P('assets', 'cards', 'c%d.jpg' % i) for i in range(1, D['c'] + 1)], 'Cartes Vie', upscale=1)
card_pages(c, [P('assets', 'cards', 'd%d.jpg' % (101 + i)) for i in range(D['d'])], 'Cartes Dévotion', upscale=1)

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
for f in (OUT, P('print', 'feuilles-de-score.pdf'), P('rules', 'regles-duat-fr.pdf')):
    if os.path.exists(f):
        for pg in PdfReader(f).pages: w.add_page(pg)
with open(OUT, 'wb') as fh: w.write(fh)
print(OUT, len(PdfReader(OUT).pages), 'pages', round(os.path.getsize(OUT) / 1e6, 1), 'Mo')
