# Rapport complet des simulations (report-v8.js) en PDF vectoriel : python3 tools/report_pdf.py -> print/duat-rapport-<version>.pdf
import os, json, io, subprocess
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, PageBreak, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(R, *a)
pdfmetrics.registerFont(TTFont('DV', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')); pdfmetrics.registerFontFamily('DV', normal='DV', bold='DVB', italic='DV', boldItalic='DVB')
s = open(P('report-v8.js'), encoding='utf8').read(); REP = json.loads(s[s.index('=') + 1:s.rindex(';')])
E = json.loads(subprocess.check_output(['node', '-e', "const D=require('%s');console.log(JSON.stringify({c:D.CARDS,d:D.DEVOTION,ch:D.CHARS,b:D.BAL_RATE}))" % P('engine.js')]))
r2, r4 = REP['r']; V = REP['version']
OUT = P('print', 'duat-rapport-%s.pdf' % V.lower())
INK = colors.HexColor('#2c1b10'); GOLD = colors.HexColor('#b8862f'); PALE = colors.HexColor('#f6efe0'); GREEN = colors.HexColor('#0a6b1c'); RED = colors.HexColor('#b00000')
st = lambda n, **k: ParagraphStyle(n, fontName=k.pop('f', 'DV'), fontSize=k.pop('s', 9), leading=k.pop('l', 12), textColor=k.pop('c', INK), **k)
H1, H2, H3, TX, SM = st('h1', f='DVB', s=20, l=24, spaceAfter=6), st('h2', f='DVB', s=13, l=16, spaceBefore=10, spaceAfter=5, c=colors.HexColor('#7a4d0c')), st('h3', f='DVB', s=10.5, l=13, spaceBefore=6, spaceAfter=3), st('tx'), st('sm', s=7.5, l=9.5)
N = {'R1': 'Agriculture', 'R2': 'Artisanat', 'R3': 'Connaissance', 'CN': 'cœur noir', 'CB': 'cœur blanc', 'SC': 'Scarabée', 'AK': 'Ankh', 'R': 'ressource'}
side = lambda l: ' + '.join(N[k] for k in l) or '—'
def cen(C):
    if not C: return '—'
    if C['t'] == 'bal': return '⚖' * int(C.get('n') or 1)
    b = ' + ' + '⚖' * int(C['bal']) if C.get('bal') else ''
    if C['t'] == 'pv': return f"{C['v']} PV{b}"
    return f"{C['v']} PV / {(str(C['n']) + ' ') if C['n'] > 1 else ''}{N[C['icon']]}{b}"
pc = lambda v: f"{v * 100:.1f} %".replace('.', ',')
f1 = lambda v: f"{v:.1f}".replace('.', ',')
def thumb(path, w=11 * mm):
    im = Image.open(P(path)).convert('RGB'); im.thumbnail((140, 140)); b = io.BytesIO(); im.save(b, 'JPEG', quality=80); b.seek(0)
    return RLImage(b, w, w * im.height / im.width)
def wc(v, base):
    col = GREEN if v - base >= 0.03 else RED if v - base <= -0.03 else INK
    return Paragraph(f'<font color="{col.hexval()}"><b>{pc(v)}</b></font>'.replace('0x', '#'), st('c', s=8.5, alignment=1))
def table(data, widths, head=1, zebra=True, fs=8):
    t = Table(data, colWidths=widths, repeatRows=head)
    sty = [('FONT', (0, 0), (-1, -1), 'DV', fs), ('FONT', (0, 0), (-1, head - 1), 'DVB', fs), ('TEXTCOLOR', (0, 0), (-1, -1), INK),
           ('LINEBELOW', (0, head - 1), (-1, head - 1), 1, INK), ('LINEBELOW', (0, head), (-1, -1), .3, colors.HexColor('#cbbd9e')),
           ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('ALIGN', (1, 0), (-1, -1), 'CENTER'), ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5)]
    if zebra: sty += [('BACKGROUND', (0, i), (-1, i), PALE) for i in range(head, len(data), 2)]
    t.setStyle(TableStyle(sty)); return t

def footer(c, d):
    c.saveState(); c.setFont('DV', 7.5); c.setFillColor(colors.HexColor('#6a5236'))
    c.drawString(15 * mm, 10 * mm, f'Duat · rapport de simulation {V} · {REP["date"]}'); c.drawRightString(195 * mm, 10 * mm, str(d.page)); c.restoreState()

S = []
S += [Paragraph(f'Duat — rapport de simulation {V}', H1),
      Paragraph(f'{REP["date"]} · {r2["games"]:,} parties à 2 joueurs et {r4["games"]:,} parties à 4 joueurs'.replace(',', ' '), TX), Spacer(1, 4),
      Paragraph("<b>Méthode.</b> Chaque partie est jouée par 2 ou 4 IA identiques : elles jouent au mieux selon les règles apprises de l’app (IA « Facile » entraînée) et cherchent à bloquer leurs adversaires — elles prennent plus volontiers la carte qui servirait le plus à un adversaire, surtout au meneur. Ordre de départ, Personnages, Gardiens et cartes sont tirés au hasard. Une victoire partagée compte en fraction.", TX),
      Paragraph(f"<b>Règles simulées ({V}).</b> 53 cartes Vie, {len(E['d'])} cartes Dévotion (scoring en bas, posées comme une carte Vie), {len(E['ch'])} Personnages, 9 Gardiens (7 en jeu). Balance : chaque ⚖ visible rapporte {E['b']['0']} PV (écart 0), {E['b']['1']} PV (écart 1), {E['b']['2']} PV (écart 2) ; écart de 3 ou plus = dévoré. Scarabées de départ selon la place : 1, 2, 2, 3, 3 (+ Scarabées du Personnage).", TX),
      Paragraph("<b>Lecture.</b> Référence d’un jeu équilibré : 50 % de victoires à 2 joueurs, 25 % à 4. En <font color='#0a6b1c'><b>vert</b></font> : au moins 3 points au-dessus ; en <font color='#b00000'><b>rouge</b></font> : 3 points en dessous. Une carte peut gagner souvent parce qu’elle arrive chez un joueur déjà en tête : à lire comme une tendance.", TX)]

S += [Paragraph('1. Vue d’ensemble', H2)]
rows = [['', '2 joueurs', '4 joueurs'], ['PV moyens par joueur', f1(r2['score']), f1(r4['score'])], ['PV moyens du gagnant', f1(r2['winScore']), f1(r4['winScore'])],
        ['PV des cartes (Vie + Dévotion)', f1(r2['parts']['cards']), f1(r4['parts']['cards'])], ['PV du Personnage', f1(r2['parts']['chr']), f1(r4['parts']['chr'])],
        ['PV de Balance', f1(r2['parts']['bal']), f1(r4['parts']['bal'])], ['PV des Gardiens', f1(r2['parts']['guard']), f1(r4['parts']['guard'])],
        ['PV des Scarabées restants', f1(r2['parts']['scar']), f1(r4['parts']['scar'])], ['Cartes Dévotion posées par joueur', f1(r2['dev']), f1(r4['dev'])]]
S += [table(rows, [80 * mm, 35 * mm, 35 * mm])]

S += [Paragraph('2. Ordre de départ', H2), Paragraph('Taux de victoire selon la place au 1er tour.', TX)]
rows = [['Place au 1er tour', '2 joueurs', '4 joueurs']] + [[f'{k + 1}{"er" if k == 0 else "e"}', wc(r2['seat'][k], .5) if k < 2 else '—', wc(r4['seat'][k], .25)] for k in range(4)]
S += [table(rows, [60 * mm, 35 * mm, 35 * mm])]

S += [Paragraph('3. Scarabées (moyenne par joueur)', H2)]
sc = lambda k: [f1(r2['sc'][k]), f1(r4['sc'][k])]
rows = [['', '2 joueurs', '4 joueurs'], ['Au départ (place + Personnage)'] + sc('start'), ['Gagnés (symboles des cartes + rivière)'] + sc('gain'),
        ['Utilisés (total)'] + sc('spent'), ['   pour prendre les cartes'] + sc('card'), ['   pour changer de direction'] + sc('dir'), ['   pour les Gardiens'] + sc('guard'),
        ['   dont payés avec un marqueur Gardien'] + sc('mk'), ['Restants en fin de partie (1 PV chacun)'] + sc('left')]
S += [table(rows, [80 * mm, 35 * mm, 35 * mm])]

S += [Paragraph('4. Balance et équilibre du cœur', H2)]
rows = [['Écart de cœurs en fin de partie', '2 j. · joueurs', '2 j. · gagnants', '4 j. · joueurs', '4 j. · gagnants']] + \
       [[l, pc(r2['bal']['diff'][k]), pc(r2['bal']['diffW'][k]), pc(r4['bal']['diff'][k]), pc(r4['bal']['diffW'][k])] for k, l in enumerate(['0', '1', '2', '3 ou plus (dévoré)'])]
S += [table(rows, [56 * mm, 30 * mm, 30 * mm, 30 * mm, 30 * mm]), Spacer(1, 5)]
rows = [['Balances ⚖ visibles en fin de partie', '2 j. · joueurs', '2 j. · gagnants', '4 j. · joueurs', '4 j. · gagnants']] + \
       [[('5 ou plus' if k == 5 else str(k)), pc(r2['bal']['nb'][k]), pc(r2['bal']['nbW'][k]), pc(r4['bal']['nb'][k]), pc(r4['bal']['nbW'][k])] for k in range(6)]
S += [table(rows, [56 * mm, 30 * mm, 30 * mm, 30 * mm, 30 * mm]),
      Paragraph(f"PV de Balance par joueur : {f1(r2['bal']['pv'])} à 2 joueurs (gagnants {f1(r2['bal']['pvW'])}), {f1(r4['bal']['pv'])} à 4 joueurs (gagnants {f1(r4['bal']['pvW'])}). Icônes ⚖ visibles par joueur : {f1(r2['bal']['nbal'])} et {f1(r4['bal']['nbal'])}.", SM)]

S += [Paragraph('5. Gardiens', H2)]
g = lambda k: [f1(r2['gd'][k]), f1(r4['gd'][k])]
rows = [['', '2 joueurs', '4 joueurs'], ['Gardiens revendiqués par joueur'] + g('tot'), ['   en 1re place'] + g('first'), ['   en 2e place (ou plus tard)'] + g('second'),
        ['Gardiens revendiqués par le gagnant'] + g('totW'), ['PV des Gardiens par joueur'] + g('pv')]
S += [table(rows, [80 * mm, 35 * mm, 35 * mm])]

if REP.get('focus'):
    F = REP['focus']; S += [PageBreak(), Paragraph('Focus : cartes Vie 1, 2 et 3', H2),
        Paragraph("Ce sont les seules cartes Vie qui gagnent nettement trop (à 2 joueurs : 62 à 68 % au lieu de 50 % ; à 4 joueurs : 38 à 43 % au lieu de 25 %). Elles sont prises au même rythme que les autres (même manche moyenne, même présence) : c’est leur effet une fois posées qui pèse.", TX),
        Paragraph("<b>Ce qui les distingue.</b> Elles portent 6 icônes et aucun scoring, et l’IA les pose <b>en haut</b> 70 à 90 % du temps, ce qui garde leurs 6 icônes visibles (ressources, cœurs pour la Balance, exigences des Gardiens). Surtout, chacune porte un <b>Ankh</b>, donc une carte Dévotion de plus. Les cartes 4 et 5 ont aussi 6 icônes mais pas d’Ankh, et elles sont plutôt faibles (20 à 22 % à 4 joueurs).", TX),
        Paragraph("<b>Test complémentaire</b> (%d parties à 4 joueurs par variante, mêmes IA) : taux de victoire du joueur qui a posé la carte." % F['n'], TX)]
    rows = [['Carte', 'Actuelle (V8-3EQ)', 'Sans l’Ankh', 'Avec une ressource de moins']] + [[str(i), wc(F['cur'][str(i)] if str(i) in F['cur'] else F['cur'][i], .25), wc(F['A'][str(i)] if str(i) in F['A'] else F['A'][i], .25), wc(F['B'][str(i)] if str(i) in F['B'] else F['B'][i], .25)] for i in (1, 2, 3)]
    S += [table(rows, [25 * mm, 45 * mm, 45 * mm, 50 * mm]),
        Paragraph("Variante « sans l’Ankh » : 1 = cœur noir ×2 + Artisanat + Agriculture | Connaissance ; 2 = Artisanat ×2 | cœur blanc ×2 + Connaissance ; 3 = cœur noir + Connaissance | cœur blanc + Agriculture ×2. Variante « une ressource de moins » : on retire l’Agriculture de la 1, un Artisanat de la 2 et une Agriculture de la 3 (l’Ankh reste).", SM),
        Paragraph("<b>Lecture.</b> Retirer l’Ankh ramène les trois cartes près de l’équilibre (26 à 29 % pour 25 % attendus) ; retirer une ressource ne suffit pas (33 à 36 %). L’Ankh, et la carte Dévotion qu’il apporte, est donc la principale source de leur force.", TX)]

S += [PageBreak(), Paragraph('6. Personnages', H2), Paragraph('Taux de victoire du joueur qui a le Personnage, PV rapportés par son scoring, score moyen. Trié par taux de victoire moyen (2 et 4 joueurs).', TX)]
C2 = {c['id']: c for c in r2['chr']}; C4 = {c['id']: c for c in r4['chr']}
chs = sorted(E['ch'], key=lambda c: -(C2[c['id']]['wr'] / .5 + C4[c['id']]['wr'] / .25))
rows = [['', 'Personnage', 'Gauche | scoring | droite', 'Vict. 2 j.', 'Vict. 4 j.', 'PV perso', 'Score 4 j.']]
for c in chs:
    a, b = C2[c['id']], C4[c['id']]
    rows.append([thumb('assets/p%02d.jpg' % c['id'], 10 * mm), Paragraph(f"<b>{c['id']}. {c['name']}</b>", st('n', s=8)), Paragraph(f"{side(c['L'])} | {cen(c['C'])} | {side(c['R'])}", st('n2', s=7, l=8.5)), wc(a['wr'], .5), wc(b['wr'], .25), f1((a['pv'] + b['pv']) / 2), f1(b['score'])])
S += [table(rows, [13 * mm, 32 * mm, 62 * mm, 20 * mm, 20 * mm, 16 * mm, 18 * mm])]

S += [PageBreak(), Paragraph('7. Cartes Vie', H2), Paragraph('« Jouée » : part des parties où un joueur a posé la carte. « Victoires » : taux de victoire de ce joueur. « PV » : PV rapportés en moyenne par le scoring de la carte. Côtés : part des poses à gauche / droite / en haut / en bas (4 joueurs). Trié par taux de victoire moyen.', TX)]
L2 = {c['id']: c for c in r2['life']}; L4 = {c['id']: c for c in r4['life']}
cs = sorted(E['c'], key=lambda c: -(L2[c['id']]['wr'] / .5 + L4[c['id']]['wr'] / .25))
rows = [['', 'Carte (gauche | scoring | droite)', 'Jouée', 'Vict. 2 j.', 'Vict. 4 j.', 'PV', '◀ / ▶ / ▲ / ▼']]
for c in cs:
    a, b = L2[c['id']], L4[c['id']]
    rows.append([thumb('assets/cards/c%d.jpg' % c['id'], 10 * mm), Paragraph(f"<b>{c['id']}</b> · {side(c['L'])} | <b>{cen(c['C'])}</b> | {side(c['R'])}", st('n3', s=7, l=8.5)),
                 pc((a['take'] + b['take']) / 2), wc(a['wr'], .5), wc(b['wr'], .25), f1((a['pv'] + b['pv']) / 2), ' / '.join(str(round(100 * b['sides'][k])) for k in 'LRUD')])
S += [table(rows, [13 * mm, 70 * mm, 16 * mm, 19 * mm, 19 * mm, 12 * mm, 31 * mm], fs=7.5)]

if r2.get('dv'):
    S += [PageBreak(), Paragraph('8. Cartes Dévotion', H2), Paragraph('« Posée » : part des joueurs qui ont posé la carte. Côtés : part des poses à gauche / droite / en haut / en bas (4 joueurs). Trié par taux de victoire moyen.', TX)]
    D2 = {c['id']: c for c in r2['dv']}; D4 = {c['id']: c for c in r4['dv']}
    ds = sorted([d for d in E['d'] if d['id'] in D2 and d['id'] in D4], key=lambda d: -(D2[d['id']]['wr'] / .5 + D4[d['id']]['wr'] / .25))
    rows = [['', 'Carte (gauche | scoring | droite)', 'Posée', 'Vict. 2 j.', 'Vict. 4 j.', 'PV', '◀ / ▶ / ▲ / ▼']]
    for d in ds:
        a, b = D2[d['id']], D4[d['id']]
        rows.append([thumb('assets/cards/d%d.jpg' % d['id'], 10 * mm), Paragraph(f"<b>{d['id'] - 100}</b> · {side(d['L'])} | <b>{cen(d['C'])}</b> | {side(d['R'])}", st('n4', s=7, l=8.5)),
                     pc((a['take'] + b['take']) / 2), wc(a['wr'], .5), wc(b['wr'], .25), f1((a['pv'] + b['pv']) / 2), ' / '.join(str(round(100 * b['sides'][k])) for k in 'LRUD')])
    S += [table(rows, [13 * mm, 70 * mm, 16 * mm, 19 * mm, 19 * mm, 12 * mm, 31 * mm], fs=7.5)]

doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=14 * mm, bottomMargin=16 * mm, title=f'Duat – rapport {V}', author='Duat (app)')
doc.build(S, onFirstPage=footer, onLaterPages=footer)
print(OUT, os.path.getsize(OUT) // 1024, 'Ko')
