# Lignes du Google Sheet « Duat – données du jeu » (1eOYpk2vKfcOk8CMg1I21EQ8ZiTEGzQifGEVsCq5wpus)
# à partir du moteur (engine.js) et du dernier rapport (report-v8.js).
# python3 tools/sheet_rows.py  -> JSON {life: plage 'Cartes Vie'!C2:I54, chars: 'Personnages'!C2:I11, dev: 'Cartes Dévotion'!A2:J31, guard: 'Gardiens'!C2:G10, bal: 'Balance'!A1:B5}
import json, os, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.loads(subprocess.check_output(['node', '-e', "const D=require('%s');console.log(JSON.stringify({c:D.CARDS,d:D.DEVOTION,ch:D.CHARS,g:D.GUARDIANS,b:D.BAL_RATE}))" % os.path.join(R, 'engine.js')]))
s = open(os.path.join(R, 'report-v8.js'), encoding='utf8').read(); REP = json.loads(s[s.index('=') + 1:s.rindex(';')])
r2, r4 = REP['r']
N = {'R1': 'Agriculture', 'R2': 'Artisanat', 'R3': 'Connaissance', 'CN': 'Cœur noir', 'CB': 'Cœur blanc', 'SC': 'Scarabée', 'AK': 'Ankh', 'R': 'ressource (au choix)', 'BAL': 'Balance'}
side = lambda l: ' + '.join(N[k] for k in l) or '—'
def cen(C):
    if not C: return '—'
    if C['t'] == 'bal': return ' + '.join(['Balance ⚖'] * int(C.get('n') or 1))
    b = ' + Balance ⚖' * int(C.get('bal') or 0)
    if C['t'] == 'pv': return f"{C['v']} PV{b}"
    per = lambda K: f"{K['v']} PV par {(str(K['n']) + ' × ') if K['n'] > 1 else ''}{N[K['icon']]}"
    return per(C) + (' + ' + per(C['also']) if C.get('also') else '') + b
lvl = lambda x: 'Très fort' if x >= 1.25 else 'Fort' if x >= 1.1 else 'Équilibré' if x >= 0.9 else 'Faible' if x >= 0.8 else 'Très faible'
rel = lambda a, b: round((a['wr'] / 0.5 + b['wr'] / 0.25) / 2, 2)
L2 = {c['id']: c for c in r2['life']}; L4 = {c['id']: c for c in r4['life']}
life = [[side(c['L']), cen(c['C']), side(c['R']), rel(L2[c['id']], L4[c['id']]), lvl(rel(L2[c['id']], L4[c['id']])), round((L2[c['id']]['pv'] + L4[c['id']]['pv']) / 2, 1), f"{round(50 * (L2[c['id']]['take'] + L4[c['id']]['take']))}%"] for c in E['c']]
C2 = {c['id']: c for c in r2['chr']}; C4 = {c['id']: c for c in r4['chr']}
chars = [[side(c['L']), side(c['R']), cen(c['C']), sum(k == 'SC' for k in c['L'] + c['R']), rel(C2[c['id']], C4[c['id']]), lvl(rel(C2[c['id']], C4[c['id']])), round((C2[c['id']]['pv'] + C4[c['id']]['pv']) / 2, 1)] for c in E['ch']]
D2 = {c['id']: c for c in r2.get('dv', [])}; D4 = {c['id']: c for c in r4.get('dv', [])}
pc = lambda v: f"{round(100 * v)}%"
def devrow(c):
    a, b = D2.get(c['id']), D4.get(c['id'])
    if not (a and b): return [c['id'] - 100, side(c['L']), cen(c['C']), side(c['R']), '', '', '', '', '', '']
    x = rel(a, b); sd = {k: (a['sides'][k] + b['sides'][k]) / 2 for k in 'LRUD'}
    return [c['id'] - 100, side(c['L']), cen(c['C']), side(c['R']), x, lvl(x), pc(sd['L']), pc(sd['R']), pc(sd['U']), pc(sd['D'])]
dev = [devrow(c) for c in E['d']]
guard = [[N[g['key']], f"{g['req'][0][1]} {N[g['req'][0][0]]}", f"{g['req'][1][1]} {N[g['req'][1][0]]}", g['pv'][0], g['pv'][1]] for g in E['g']]
bal = [['Écart de cœurs', 'PV par ⚖ visible']] + [[int(d), v] for d, v in E['b'].items()] + [['3 ou plus', 'Dévoré par Ammout']]
print(json.dumps({'life': life, 'chars': chars, 'dev': dev, 'guard': guard, 'bal': bal}, ensure_ascii=False))
