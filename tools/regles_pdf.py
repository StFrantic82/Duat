# Génère les règles PDF illustrées (FR/EN/IT) à partir du texte des règles de l'app
from playwright.sync_api import sync_playwright
import os, re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # racine du dépôt ; lancer d'abord « python3 -m http.server 8765 » à la racine
css=open(R+'/style.css',encoding='utf8').read()
band=re.search(r'\.eg-band\{.*?background:(url\(.*?repeat-x top/64px 44px);',css,re.S).group(1)
rule=re.search(r'\.eg-rule\{.*?background:(url\(.*?repeat-x center/48px 14px);',css,re.S).group(1)
TX={'fr':dict(sub='Règles du jeu',mat='Matériel',by='Un jeu de',pub='Édité par',items=[
 ('assets/board45.jpg','board','1 plateau Duat recto verso (face A : 4–5 joueurs, face B : 2–3 joueurs)'),
 ('assets/g1a.jpg|assets/g4a.jpg|assets/gb1.jpg','g','9 tuiles Gardien (deux exigences, PV pour le 1er et le 2e joueur)'),
 ('assets/p01.jpg|assets/p03.jpg','c','12 cartes Personnage de départ'),
 ('assets/cards/c10.jpg','card','53 cartes Vie'),
 ('assets/cards/d101.jpg|assets/devback.jpg','card','28 cartes Dévotion'),
 ('assets/scarab.png','tok','25 jetons Scarabée'),
 ('assets/ba_blue.png|assets/ba_red.png|assets/ba_gold.png|assets/ba_teal.png|assets/ba_purple.png','tok','1 marqueur Âme et 4 marqueurs Gardien par joueur'),
 ('','','1 carnet de scoring')]),
 'en':dict(sub='Rules',mat='Components',by='A game by',pub='Published by',items=[
 ('assets/board45.jpg','board','1 double-sided Duat board (side A: 4–5 players, side B: 2–3 players)'),
 ('assets/g1a.jpg|assets/g4a.jpg|assets/gb1.jpg','g','9 Guardian tiles (two requirements, VP for the 1st and 2nd player)'),
 ('assets/p01.jpg|assets/p03.jpg','c','12 starting Character cards'),
 ('assets/cards/c10.jpg','card','53 Life cards'),
 ('assets/cards/d101.jpg|assets/devback.jpg','card','28 Devotion cards'),
 ('assets/scarab.png','tok','25 Scarab tokens'),
 ('assets/ba_blue.png|assets/ba_red.png|assets/ba_gold.png|assets/ba_teal.png|assets/ba_purple.png','tok','1 Soul marker and 4 Guardian markers per player'),
 ('','','1 score pad')]),
 'it':dict(sub='Regole del gioco',mat='Materiali',by='Un gioco di',pub='Pubblicato da',items=[
 ('assets/board45.jpg','board','1 tabellone Duat double-face (lato A: 4–5 giocatori, lato B: 2–3 giocatori)'),
 ('assets/g1a.jpg|assets/g4a.jpg|assets/gb1.jpg','g','9 tessere Guardiano (due requisiti, PV per il 1° e il 2° giocatore)'),
 ('assets/p01.jpg|assets/p03.jpg','c','12 carte Personaggio di partenza'),
 ('assets/cards/c10.jpg','card','53 carte Vita'),
 ('assets/cards/d101.jpg|assets/devback.jpg','card','28 carte Devozione'),
 ('assets/scarab.png','tok','25 gettoni Scarabeo'),
 ('assets/ba_blue.png|assets/ba_red.png|assets/ba_gold.png|assets/ba_teal.png|assets/ba_purple.png','tok','1 segnalino Anima e 4 segnalini Guardiano per giocatore'),
 ('','','1 blocco segnapunti')])}
