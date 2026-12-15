# Mini Print & Play des cartes modifiées -> print/duat-pnp-mise-a-jour.pdf
# python3 tools/pnp_maj.py [vie...]   (ex. : python3 tools/pnp_maj.py 22 26) ; contient aussi les 30 cartes Dévotion et Nébet
import sys, os
sys.argv_saved = sys.argv; sys.argv = sys.argv[:1]
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
import importlib.util
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a)
spec = importlib.util.spec_from_file_location('pb', P('tools', 'pnp_build.py'))
src = open(P('tools', 'pnp_build.py')).read().split("c = canvas.Canvas(OUT")[0]   # fonctions seulement
ns = {'__file__': P('tools', 'pnp_build.py')}; exec(src, ns)
img, crop_marks, header, INK = ns['img'], ns['crop_marks'], ns['header'], ns['INK']
vie = [int(x) for x in sys.argv_saved[1:]] or [22, 26]
OUT = P('print', 'duat-pnp-mise-a-jour.pdf')
W, H = A4; c = canvas.Canvas(OUT, pagesize=A4); c.setTitle('Duat – Print & Play : cartes mises à jour')
cards = [(P('assets', 'cards', 'c%d.jpg' % i), 'Vie') for i in vie] + [(P('assets', 'cards', 'd%d.jpg' % i), 'Dévotion') for i in range(101, 131)]
size, cols, rows = 63 * mm, 3, 4
ox = (W - cols * size) / 2; oy = (H - rows * size) / 2 - 4 * mm
for p0 in range(0, len(cards), 12):
    page = cards[p0:p0 + 12]; kinds = []
    for _, k in page:
        if k not in kinds: kinds.append(k)
    header(c, 'Mise à jour V8-5EQ (15/12/2026) – cartes ' + ' + '.join(kinds), W, H)
    for i, (f, _) in enumerate(page):
        cx = ox + (i % cols) * size; cy = oy + (rows - 1 - i // cols) * size
        c.drawImage(img(f, 2), cx, cy, size, size); crop_marks(c, cx, cy, size, size)
    c.showPage()
CS = 80 * mm; header(c, 'Mise à jour V8-5EQ (15/12/2026) – Nébet (8 × 8 cm) et son dos', W, H)
y = (H - CS) / 2
for k, f in enumerate((P('assets', 'p05.jpg'), P('tts', 'characters_back.jpg'))):
    x = W / 2 - CS - 5 * mm + k * (CS + 10 * mm)
    c.drawImage(img(f), x, y, CS, CS); crop_marks(c, x, y, CS, CS)
c.setFillColorRGB(*INK); c.setFont('Helvetica', 9)
c.drawCentredString(W / 2, y - 12 * mm, 'Découpez les deux faces et collez-les dos à dos (ou collez seulement le recto sur votre ancienne carte).')
c.showPage(); c.save(); print(OUT, '%d pages' % (len(range(0, len(cards), 12)) + 1), '%d Ko' % (os.path.getsize(OUT) // 1024))