OUT={'fr':'regles-duat-fr.pdf','en':'duat-rules-en.pdf','it':'regole-duat-it.pdf'}
STYLE=f'''
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
html,body{{margin:0;background:#f1e3bf}}
body{{font:10.2pt/1.46 "Lora","Gelasio",serif;color:#2c1b10;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:radial-gradient(ellipse at 50% 30%,#f7ecd2 0%,#efdcb2 70%,#e5cd98 100%)}}.page:last-child{{page-break-after:auto}}
.band{{height:15mm;background:{band};background-size:auto 4.8mm,auto 15mm}}
.band.b{{transform:scaleY(-1);position:absolute;bottom:0;left:0;right:0}}
.cover{{display:flex;flex-direction:column;align-items:center;text-align:center;page-break-after:always}}
.cover h1{{font-family:"Cardo",serif;font-weight:700;font-size:92pt;letter-spacing:.14em;margin:16mm 0 0;color:#7a4d0c;text-shadow:0 2px 0 #fff8,0 4px 10px #7a4d0c55;line-height:1}}
.cover .sub{{font-family:"Cardo",serif;font-size:19pt;letter-spacing:.3em;text-transform:uppercase;color:#2c1b10;margin-top:3mm}}
.rule{{width:90mm;height:4.6mm;margin:5mm auto;background:{rule};background-size:auto 4.6mm;border-radius:1mm}}
.cover .tag{{font-style:italic;font-size:12.5pt;max-width:140mm;color:#3b2614}}
.cover .meta{{font-size:10.5pt;color:#6b5236;margin-top:2mm;letter-spacing:.04em}}
.cover .boardimg{{width:160mm;margin-top:6mm;border:2.2mm solid #2c1b10;border-radius:3mm;box-shadow:0 3mm 8mm #0005}}
.cover .gs{{display:flex;gap:4mm;justify-content:center;margin-top:6mm}}
.cover .gs img{{height:44mm;border-radius:1.5mm;border:.8mm solid #b8862f;box-shadow:0 1.5mm 4mm #0004}}
.cover .scn{{display:flex;gap:3mm;justify-content:center;margin-top:5mm}}.cover .scn img{{width:30mm;height:30mm;border-radius:2mm;border:.8mm solid #b8862f;box-shadow:0 1mm 3mm #0004}}.fill{{display:flex;gap:3mm;justify-content:center;margin-top:3mm}}.fill img{{border-radius:2mm;border:.7mm solid #b8862f;box-shadow:0 1mm 3mm #0003}}.cover .cred{{margin-top:5mm;font-size:11pt;display:flex;align-items:center;gap:3mm}}
.cover .cred img{{height:14mm}}
.content{{position:absolute;left:17mm;right:17mm;top:20mm;bottom:24mm;overflow:hidden}}.sec{{margin-bottom:1mm}}.pno{{position:absolute;bottom:17mm;left:0;right:0;text-align:center;font-family:"Cardo",serif;font-size:9pt;letter-spacing:.2em;color:#7a5f3c}}#pool{{position:absolute;left:-9999px;width:176mm}}
.flow{{page-break-before:always}}
h2{{font-family:"Cardo",serif;font-size:21pt;letter-spacing:.12em;text-transform:uppercase;color:#7a4d0c;margin:4mm 0 2mm;text-align:center}}
.mat{{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm 5mm;margin-top:2mm}}
.mi{{display:flex;align-items:center;gap:3.5mm;background:#fbf3df;border:.4mm solid #b8862f;border-radius:3mm;padding:2mm 3.2mm;break-inside:avoid}}
.mi .im{{display:flex;gap:1.2mm;flex:none;align-items:center}}
.mi .im img{{border-radius:1mm}}
.mi .board img{{height:15mm}}.mi .g img{{height:17mm}}.mi .c img{{height:18mm}}.mi .card img{{height:18mm}}.mi .god img{{height:19mm}}.mi .tok img{{height:9mm}}
.mi.wide{{grid-column:1/-1}}
.mi span.t{{font-size:10pt}}
.rules h3{{font-family:"Cardo",serif;font-weight:700;font-size:14.5pt;letter-spacing:.06em;color:#fff3cf;background:linear-gradient(90deg,#2c1b10,#5a3a1c);padding:1.6mm 5mm;border-radius:2mm;margin:5mm 0 2.6mm;break-after:avoid;box-shadow:inset 0 -1.2mm 0 #d99a1e}}
.rules p,.rules ul,.rules ol{{margin:1.6mm 0}}
.rules ul,.rules ol{{padding-left:6mm}}
.rules li{{margin:1.1mm 0;break-inside:avoid}}
.rules li::marker{{color:#a8720c;font-weight:700}}
.rules b{{color:#5a2d0c}}
.rules img{{height:1.35em;width:auto;vertical-align:-.32em}}
.rules>p:first-child{{font-size:12pt;text-align:center;background:#fbf3df;border:.5mm solid #b8862f;border-radius:3mm;padding:3mm 5mm}}
.rules ul.note{{font-size:9pt;color:#5a4128;background:#efe2c2;border-left:1.2mm solid #b8862f;border-radius:1.5mm;padding:2.5mm 4mm 2.5mm 9mm}}
.foot{{position:absolute;left:0;right:0;bottom:16mm;text-align:center;font-size:8.5pt;color:#7a5f3c}}
'''
def mat_html(items):
    out=[]
    for src,kind,txt in items:
        imgs=''.join(f'<img src="{s}">' for s in src.split('|') if s)
        wide=' wide' if kind=='board' else ''
        out.append(f'<div class="mi{wide}"><div class="im {kind}">{imgs}</div><span class="t">{txt}</span></div>')
    return '<div class="mat">'+''.join(out)+'</div>'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)))
    for L in ['fr','en','it']:
        pg.goto('http://localhost:8765/index.html'); pg.evaluate(f"localStorage.setItem('duat-lang',JSON.stringify('{L}'))"); pg.reload(); pg.wait_for_timeout(500)
        tag=pg.evaluate("DuatUI.t('tagline')"); meta=pg.evaluate("DuatUI.t('meta')")
        pg.evaluate("showRules()"); pg.wait_for_timeout(300)
        rules=pg.evaluate("document.querySelector('.rules').innerHTML")
        T=TX[L]
        html=f'''<!DOCTYPE html><html lang="{L}"><head><meta charset="utf-8"><style>{STYLE}</style></head><body>
<section class="page cover"><div class="band" style="align-self:stretch"></div>
<h1>DUAT</h1><div class="sub">{T["sub"]}</div><div class="rule"></div>
<p class="tag">{tag}</p><p class="meta">{meta}</p>
<img class="boardimg" src="assets/board45.jpg">
<div class="gs">{"".join(f'<img src="assets/g{i}a.jpg">' for i in range(1,6))}</div><div class="scn">{"".join(f'<img src="assets/a{i}.jpg?v=56">' for i in (1,23,41,45,49))}</div>
<div class="cred">{T["by"]} <b>Johannes Goupy &amp; Matthieu Verdier</b> · {T["pub"]} <img src="assets/cranio.png"></div>
<div class="band b"></div></section>
<div id="pool"><div class="sec"><h2>{T["mat"]}</h2><div class="rule" style="width:60mm"></div>{mat_html(T["items"])}</div><div class="rules" id="rsrc">{rules}</div></div>
<script>
window.addEventListener('load',function(){{
  const pool=document.getElementById('pool'), src=document.getElementById('rsrc'), secs=[pool.firstElementChild];
  let cur=null;
  [...src.children].forEach(el=>{{ if(!cur||el.tagName==='H3'){{cur=document.createElement('div');cur.className='sec rules';secs.push(cur);}} cur.appendChild(el); }});
  const last=secs[secs.length-1]; if(last.querySelector('ul.note')) secs.pop(); // notes de développement : pas dans le PDF
  let n=1, content=null;
  const page=()=>{{ const p=document.createElement('section'); p.className='page'; n++;
    p.innerHTML='<div class="band"></div><div class="content"></div><div class="pno">— '+n+' —</div><div class="band b"></div>'; document.body.appendChild(p); content=p.querySelector('.content'); }};
  page();
  secs.forEach(sec=>{{ content.appendChild(sec); if(content.scrollHeight>content.clientHeight+1 && content.children.length>1){{ content.removeChild(sec); page(); content.appendChild(sec); }} }});
  const pics=[5,9,12,17,20,27,31,34,38,40,42,46,47,52,53]; let k=0;
  document.querySelectorAll('.page .content').forEach(c=>{{ const free=c.clientHeight-c.scrollHeight, mm=free/3.78-6;
    if(mm<22) return; const h=Math.min(mm,46), nb=Math.max(1,Math.min(5,Math.floor(176/(h+3)))); const d=document.createElement('div'); d.className='fill';
    for(let i=0;i<nb;i++) d.innerHTML+='<img src="assets/a'+pics[(k++)%pics.length]+'.jpg?v=56" style="width:'+h+'mm;height:'+h+'mm">'; c.appendChild(d); }});
  pool.remove(); document.title='ok:'+n;
}});
</script></body></html>'''
        open(f'{R}/_tmp_{L}.html','w',encoding='utf8').write(html)
        q=b.new_page(); q.goto(f'http://localhost:8765/_tmp_{L}.html'); q.wait_for_function("document.title.startsWith('ok')"); q.wait_for_timeout(600); print(L, q.title())
        q.pdf(path=f'{R}/rules/{OUT[L]}',format='A4',print_background=True,margin={'top':'0','bottom':'0','left':'0','right':'0'})
        q.close(); os.remove(f'{R}/_tmp_{L}.html')
    b.close()
print('errors',errs)
