// Duat — statistiques de parties (stockées dans ce navigateur) + simulations entre IA
{
const D = window.DUAT, U = window.DuatUI;
const KEY = "duat_stats_v13", MAX = 5000;
const IT = {
"Effets des cartes":"Effetti delle carte","Balance":"Bilancia","Gardiens":"Guardiani","Scarabées restants":"Scarabei rimasti","Jeton Râ « 2 PV »":"Gettone Ra «2 PV»","Total":"Totale",
"Ramassés sur la rivière":"Raccolti sul fiume","Symboles Scarabée des cartes":"Simboli Scarabeo delle carte","Anubis":"Anubi","Jeton Râ « 1 Scarabée »":"Gettone Ra «1 Scarabeo»",
"Dépensés : cartes":"Spesi: carte","Dépensés : changement de direction":"Spesi: cambio di direzione","Dépensés : Gardiens":"Spesi: Guardiani","Restants en fin de partie":"Rimasti a fine partita",
"Prises gratuites forcées (rien de payable)":"Prese gratuite forzate (nulla di pagabile)","Scarabées gagnés grâce à Anubis":"Scarabei ottenuti grazie ad Anubi","Symboles Horus en fin de partie":"Simboli Horus a fine partita","PV d'Horus":"PV di Horus",
"Jetons Râ obtenus":"Gettoni Ra ottenuti","Manches jouées en premier":"Round giocati per primo","◀ Gauche":"◀ Sinistra","Droite ▶":"Destra ▶","▲ Haut":"▲ Sopra","▼ Bas":"▼ Sotto",
"Tous":"Tutti","IA Expert":"IA Esperta","quelques secondes par partie":"qualche secondo a partita","Niveau des IA":"Livello delle IA","Facile":"Facile","Avancé":"Avanzato","Expert":"Esperto","très rapide":"molto veloce","moins d'1 s par partie":"meno di 1 s a partita","plusieurs secondes par partie":"diversi secondi a partita","instantané":"istantaneo","environ 1 s par partie":"circa 1 s a partita","Scoring du Personnage":"Punteggio del Personaggio","PV du Personnage":"PV del Personaggio","Joueurs par Gardien":"Giocatori per Guardiano","IA":"IA","Cliquer pour trier":"Clicca per ordinare","Gagnants":"Vincitori","Perdants":"Perdenti","parties":"partite","PV moyens par joueur":"PV medi per giocatore","PV moyens du gagnant":"PV medi del vincitore",
"PV d'écart entre le 1er et le 2e":"PV di scarto tra 1° e 2°","des joueurs dévorés par Ammout":"dei giocatori divorati da Ammit","des joueurs parfaitement équilibrés":"dei giocatori in perfetto equilibrio",
"prises gratuites forcées par joueur":"prese gratuite forzate per giocatore","cartes restant dans la pioche":"carte rimaste nel mazzo",
"Référence : taux de victoire attendu si tout est équilibré":"Riferimento: percentuale di vittoria attesa se tutto è bilanciato","En vert au-dessus, en rouge en dessous.":"In verde sopra, in rosso sotto.",
"Parties où tout le monde a été dévoré":"Partite in cui sono stati divorati tutti","Les joueurs dévorés sont éliminés : ils comptent dans « dévorés » mais sont exclus de toutes les moyennes de PV.":"I giocatori divorati sono eliminati: contano tra i «divorati» ma sono esclusi da tutte le medie di PV.","Par nombre de joueurs":"Per numero di giocatori","Joueurs":"Giocatori","Parties":"Partite","PV moyens":"PV medi","PV du gagnant":"PV del vincitore",
"Place de départ":"Posto di partenza","Place au 1er tour":"Posto al 1° round","Victoires":"Vittorie","Attendu":"Atteso","Personnages de départ":"Personaggi iniziali","Bandeaux":"Cartigli","Dévorés":"Divorati","Équilibrés":"In equilibrio",
"D'où viennent les points":"Da dove vengono i punti","Jugement d'Osiris":"Giudizio di Osiride","Écart des cœurs":"Scarto dei cuori","dévoré":"divorato","équilibré":"in equilibrio","Moyennes par joueur":"Medie per giocatore","gagnants":"vincitori",
"Directions de pose":"Direzioni di posa","Part des poses":"Quota delle pose","Cartes / joueur":"Carte / giocatore","PV moyens d'une carte":"PV medi di una carta",
"« PV moyens d'une carte » : points rapportés en fin de partie par l'effet de scoring des cartes posées dans cette direction (0 en haut, où le scoring est caché).":"«PV medi di una carta»: punti ottenuti a fine partita dall'effetto di punteggio delle carte posate in quella direzione (0 sopra, dove il punteggio è nascosto).",
"Économie des scarabées (par joueur et par partie)":"Economia degli scarabei (per giocatore e per partita)",
"Chaque joueur commence avec 1 scarabée. Une « prise gratuite forcée » arrive quand aucune carte n'est payable : à surveiller, c'est une règle provisoire du prototype.":"Ogni giocatore inizia con 1 scarabeo. Una «presa gratuita forzata» avviene quando nessuna carta è pagabile: da tenere d'occhio, è una regola provvisoria del prototipo.",
"Dieux et ordre du tour":"Dei e ordine di turno","Condition":"Requisito","En jeu":"In gioco","Revendiqué":"Reclamato","Manche":"Round","Scarabées payés":"Scarabei pagati","Victoires du preneur":"Vittorie di chi lo prende",
"Gardiens revendiqués par joueur":"Guardiani reclamati per giocatore","perdants":"perdenti","« Revendiqué » : part des parties où ce Gardien était en jeu.":"«Reclamato»: quota delle partite in cui questo Guardiano era in gioco.",
"Jetons Râ":"Gettoni Ra","Pris (parties)":"Preso (partite)","Posé à gauche":"Posato a sinistra","Emplacements de la rivière":"Spazi del fiume","Plateau · emplacement":"Plancia · spazio","Coût":"Costo","Cartes prises":"Carte prese",
"PV moyens de la carte":"PV medi della carta","gratuit":"gratis","Rythme et effet boule de neige":"Ritmo ed effetto valanga","Score après la manche":"Punteggio dopo il round",
"des parties gagnées par le joueur seul en tête après la manche 4":"delle partite vinte dal giocatore da solo in testa dopo il round 4","de remontées (le leader de mi-partie ne gagne pas)":"di rimonte (il leader a metà partita non vince)",
"Écart final 1er – 2e":"Scarto finale 1° – 2°","Le score par manche est un score provisoire (comme si la partie s'arrêtait là, Jugement compris).":"Il punteggio per round è provvisorio (come se la partita finisse lì, Giudizio compreso).",
"Cartes Vie":"Carte Vita","Trier par":"Ordina per","Popularité":"Popolarità","PV produits":"PV prodotti","Min. joueurs":"Min. giocatori","Carte":"Carta","Prise par":"Presa da","Écart":"Scarto","Direction choisie":"Direzione scelta",
"« Prise par » : part des joueurs ayant posé la carte. « Victoires » : taux de victoire de ces joueurs ; « Écart » : en points de % par rapport à la référence. « PV produits » : points rapportés en moyenne par son scoring. Une carte peut gagner souvent parce qu'elle arrive chez un joueur déjà en tête : à lire comme une tendance.":"«Presa da»: quota di giocatori che hanno posato la carta. «Vittorie»: percentuale di vittoria di questi giocatori; «Scarto»: in punti % rispetto al riferimento. «PV prodotti»: punti medi ottenuti dal suo punteggio. Una carta può vincere spesso perché arriva a un giocatore già in testa: da leggere come una tendenza.",
"Simuler des parties entre IA":"Simula partite tra IA","parties à":"partite a","2 à 5":"da 2 a 5","joueurs":"giocatori","Lancer":"Avvia","Arrêter":"Ferma","Vos parties":"Le tue partite","victoires":"vittorie","meilleur score":"punteggio migliore","moyenne":"media",
"Toutes":"Tutte","Avec vous":"Con te","Simulations IA":"Simulazioni IA","Aucune partie enregistrée pour ces filtres. Jouez une partie ou lancez des simulations ci-dessus.":"Nessuna partita registrata per questi filtri. Gioca una partita o avvia delle simulazioni qui sopra.",
"Copier les données (JSON)":"Copia i dati (JSON)","Confirmer l'effacement":"Conferma la cancellazione","Effacer":"Cancella",
"Chaque partie terminée sur cet appareil est enregistrée dans ce navigateur (5 000 au maximum). Les simulations utilisent les IA du prototype : elles montrent des tendances, pas le jeu de vrais joueurs.":"Ogni partita terminata su questo dispositivo viene salvata in questo browser (5.000 al massimo). Le simulazioni usano le IA del prototipo: mostrano tendenze, non il gioco di giocatori reali.",
"Démarrage…":"Avvio…","Classiques":"Classici","Recommandés":"Consigliati","Personnages":"Personaggi","recommandés":"consigliati","classiques":"classici","Personnages entraînés":"Personaggi allenati","recommandés (6)":"consigliati (6)","classiques (5)":"classici (5)","à changer sur l'accueil":"da cambiare nella home","IA par défaut (déjà entraînée sur ~240 000 parties)":"IA predefinita (già allenata su ~240.000 partite)","Revenir à l'IA par défaut":"Torna all'IA predefinita","IA par défaut rétablie":"IA predefinita ripristinata","Par défaut":"Predefinito","Génération":"Generazione","Arrêté":"Fermato","IA d'origine":"IA originale","générations":"generazioni","Entraîner":"Allena","Revenir à l'IA d'origine":"Torna all'IA originale","Copier les réglages":"Copia le impostazioni","Victoires du challenger":"Vittorie dello sfidante","Part attendue":"Quota attesa","adopté":"adottato","Réglages modifiés par l'entraînement":"Impostazioni modificate dall'allenamento","Origine":"Originale","Actuel":"Attuale","IA d'origine rétablie":"IA originale ripristinata","Réglages copiés":"Impostazioni copiate","Entraînement de l'IA":"Allenamento dell'IA","À chaque génération, une IA « challenger » aux réglages légèrement modifiés affronte l'IA actuelle (une place sur deux). Ses réglages sont adoptés s'ils gagnent nettement plus que leur part attendue (seuil statistique ~95 %). L'IA adoptée est utilisée dans vos parties et dans les simulations, dans ce navigateur.":"A ogni generazione, un'IA «sfidante» con impostazioni leggermente modificate affronta l'IA attuale (un posto su due). Le sue impostazioni vengono adottate se vince nettamente più della quota attesa (soglia statistica ~95%). L'IA adottata viene usata nelle tue partite e nelle simulazioni, in questo browser.","Valeur d'une ressource":"Valore di una risorsa","Bonus ressource du Gardien en cours":"Bonus risorsa del Guardiano in corso","Bonus Gardien presque atteint":"Bonus Guardiano quasi raggiunto","Valeur d'un Ankh (pioche Dévotion)":"Valore di un Ankh (pesca Devozione)","Valeur d'un symbole Scarabée":"Valore di un simbolo Scarabeo","Valeur d'Anubis":"Valore di Anubi","Valeur d'Horus":"Valore di Horus","Bonus paire d'Horus":"Bonus coppia di Horus","Valeur de Râ":"Valore di Ra","Bonus Gardien Dieux":"Bonus Guardiano Dei","Bonus pour rééquilibrer le cœur":"Bonus per riequilibrare il cuore","Malus pour déséquilibrer le cœur":"Malus per squilibrare il cuore","Poids des synergies de scoring":"Peso delle sinergie di punteggio","Valeur d'une Balance":"Valore di una Bilancia","Poids des PV fixes":"Peso dei PV fissi","Poids des scorings par icône":"Peso dei punteggi per icona","Anticipation des icônes futures":"Anticipazione delle icone future","Bonus Gardien « même côté »":"Bonus Guardiano «stesso lato»","Coût ressenti d'un scarabée dépensé":"Costo percepito di uno scarabeo speso","Valeur des scarabées de la rivière":"Valore degli scarabei del fiume","Préférence pour la pose en haut":"Preferenza per la posa sopra","Préférence pour la pose en bas":"Preferenza per la posa sotto","Scarabées max. pour un Gardien":"Scarabei max. per un Guardiano","Scarabées restants en fin de partie : répartition":"Scarabei rimasti a fine partita: distribuzione","Maximum observé":"Massimo osservato","Chaque joueur commence avec 1 scarabée. Chaque scarabée restant rapporte 2 PV en fin de partie.":"Ogni giocatore inizia con 1 scarabeo. Ogni scarabeo rimasto vale 2 PV a fine partita.","Victoires partagées":"Vittorie condivise","Terminé":"Finito","Données copiées":"Dati copiati","Copie impossible ici":"Copia impossibile qui","Effacer les statistiques":"Cancella le statistiche","Statistiques effacées":"Statistiche cancellate","Statistiques":"Statistiche","Fermer":"Chiudi","er":"º","e":"º"
};
const EN = () => U.lang() === "en", L = (fr, en) => EN() ? en : U.lang() === "it" ? (IT[fr] !== undefined ? IT[fr] : fr) : fr;
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const avg = (arr, f) => arr.length ? arr.reduce((a, x) => a + f(x), 0) / arr.length : null;
const f1 = v => v === null || v === undefined || isNaN(v) ? "—" : (Math.round(v * 10) / 10).toFixed(1);
const bar = (v, max, col) => `<span class="sbar"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1)))}%;background:${col || "var(--turq)"}"></i></span>`;
const dcol = d => d > 0.04 ? "#2e8b3e" : d < -0.04 ? "#c0392b" : "";
const wl = (w, l) => w !== null && l !== null && f1(w) !== f1(l) ? (w > l ? "#2e8b3e" : "#c0392b") : "";
const $ = s => document.querySelector(s);

let mem = null;
function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { mem = []; } return mem; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(load().slice(-MAX))); } catch (e) { try { mem = mem.slice(-Math.floor(MAX / 2)); localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e2) { } } }
const S = { batch: false, add(rec) { load().push(rec); if (mem.length > MAX) mem = mem.slice(-MAX); if (!S.batch) save(); }, all: () => load(), clear() { mem = []; save(); } };
window.DuatStats = S;

/* ---------- simulations ---------- */
let running = false, stopReq = false, simL = 1; // niveau d'IA des simulations (1 Facile, 2 Avancé, 3 Expert)
async function simulate(n, np, onProgress) {
  running = true; stopReq = false; S.batch = true;
  for (let k = 0; k < n && !stopReq; k++) {
    const N = np === "mix" ? 2 + (k % 4) : +np;
    try { const G = await D.simGame(N, (Math.random() * 2 ** 32) >>> 0, null, simSet(), simL); S.add(D.summary(G, true)); } catch (e) { console.warn("sim", e); }
    if (simL > 1 || k % 10 === 9) { onProgress(k + 1, n); await new Promise(r => setTimeout(r, 0)); }
  }
  S.batch = false; save(); running = false; onProgress(n, n, true);
}

/* ---------- entraînement de l'IA ---------- */
const WKEY = "duat_ai_w_v3";
const curSet = () => window.__charSet === "new" ? "new" : "classic";
const simSet = curSet;
const wkey = set => set === "new" ? WKEY + "_new" : WKEY;
const TW = {};
["classic", "new"].forEach(set => { try { TW[set] = JSON.parse(localStorage.getItem(wkey(set)) || "null"); } catch (e) { TW[set] = null; } if (TW[set] && TW[set].w) D.setWeights(TW[set].w, set); });
let tw = null;
const saveW = () => { const set = curSet(); TW[set] = tw; try { tw ? localStorage.setItem(wkey(set), JSON.stringify(tw)) : localStorage.removeItem(wkey(set)); } catch (e) { } };
let training = false, tStop = false, tLog = [], tGens = 10, tPer = 200, tP = "mix", tMsg = "";
const ADD = { top: 1, bottom: 1 };
function mutate(w, sigma) {
  const o = {};
  for (const k in w) {
    if (k === "claimMax") { o[k] = Math.max(0, Math.min(6, w[k] + (Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) : 0))); continue; }
    if (ADD[k]) { o[k] = Math.round((w[k] + (Math.random() * 2 - 1) * 4 * sigma) * 100) / 100; continue; }
    o[k] = Math.max(0, Math.round(w[k] * Math.exp((Math.random() * 2 - 1) * sigma) * 1000) / 1000);
  }
  return o;
}
async function train(onUpdate) {
  training = true; tStop = false; const set = curSet(); tw = TW[set];
  let best = D.getWeights(set);
  for (let gen = 1; gen <= tGens && !tStop; gen++) {
    const ch = mutate(best, 0.25); let chWins = 0, expSum = 0, games = 0;
    for (let g = 0; g < tPer && !tStop; g++) {
      const N = tP === "mix" ? 2 + (g % 4) : +tP;
      const ws = Array.from({ length: N }, (_, k) => ((k + g) % 2 === 0) ? ch : best);
      const G = await D.simGame(N, (Math.random() * 2 ** 32) >>> 0, ws, set);
      const chSeats = ws.map((w, k) => w === ch ? k : -1).filter(k => k >= 0);
      expSum += chSeats.length / N; games++;
      const W = G.result.winners; if (W.length) chWins += W.filter(k => chSeats.includes(k)).length / W.length;
      if (g % 10 === 9) { tMsg = `${L("Génération", "Generation")} ${gen}/${tGens} · ${g + 1}/${tPer}`; onUpdate(false); await new Promise(r => setTimeout(r, 0)); }
    }
    if (!games) break;
    const exp = expSum / games, rate = chWins / games, margin = 1.65 * Math.sqrt(exp * (1 - exp) / games), ok = rate > exp + margin;
    if (ok) { best = ch; D.setWeights(best, set); tw = { w: best, adopted: ((tw && tw.adopted) || 0) + 1, t: Date.now() }; saveW(); }
    tLog.unshift({ gen, rate, exp, ok, games }); onUpdate(true);
  }
  training = false; tMsg = tStop ? L("Arrêté", "Stopped") : L("Terminé", "Done"); onUpdate(true);
}
function trainHTML() {
  const set = curSet(); tw = TW[set]; const cur = D.getWeights(set), def = D.defaultWeights(set);
  const changed = Object.keys(def).filter(k => Math.abs(cur[k] - def[k]) > 1e-9);
  return `<div class="trainbox"><p class="snote">${L("Personnages entraînés", "Characters trained")} : <b>${curSet() === "new" ? L("recommandés (6)", "recommended (6)") : L("classiques (5)", "classic (5)")}</b> · ${L("à changer sur l'accueil", "change it on the home page")}</p><p><b>${tw ? (U.lang() === "it" ? `IA allenata in questo browser (${tw.adopted} impostazione/i adottata/e)` : L(`IA entraînée dans ce navigateur (${tw.adopted} réglage(s) adopté(s))`, `AI trained in this browser (${tw.adopted} setting(s) adopted)`)) : L("IA par défaut (déjà entraînée sur ~240 000 parties)", "Default AI (already trained on ~240,000 games)")}</b></p>
   <p class="snote">${L("À chaque génération, une IA « challenger » aux réglages légèrement modifiés affronte l'IA actuelle (une place sur deux). Ses réglages sont adoptés s'ils gagnent nettement plus que leur part attendue (seuil statistique ~95 %). L'IA adoptée est utilisée dans vos parties et dans les simulations, dans ce navigateur.", "Each generation, a “challenger” AI with slightly modified settings plays against the current AI (every other seat). Its settings are adopted if they win clearly more than their expected share (~95% statistical threshold). The adopted AI is used in your games and in simulations, in this browser.")}</p>
   <div class="simbox"><label><input type="number" id="tGens" min="1" max="200" value="${tGens}"> ${L("générations", "generations")}</label>
    <label>× <input type="number" id="tPer" min="20" max="2000" value="${tPer}"> ${L("parties", "games")}</label>
    <div class="sseg">${[["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["mix", L("2 à 5", "2 to 5")]].map(([v, l]) => `<button type="button" data-tp="${v}" aria-pressed="${tP === v}">${l}</button>`).join("")}</div> ${L("joueurs", "players")}
    <button type="button" class="primary" id="tGo" ${training || running ? "disabled" : ""}>${L("Entraîner", "Train")}</button><button type="button" id="tStopB" ${training ? "" : "disabled"}>${L("Arrêter", "Stop")}</button>
    <span class="simprog" id="tProg">${tMsg}</span>
    <button type="button" id="tReset" ${training ? "disabled" : ""}>${L("Revenir à l'IA par défaut", "Back to default AI")}</button><button type="button" id="tCopy">${L("Copier les réglages", "Copy settings")}</button></div>
   ${tLog.length ? `<table class="stab"><tr><th>${L("Génération", "Generation")}</th><th>${L("Victoires du challenger", "Challenger wins")}</th><th>${L("Part attendue", "Expected share")}</th><th>${L("Parties", "Games")}</th><th></th></tr>
    ${tLog.slice(0, 30).map(x => `<tr><td>${x.gen}</td><td style="color:${x.ok ? "#2e8b3e" : ""}"><b>${Math.round(x.rate * 1000) / 10}%</b></td><td>${Math.round(x.exp * 1000) / 10}%</td><td>${x.games}</td><td>${x.ok ? "✓ " + L("adopté", "adopted") : ""}</td></tr>`).join("")}</table>` : ""}
   ${changed.length ? `<h4>${L("Réglages modifiés par l'entraînement", "Settings changed by training")}</h4><table class="stab"><tr><th></th><th>${L("Par défaut", "Default")}</th><th>${L("Actuel", "Current")}</th></tr>${changed.map(k => `<tr><td>${esc(WN()[k] || k)}</td><td>${def[k]}</td><td><b style="color:${cur[k] > def[k] ? "#2e8b3e" : "#c0392b"}">${cur[k]}</b></td></tr>`).join("")}</table>` : ""}
  </div>`;
}
const esc = x => String(x).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WN = () => ({ res: L("Valeur d'une ressource", "Resource value"), gate: L("Bonus ressource du Gardien en cours", "Current Guardian resource bonus"), guardNear: L("Bonus Gardien presque atteint", "Guardian almost reached bonus"),
  sc: L("Valeur d'un symbole Scarabée", "Scarab symbol value"), ankh: L("Valeur d'un Ankh (pioche Dévotion)", "Ankh value (Devotion draw)"), anubis: L("Valeur d'Anubis", "Anubis value"), horus: L("Valeur d'Horus", "Horus value"), horusPair: L("Bonus paire d'Horus", "Horus pair bonus"), ra: L("Valeur de Râ", "Ra value"),
  godGuard: L("Bonus Gardien Dieux", "Gods Guardian bonus"), heartFix: L("Bonus pour rééquilibrer le cœur", "Heart rebalance bonus"), heartBad: L("Malus pour déséquilibrer le cœur", "Heart imbalance penalty"),
  synergy: L("Poids des synergies de scoring", "Scoring synergy weight"), balIcon: L("Valeur d'une Balance", "Balance value"), flatPV: L("Poids des PV fixes", "Flat VP weight"), perPV: L("Poids des scorings par icône", "Per-icon scoring weight"),
  future: L("Anticipation des icônes futures", "Future icon anticipation"), sideGuard: L("Bonus Gardien « même côté »", "“Same side” Guardian bonus"), cost: L("Coût ressenti d'un scarabée dépensé", "Felt cost of a spent scarab"),
  river: L("Valeur des scarabées de la rivière", "River scarab value"), top: L("Préférence pour la pose en haut", "Preference for top"), bottom: L("Préférence pour la pose en bas", "Preference for bottom"), claimMax: L("Scarabées max. pour un Gardien", "Max scarabs for a Guardian") });

/* ---------- calculs ---------- */
function compute(f) {
  const G = load().filter(g => (f.src === "all" || (f.src === "sim" ? g.sim : !g.sim)) && (f.n === "all" || g.n === +f.n) && (f.set === "all" || (g.set || "classic") === f.set) && (!f.lvl || f.lvl === "all" || (g.lvl || 1) === +f.lvl));
  const r = { games: G.length }; if (!G.length) return r;
  const P = []; G.forEach(g => g.players.forEach(p => P.push(Object.assign({ g }, p))));
  const W = P.filter(p => p.win), Lo = P.filter(p => !p.win);
  // Les joueurs dévorés sont éliminés : comptés comme dévorés, mais exclus de toutes les moyennes de PV
  const PS = P.filter(p => !p.dev), LoS = Lo.filter(p => !p.dev);
  r.players = P.length; r.baseWin = W.length / P.length;
  r.noWinner = pct(G.filter(g => !g.players.some(p => p.win)).length, G.length);
  r.shared = pct(G.filter(g => g.players.filter(p => p.win).length > 1).length, G.length);
  // vue d'ensemble
  const margins = G.map(g => { const s = g.players.filter(p => !p.dev).map(p => p.total).sort((a, b) => b - a); return s.length > 1 ? s[0] - s[1] : null; }).filter(x => x !== null);
  r.over = { avg: avg(PS, p => p.total), win: avg(W, p => p.total), margin: avg(margins, x => x), dev: pct(P.filter(p => p.dev).length, P.length), bal: pct(P.filter(p => p.diff === 0).length, P.length),
    free: avg(P, p => p.free), deck: avg(G, g => g.deckLeft), byN: [2, 3, 4, 5].map(n => { const x = PS.filter(p => p.g.n === n); return { n, games: G.filter(g => g.n === n).length, avg: avg(x, p => p.total), win: avg(x.filter(p => p.win), p => p.total) }; }) };
  // places et personnages
  r.seats = [0, 1, 2, 3, 4].map(s => { const x = P.filter(p => p.seat === s); return x.length ? { s, n: x.length, w: x.filter(p => p.win).length / x.length, exp: avg(x, p => 1 / p.g.n), avg: avg(x.filter(p => !p.dev), p => p.total), dev: pct(x.filter(p => p.dev).length, x.length) } : null; }).filter(Boolean);
  r.chars = D.ALL_CHARS().map(x => x.id).map(c => { const x = P.filter(p => p.char === c); return x.length ? { c, n: x.length, w: x.filter(p => p.win).length / x.length, exp: avg(x, p => 1 / p.g.n), avg: avg(x.filter(p => !p.dev), p => p.total), dev: pct(x.filter(p => p.dev).length, x.length), bal: pct(x.filter(p => p.diff === 0).length, x.length), chr: avg(x, p => p.chr || 0) } : null; }).filter(Boolean);
  // composition du score
  r.comp = [["cards", L("Effets des cartes", "Card effects")], ["chr", L("Scoring du Personnage", "Character scoring")], ["bal", L("Balance", "Balance")], ["guard", L("Gardiens", "Guardians")], ["scar", L("Scarabées restants", "Scarabs left")], ["total", L("Total", "Total")]]
    .map(([k, l]) => ({ k, l, all: avg(PS, p => p[k]), win: avg(W, p => p[k]), lose: avg(LoS, p => p[k]) }));
  // jugement
  r.judge = [0, 1, 2, 3].map(d => { const x = P.filter(p => d < 3 ? p.diff === d : p.diff >= 3); return { d, p: pct(x.length, P.length), w: x.length ? x.filter(p => p.win).length / x.length : null, avg: avg(x, p => p.total), n: x.length }; });
  r.hearts = { CN: avg(P, p => p.CN), CB: avg(P, p => p.CB), BAL: avg(P, p => p.BAL), balW: avg(W, p => p.BAL) };
  // directions
  const DIRS = ["L", "R", "U", "D"];
  r.dirs = DIRS.map(d => { const tk = [], tkS = []; P.forEach(p => p.takes.forEach(t => { if (t.side === d) { tk.push(t); if (!p.dev) tkS.push(t); } }));
    const tot = P.reduce((a, p) => a + p.takes.length, 0);
    return { d, all: avg(P, p => p.dirs[d]), win: avg(W, p => p.dirs[d]), lose: avg(Lo, p => p.dirs[d]), share: pct(tk.length, tot), pv: avg(tkS, t => t.pv) }; });
  // économie des scarabées
  const E = k => ({ all: avg(P, p => p.eco[k]), win: avg(W, p => p.eco[k]), lose: avg(Lo, p => p.eco[k]) });
  r.eco = [["gRiver", L("Ramassés sur la rivière", "Collected from the river"), 1], ["gCard", L("Symboles Scarabée des cartes", "Scarab symbols on cards"), 1], ["gSc2", L("Jeton Râ « 1 Scarabée »", "Ra token “1 scarab”"), 1],
    ["cardCost", L("Dépensés : cartes", "Spent: cards"), 0], ["dirCost", L("Dépensés : changement de direction", "Spent: direction change"), 0], ["guardCost", L("Dépensés : Gardiens", "Spent: Guardians"), 0]].map(([k, l, g]) => Object.assign({ k, l, g }, E(k)));
  r.eco.push({ k: "left", l: L("Restants en fin de partie", "Left at game end"), all: avg(P, p => p.scLeft), win: avg(W, p => p.scLeft), lose: avg(Lo, p => p.scLeft) });
  // répartition des scarabées restants
  r.scDist = [0, 1, 2, 3, 4, 5].map(k => { const x = P.filter(p => k < 5 ? p.scLeft === k : p.scLeft >= 5); return { k, p: pct(x.length, P.length), n: x.length, w: x.length ? x.filter(p => p.win).length / x.length : null, avg: avg(x.filter(p => !p.dev), p => p.total) }; });
  r.scMax = P.reduce((m, p) => Math.max(m, p.scLeft), 0);
  // dieux
  const tokN = p => p.tokens.length;
  r.gods = [[L("Ankh en fin de partie", "Ankhs at game end"), p => p.nAK || 0], [L("Cartes Dévotion gardées", "Devotion cards kept"), p => p.nDev || 0], [L("Manches jouées en premier", "Rounds played first"), p => p.first]]
    .map(([l, fn]) => ({ l, all: avg(P, fn), win: avg(W, fn), lose: avg(Lo, fn) }));
  // gardiens
  r.guards = D.GUARDIANS.map(gd => { const gs = G.filter(g => g.gates.includes(gd.id)); const cl = []; gs.forEach(g => g.players.forEach(p => p.claims.forEach(c => { if (c.gid === gd.id) cl.push(Object.assign({ win: p.win }, c)); })));
    return { gd, present: pct(gs.length, G.length), claimed: pct(gs.filter(g => g.players.some(p => p.claims.some(c => c.gid === gd.id))).length, gs.length), round: avg(cl, c => c.round), cost: avg(cl, c => c.cost), w: cl.length ? cl.filter(c => c.win).length / cl.length : null, per: gs.length ? cl.length / gs.length : 0, gate: avg(gs, g => g.gates.indexOf(gd.id) + 1) }; });
  r.guardPer = avg(P, p => p.claims.length); r.guardW = avg(W, p => p.claims.length); r.guardL = avg(Lo, p => p.claims.length);
  // jetons Râ
  r.ra = [].map(k => { const x = P.filter(p => p.tokens.some(t => t.startsWith(k) && (k !== "R1" && k !== "R2" && k !== "R3" || t.length === 3))); const left = P.filter(p => p.tokens.includes(k + "L")).length, right = P.filter(p => p.tokens.includes(k + "R")).length;
    return { k, taken: pct(x.length, G.length), w: x.length ? x.filter(p => p.win).length / x.length : null, half: D.HALF_TOKENS.includes(k) && (left + right) ? pct(left, left + right) : null }; });
  // rivière
  const slotT = {}; P.forEach(p => p.takes.forEach(t => { if (t.slot < 0) return; const key = (p.g.n <= 3 ? "B" : "A") + t.slot; const o = slotT[key] || (slotT[key] = { key, n: 0, w: 0, pv: 0, pn: 0, cost: t.cost }); o.n++; if (p.win) o.w++; if (!p.dev) { o.pv += t.pv; o.pn++; } }));
  r.slots = Object.values(slotT).sort((a, b) => a.key.localeCompare(b.key)).map(o => Object.assign(o, { wr: o.w / o.n, pvA: o.pn ? o.pv / o.pn : null }));
  // rythme : score moyen par manche, boule de neige
  r.pace = Array.from({ length: 8 }, (_, k) => ({ k: k + 1, all: avg(PS, p => (p.g.hist[k] || [])[p.i] || 0), win: avg(W, p => (p.g.hist[k] || [])[p.i] || 0), lose: avg(LoS, p => (p.g.hist[k] || [])[p.i] || 0) }));
  let lead = 0, leadW = 0; G.forEach(g => { const h = g.hist[3]; if (!h) return; const mx = Math.max(...h); if (h.filter(v => v === mx).length !== 1) return; lead++; const wi = g.players.findIndex(p => p.win); if (wi >= 0 && h[wi] === mx) leadW++; });
  r.snow = { lead, leadW: pct(leadW, lead), comeback: lead ? 100 - pct(leadW, lead) : 0, margin: [[0, 5], [6, 15], [16, 30], [31, 999]].map(([a, b]) => ({ a, b, p: pct(margins.filter(m => m >= a && m <= b).length, margins.length) })) };
  // cartes
  const C = {}; P.forEach(p => { const seen = new Set(); p.takes.forEach(t => { const c = C[t.id] || (C[t.id] = { id: t.id, players: 0, wins: 0, takes: 0, pv: 0, round: 0, dir: { L: 0, R: 0, U: 0, D: 0 }, horus: 0, pn: 0 }); c.takes++; if (!p.dev) { c.pv += t.pv; c.pn++; } c.round += t.round; c.dir[t.side]++; if (t.horus) c.horus++; if (!seen.has(t.id)) { seen.add(t.id); c.players++; if (p.win) c.wins++; } }); });
  r.cards = Object.values(C).map(c => Object.assign(c, { rate: c.players / P.length, wr: c.wins / c.players, delta: c.wins / c.players - r.baseWin, pvA: c.pn ? c.pv / c.pn : 0, roundA: c.round / c.takes }));
  // humains
  const H = load().filter(g => !g.sim).map(g => g.players.find(p => p.human)).filter(Boolean);
  r.me = { n: H.length, w: H.filter(p => p.win).length, best: H.filter(p => !p.dev).reduce((m, p) => Math.max(m, p.total), 0), avg: avg(H.filter(p => !p.dev), p => p.total), dev: H.filter(p => p.dev).length };
  return r;
}

/* ---------- affichage ---------- */
let filt = { src: "all", n: "all", set: "all", lvl: "all", sort: "wr", minG: 10 }, simN = 50, simP = "mix", confirmClear = false, msg = "";
const seg = (key, opts) => `<div class="sseg">${opts.map(([v, l]) => `<button type="button" data-f="${key}" data-v="${v}" aria-pressed="${String(filt[key]) === String(v)}">${l}</button>`).join("")}</div>`;
const DIRL = () => ({ L: L("◀ Gauche", "◀ Left"), R: L("Droite ▶", "Right ▶"), U: L("▲ Haut", "▲ Top"), D: L("▼ Bas", "▼ Bottom") });
const th3 = () => `<th>${L("Tous", "All")}</th><th>${L("Gagnants", "Winners")}</th><th>${L("Perdants", "Losers")}</th>`;
const row3 = (label, o) => `<tr><td>${label}</td><td><b>${f1(o.all)}</b></td><td style="color:${wl(o.win, o.lose)}">${f1(o.win)}</td><td>${f1(o.lose)}</td></tr>`;
const wcell = (w, base, n) => w === null ? "—" : `<b style="color:${dcol(w - base)}">${Math.round(w * 100)}%</b>${n !== undefined ? ` <small>(${n})</small>` : ""}`;

function body(r) {
  const ic = U.ic, base = r.baseWin, DL = DIRL();
  const cards = r.cards.filter(c => c.players >= filt.minG).sort({ wr: (a, b) => b.wr - a.wr, rate: (a, b) => b.rate - a.rate, pv: (a, b) => b.pvA - a.pvA, id: (a, b) => a.id - b.id }[filt.sort]);
  const maxRate = Math.max(0.01, ...cards.map(c => c.rate));
  const charImg = c => { const ch = D.ALL_CHARS().find(x => x.id === c); return `<img class="sthumb" src="assets/${ch.img || "c" + c}.jpg" alt="">`; };
  return `
  <div class="sgrid">
    <div class="scard"><b>${r.games}</b><span>${L("parties", "games")}</span></div>
    <div class="scard"><b>${f1(r.over.avg)}</b><span>${L("PV moyens par joueur", "average VP per player")}</span></div>
    <div class="scard"><b>${f1(r.over.win)}</b><span>${L("PV moyens du gagnant", "winner's average VP")}</span></div>
    <div class="scard"><b>${f1(r.over.margin)}</b><span>${L("PV d'écart entre le 1er et le 2e", "VP gap between 1st and 2nd")}</span></div>
    <div class="scard ${r.over.dev > 15 ? "hot" : ""}"><b>${r.over.dev}%</b><span>${L("des joueurs dévorés par Ammout", "of players devoured by Ammit")}</span></div>
    <div class="scard"><b>${r.over.bal}%</b><span>${L("des joueurs parfaitement équilibrés", "of players perfectly balanced")}</span></div>
    <div class="scard"><b>${f1(r.over.deck)}</b><span>${L("cartes restant dans la pioche", "cards left in the deck")}</span></div>
  </div>
  <p class="snote">${L("Référence : taux de victoire attendu si tout est équilibré", "Reference: expected win rate if everything is balanced")} = <b>${Math.round(base * 100)}%</b>. ${L("En vert au-dessus, en rouge en dessous.", "Green above, red below.")} ${L("Les joueurs dévorés sont éliminés : ils comptent dans « dévorés » mais sont exclus de toutes les moyennes de PV.", "Devoured players are eliminated: they count as “devoured” but are excluded from all VP averages.")}${r.noWinner ? ` ${L("Parties où tout le monde a été dévoré", "Games where everyone was devoured")} : ${r.noWinner}%.` : ""}${r.shared ? ` ${L("Victoires partagées", "Shared victories")} : ${r.shared}%.` : ""}</p>

  <h3>${L("Par nombre de joueurs", "By player count")}</h3>
  <table class="stab"><tr><th>${L("Joueurs", "Players")}</th><th>${L("Parties", "Games")}</th><th>${L("PV moyens", "Average VP")}</th><th>${L("PV du gagnant", "Winner VP")}</th></tr>
  ${r.over.byN.filter(x => x.games).map(x => `<tr><td><b>${x.n}</b></td><td>${x.games}</td><td>${f1(x.avg)}</td><td>${f1(x.win)}</td></tr>`).join("")}</table>

  <h3>${L("Place de départ", "Starting seat")}</h3>
  <table class="stab"><tr><th>${L("Place au 1er tour", "Seat in round 1")}</th><th>${L("Victoires", "Wins")}</th><th>${L("Attendu", "Expected")}</th><th>${L("PV moyens", "Average VP")}</th><th>${L("Dévorés", "Devoured")}</th></tr>
  ${r.seats.map(s => `<tr><td><b>${s.s + 1}${L(s.s ? "e" : "er", ["st", "nd", "rd", "th", "th"][s.s])}</b></td><td>${bar(s.w, 1, "#2f62c4")} ${wcell(s.w, s.exp, s.n)}</td><td>${Math.round(s.exp * 100)}%</td><td>${f1(s.avg)}</td><td>${s.dev}%</td></tr>`).join("")}</table>

  <h3>${L("Personnages de départ", "Starting characters")}</h3>
  <table class="stab"><tr><th></th><th>${L("Bandeaux", "Banners")}</th><th>${L("Victoires", "Wins")}</th><th>${L("PV moyens", "Average VP")}</th><th>${L("PV du Personnage", "Character VP")}</th><th>${L("Dévorés", "Devoured")}</th><th>${L("Équilibrés", "Balanced")}</th></tr>
  ${r.chars.map(c => { const ch = D.ALL_CHARS().find(x => x.id === c.c); return `<tr><td>${charImg(c.c)} <b>${esc(U.charLabel(ch))}</b><br><small>${esc(U.charBonus ? U.charBonus(ch) : "")}</small></td><td>${ch.L.filter(k => k !== "SC").map(k => ic(k)).join("")} | ${ch.R.filter(k => k !== "SC").map(k => ic(k)).join("")}</td><td>${wcell(c.w, c.exp, c.n)}</td><td>${f1(c.avg)}</td><td>${f1(c.chr)}</td><td>${c.dev}%</td><td>${c.bal}%</td></tr>`; }).join("")}</table>

  <h3>${L("D'où viennent les points", "Where points come from")}</h3>
  <table class="stab"><tr><th></th>${th3()}</tr>${r.comp.map(c => row3(c.k === "total" ? `<b>${c.l}</b>` : c.l, c)).join("")}</table>

  <h3>${L("Jugement d'Osiris", "Judgment of Osiris")}</h3>
  <table class="stab"><tr><th>${L("Écart des cœurs", "Heart gap")}</th><th>${L("Joueurs", "Players")}</th><th>${L("Victoires", "Wins")}</th><th>${L("PV moyens", "Average VP")}</th></tr>
  ${r.judge.map(j => `<tr><td><b>${j.d === 3 ? "3+ · " + L("dévoré", "devoured") : j.d === 0 ? "0 · " + L("équilibré", "balanced") : j.d}</b></td><td>${bar(j.p, 100, j.d === 3 ? "#c0392b" : j.d === 0 ? "var(--turq)" : "#c9a45c")} ${j.p}%</td><td>${wcell(j.w, base, j.n)}</td><td>${j.d === 3 ? "—" : f1(j.avg)}</td></tr>`).join("")}</table>
  <p class="snote">${L("Moyennes par joueur", "Per-player averages")} : ${ic("CN")} ${f1(r.hearts.CN)} · ${ic("CB")} ${f1(r.hearts.CB)} · ${ic("BAL")} ${f1(r.hearts.BAL)} (${L("gagnants", "winners")} ${f1(r.hearts.balW)}).</p>

  <h3>${L("Directions de pose", "Placement directions")}</h3>
  <table class="stab"><tr><th></th><th>${L("Part des poses", "Share of placements")}</th><th>${L("Cartes / joueur", "Cards / player")}</th><th>${L("Gagnants", "Winners")}</th><th>${L("Perdants", "Losers")}</th><th>${L("PV moyens d'une carte", "Avg VP per card")}</th></tr>
  ${r.dirs.map(d => `<tr><td><b>${DL[d.d]}</b></td><td>${bar(d.share, 100, "#7a4fa0")} ${d.share}%</td><td><b>${f1(d.all)}</b></td><td style="color:${wl(d.win, d.lose)}">${f1(d.win)}</td><td>${f1(d.lose)}</td><td>${f1(d.pv)}</td></tr>`).join("")}</table>
  <p class="snote">${L("« PV moyens d'une carte » : points rapportés en fin de partie par l'effet de scoring des cartes posées dans cette direction (0 en haut, où le scoring est caché).", "“Avg VP per card”: end-game points from the scoring effect of cards placed in that direction (0 on top, where scoring is hidden).")}</p>

  <h3>${L("Économie des scarabées (par joueur et par partie)", "Scarab economy (per player per game)")}</h3>
  <table class="stab"><tr><th></th>${th3()}</tr>${r.eco.map(e => row3(`${ic("SC")} ${e.g ? "+ " : e.k === "left" || e.k === "free" ? "" : "− "}${e.l}`, e)).join("")}</table>
  <p class="snote">${L("Chaque joueur commence avec 1 scarabée. Chaque scarabée restant rapporte 2 PV en fin de partie.", "Each player starts with 1 scarab. Each remaining scarab is worth 2 VP at game end.")}</p>

  <h4>${L("Scarabées restants en fin de partie : répartition", "Scarabs left at game end: distribution")}</h4>
  <table class="stab"><tr><th>${ic("SC")}</th><th>${L("Joueurs", "Players")}</th><th>${L("Victoires", "Wins")}</th><th>${L("PV moyens", "Average VP")}</th></tr>
  ${r.scDist.map(d => `<tr><td><b>${d.k < 5 ? d.k : "5+"}</b></td><td>${bar(d.p, 100, "var(--turq)")} ${d.p}%</td><td>${d.n ? wcell(d.w, base, d.n) : "—"}</td><td>${f1(d.avg)}</td></tr>`).join("")}</table>
  <p class="snote">${L("Maximum observé", "Highest observed")} : ${r.scMax}.</p>
  <h3>${L("Ankh, Dévotion et ordre du tour", "Ankh, Devotion and turn order")}</h3>
  <table class="stab"><tr><th></th>${th3()}</tr>${r.gods.map(g => row3(g.l, g)).join("")}</table>

  <h3>${L("Gardiens", "Guardians")}</h3>
  <table class="stab"><tr><th></th><th>${L("Condition", "Requirement")}</th><th>${L("En jeu", "In play")}</th><th>${L("Revendiqué", "Claimed")}</th><th>${L("Joueurs par Gardien", "Players per Guardian")}</th><th>${L("Manche", "Round")}</th><th>${L("Scarabées payés", "Scarabs paid")}</th><th>${L("Victoires du preneur", "Claimer wins")}</th></tr>
  ${r.guards.map(g => `<tr><td><img class="sthumb g" src="assets/g${g.gd.id}a.jpg?v=79" alt=""> ${esc(g.gd.name)}</td><td>${g.gd.req.map(([k, n]) => n + " " + ic(k)).join(" + ")} · ${g.gd.pv.join("/")} PV</td><td>${g.present}%</td><td>${bar(g.claimed, 100, "#e3a21a")} ${g.claimed}%</td><td>${f1(g.per)}</td><td>${f1(g.round)}</td><td>${f1(g.cost)}</td><td>${wcell(g.w, base)}</td></tr>`).join("")}</table>
  <p class="snote">${L("Gardiens revendiqués par joueur", "Guardians claimed per player")} : <b>${f1(r.guardPer)}</b> (${L("gagnants", "winners")} ${f1(r.guardW)}, ${L("perdants", "losers")} ${f1(r.guardL)}). ${L("« Revendiqué » : part des parties où ce Gardien était en jeu.", "“Claimed”: share of games where this Guardian was in play.")}</p>

  <h3>${L("Emplacements de la rivière", "River slots")}</h3>
  <table class="stab"><tr><th>${L("Plateau · emplacement", "Board · slot")}</th><th>${L("Coût", "Cost")}</th><th>${L("Cartes prises", "Cards taken")}</th><th>${L("Victoires", "Wins")}</th><th>${L("PV moyens de la carte", "Card avg VP")}</th></tr>
  ${r.slots.map(o => `<tr><td>${o.key[0] === "B" ? "2–3 p." : "4–5 p."} · ${+o.key.slice(1) + 1}</td><td>${o.cost ? Array(o.cost).fill(ic("SC")).join("") : L("gratuit", "free")}</td><td>${o.n}</td><td>${wcell(o.wr, base)}</td><td>${f1(o.pvA)}</td></tr>`).join("")}</table>

  <h3>${L("Rythme et effet boule de neige", "Pace and snowball effect")}</h3>
  <table class="stab"><tr><th>${L("Score après la manche", "Score after round")}</th>${th3()}</tr>${r.pace.map(p => row3(`<b>${p.k}</b>`, p)).join("")}</table>
  <div class="sgrid"><div class="scard"><b>${r.snow.leadW}%</b><span>${L("des parties gagnées par le joueur seul en tête après la manche 4", "of games won by the sole leader after round 4")}</span></div>
    <div class="scard"><b>${r.snow.comeback}%</b><span>${L("de remontées (le leader de mi-partie ne gagne pas)", "comebacks (the mid-game leader doesn't win)")}</span></div></div>
  <table class="stab"><tr><th>${L("Écart final 1er – 2e", "Final gap 1st – 2nd")}</th><th></th></tr>${r.snow.margin.map(m => `<tr><td>${m.b > 900 ? m.a + "+" : m.a + "–" + m.b} PV</td><td>${bar(m.p, 100, "#7a4fa0")} ${m.p}%</td></tr>`).join("")}</table>
  <p class="snote">${L("Le score par manche est un score provisoire (comme si la partie s'arrêtait là, Jugement compris).", "The per-round score is provisional (as if the game ended then, Judgment included).")}</p>

  <h3>${L("Cartes Vie", "Life cards")}</h3>
  <div class="sfilters"><span>${L("Trier par", "Sort by")} :</span>${seg("sort", [["wr", L("Victoires", "Wins")], ["rate", L("Popularité", "Popularity")], ["pv", L("PV produits", "VP produced")], ["id", "N°"]])}
   <span>${L("Min. joueurs", "Min. players")} :</span>${seg("minG", [[1, "1"], [10, "10"], [30, "30"], [100, "100"]])}</div>
  <div class="scroll"><table class="stab cardsT"><tr><th>${L("Carte", "Card")}</th><th>${L("Prise par", "Taken by")}</th><th>${L("Victoires", "Wins")}</th><th>${L("Écart", "Gap")}</th><th>${L("PV produits", "VP produced")}</th><th>${L("Direction choisie", "Direction chosen")}</th><th>${L("Manche", "Round")}</th></tr>
  ${cards.map(c => { const tot = c.dir.L + c.dir.R + c.dir.U + c.dir.D; return `<tr><td><div class="cthumb"><img class="cimg" src="assets/cards/c${c.id}.jpg?v=47" alt="${c.id}" loading="lazy"><b>${c.id}</b></div></td><td>${bar(c.rate, maxRate, "#4a7fb5")} ${Math.round(c.rate * 100)}% <small>(${c.players})</small></td><td>${wcell(c.wr, base)}</td><td style="color:${dcol(c.delta)}">${c.delta > 0 ? "+" : ""}${Math.round(c.delta * 100)}</td><td><b>${f1(c.pvA)}</b></td>
    <td><span class="dirbar">${["L", "R", "U", "D"].map(d => c.dir[d] ? `<i class="d${d}" style="width:${100 * c.dir[d] / tot}%" title="${DL[d]} ${pct(c.dir[d], tot)}%"></i>` : "").join("")}</span><small>${["L", "R", "U", "D"].filter(d => c.dir[d]).map(d => DL[d].replace(/[^▲▼◀▶]/g, "") + pct(c.dir[d], tot)).join(" ")}</small></td><td>${f1(c.roundA)}</td></tr>`; }).join("")}</table></div>
  <p class="snote">${L("« Prise par » : part des joueurs ayant posé la carte. « Victoires » : taux de victoire de ces joueurs ; « Écart » : en points de % par rapport à la référence. « PV produits » : points rapportés en moyenne par son scoring. Une carte peut gagner souvent parce qu'elle arrive chez un joueur déjà en tête : à lire comme une tendance.", "“Taken by”: share of players who placed the card. “Wins”: win rate of those players; “Gap”: in % points vs the reference. “VP produced”: average points from its scoring. A card may win often because it lands with a player already ahead: read it as a trend.")}</p>`;
}

/* ---------- Rapport V8 (simulations hors ligne) ---------- */
function reportHTML() {
  const R = window.DUAT_REPORT; if (!R) return `<div class="sempty">${L("Rapport indisponible.", "Report unavailable.")}</div>`;
  const P = v => Math.round(v * 1000) / 10 + "%", ic = U.ic;
  const cname = id => { const c = D.CHARS.find(x => x.id === id); return c ? c.name : "#" + id; };
  const wcol = (w, b) => w - b > 0.03 ? "#2e8b3e" : w - b < -0.03 ? "#c0392b" : "";
  const one = r => { const b = 1 / r.n, ord = ["1er", "2e", "3e", "4e", "5e"];
    const life = r.life.slice().sort((x, y) => y.wr - x.wr);
    return `<section class="rsec"><h3>${r.n} ${L("joueurs", "players")} · ${r.games.toLocaleString("fr-FR")} ${L("parties", "games")}</h3>
    <div class="statgrid">
      <div class="stat"><b>${f1(r.score)}</b>${L("PV moyens / joueur", "avg VP / player")}</div>
      <div class="stat"><b>${f1(r.winScore)}</b>${L("PV du gagnant", "winner VP")}</div>
      <div class="stat"><b>${f1(r.sc.spent)}</b>${L("Scarabées dépensés / joueur", "scarabs spent / player")}</div>
      <div class="stat"><b>${f1(r.bal.pv)}</b>${L("PV de Balance / joueur", "Balance VP / player")}</div>
      <div class="stat"><b>${f1(r.gd.tot)}</b>${L("Gardiens revendiqués / joueur", "Guardians claimed / player")}</div></div>
    <h4>${L("Victoires selon l'ordre de départ", "Wins by starting order")}</h4>
    <table class="stab"><tr><th>${L("Place au 1er tour", "Seat in round 1")}</th><th>${L("Victoires", "Wins")}</th><th>${L("Attendu", "Expected")}</th></tr>
      ${r.seat.map((w, k) => `<tr><td>${ord[k]}</td><td><b style="color:${wcol(w, b)}">${P(w)}</b></td><td>${P(b)}</td></tr>`).join("")}</table>
    <h4>${L("Scarabées (moyenne par joueur)", "Scarabs (average per player)")}</h4>
    <table class="stab"><tr><th></th><th>${L("Nombre", "Count")}</th></tr>
      <tr><td>${L("Au départ (ordre + personnage)", "At start (seat + character)")}</td><td>${f1(r.sc.start)}</td></tr>
      <tr><td>${L("Gagnés (symboles des cartes + rivière)", "Gained (card symbols + river)")}</td><td>${f1(r.sc.gain)}</td></tr>
      <tr><td><b>${L("Utilisés", "Used")}</b></td><td><b>${f1(r.sc.spent)}</b></td></tr>
      <tr><td>&nbsp;· ${L("pour prendre les cartes", "to take cards")}</td><td>${f1(r.sc.card)}</td></tr>
      <tr><td>&nbsp;· ${L("pour changer de direction", "to change direction")}</td><td>${f1(r.sc.dir)}</td></tr>
      <tr><td>&nbsp;· ${L("pour les Gardiens", "for Guardians")}</td><td>${f1(r.sc.guard)}</td></tr>
      <tr><td>${L("dont payés avec un marqueur Gardien", "of which paid with a Guardian marker")}</td><td>${f1(r.sc.mk)}</td></tr>
      <tr><td>${L("Restants en fin de partie (1 PV chacun)", "Left at game end (1 VP each)")}</td><td>${f1(r.sc.left)}</td></tr></table>
    <h4>${L("Balance et équilibre du cœur", "Balance and heart balance")}</h4>
    <table class="stab"><tr><th>${L("Écart de cœurs en fin de partie", "Heart gap at game end")}</th><th>${L("Joueurs", "Players")}</th><th>${L("Gagnants", "Winners")}</th></tr>
      ${["0", "1", "2", L("3+ (dévoré)", "3+ (devoured)")].map((l, k) => `<tr><td>${l}</td><td>${P(r.bal.diff[k])}</td><td>${P(r.bal.diffW[k])}</td></tr>`).join("")}</table>
    ${r.bal.nb ? `<table class="stab"><tr><th>${L("Balances ⚖ visibles en fin de partie", "Visible Balances ⚖ at game end")}</th><th>${L("Joueurs", "Players")}</th><th>${L("Gagnants", "Winners")}</th></tr>
      ${r.bal.nb.map((v, k) => `<tr><td>${k === 5 ? "5+" : k}</td><td>${P(v)}</td><td>${P(r.bal.nbW[k])}</td></tr>`).join("")}</table>` : ""}
    <p class="snote">${L("PV de Balance", "Balance VP")} : <b>${f1(r.bal.pv)}</b> ${L("par joueur", "per player")} (${L("gagnants", "winners")} ${f1(r.bal.pvW)}) · ${L("icônes ⚖ visibles", "visible ⚖ icons")} : ${f1(r.bal.nbal)} ${L("par joueur", "per player")}.</p>
    <h4>${L("Gardiens", "Guardians")}</h4>
    <p class="snote">${L("Revendiqués par joueur", "Claimed per player")} : <b>${f1(r.gd.tot)}</b> — ${L("en 1re place", "1st place")} ${f1(r.gd.first)}, ${L("en 2e place", "2nd place")} ${f1(r.gd.second)} · ${L("gagnants", "winners")} ${f1(r.gd.totW)} · ${f1(r.gd.pv)} PV ${L("par joueur", "per player")}.</p>
    <p class="snote">${L("Origine des PV (par joueur)", "Where VP come from (per player)")} : ${L("cartes", "cards")} ${f1(r.parts.cards)} · ${L("personnage", "character")} ${f1(r.parts.chr)} · Balance ${f1(r.parts.bal)} · ${L("Gardiens", "Guardians")} ${f1(r.parts.guard)} · ${L("scarabées", "scarabs")} ${f1(r.parts.scar)}.</p>
    <p class="snote">${L("Cartes Dévotion posées par joueur", "Devotion cards placed per player")} : <b>${f1(r.dev)}</b> — ${L("elles ne rapportent aucun PV directement : leurs icônes comptent pour les scorings des cartes Vie, des Personnages, des Gardiens et de la Balance.", "they score no VP themselves: their icons count for Life card, Character, Guardian and Balance scorings.")}</p>
    <h4>${L("Personnages", "Characters")}</h4>
    <table class="stab"><tr><th>${L("Personnage", "Character")}</th><th>${L("Parties", "Games")}</th><th>${L("Victoires", "Wins")}</th><th>${L("PV du personnage", "Character VP")}</th><th>${L("Score moyen", "Avg score")}</th></tr>
      ${r.chr.slice().sort((x, y) => y.wr - x.wr).map(c => `<tr><td><img class="sthumb" src="assets/p${String(c.id).padStart(2, "0")}.jpg?v=99" alt=""> ${c.id}. ${esc(cname(c.id))}</td><td>${c.g}</td><td><b style="color:${wcol(c.wr, b)}">${P(c.wr)}</b></td><td>${f1(c.pv)}</td><td>${f1(c.score)}</td></tr>`).join("")}</table>
    <h4>${L("Cartes Vie", "Life cards")}</h4>
    <table class="stab cardsT"><tr><th>${L("Carte", "Card")}</th><th>${L("Jouée (parties)", "Played (games)")}</th><th>${L("Victoires quand jouée", "Wins when played")}</th><th>${L("PV produits", "VP produced")}</th><th>${L("Manche", "Round")}</th><th>◀ / ▶ / ▲ / ▼</th></tr>
      ${life.map(c => `<tr><td><div class="cthumb"><img class="cimg" src="assets/cards/c${c.id}.jpg?v=99" alt="${c.id}" loading="lazy"><b>${c.id}</b></div></td><td>${P(c.take)}</td><td><b style="color:${wcol(c.wr, b)}">${P(c.wr)}</b></td><td>${f1(c.pv)}</td><td>${f1(c.round)}</td><td><small>${["L", "R", "U", "D"].map(d => Math.round(100 * c.sides[d])).join(" / ")} %</small></td></tr>`).join("")}</table>
    ${r.dv ? `<h4>${L("Cartes Dévotion", "Devotion cards")}</h4>
    <table class="stab cardsT"><tr><th>${L("Carte", "Card")}</th><th>${L("Posée (parties)", "Placed (games)")}</th><th>${L("Victoires quand posée", "Wins when placed")}</th><th>${L("PV produits", "VP produced")}</th><th>◀ / ▶ / ▲ / ▼</th></tr>
      ${r.dv.slice().sort((x, y) => y.wr - x.wr).map(c => `<tr><td><div class="cthumb"><img class="cimg" src="assets/cards/d${c.id}.jpg?v=99" alt="${c.id - 100}" loading="lazy"><b>${c.id - 100}</b></div></td><td>${P(c.g / r.games)}</td><td><b style="color:${wcol(c.wr, b)}">${P(c.wr)}</b></td><td>${f1(c.pv)}</td><td><small>${["L", "R", "U", "D"].map(d => Math.round(100 * c.sides[d])).join(" / ")} %</small></td></tr>`).join("")}</table>` : ""}</section>`; };
  return `<div class="simbox"><b>${L("Rapport", "Report")} ${R.version} · ${R.date}</b> <span class="simhint">${L("Toutes les IA jouent au mieux (règles entraînées) et cherchent à bloquer leurs adversaires : elles prennent plus volontiers la carte qui servirait le plus à un adversaire, surtout au meneur.", "All AIs play their best (trained rules) and try to block opponents: they favour taking the card that would help an opponent most, especially the leader.")}</span>
    <button type="button" data-view="stats">${L("◀ Retour aux statistiques", "◀ Back to statistics")}</button><a class="seclink" href="https://stfrantic82.github.io/Duat/print/duat-rapport-${R.version.toLowerCase()}.pdf?v=${R.date.replace(/\//g, "")}" target="_blank" rel="noopener">📄 ${L("Rapport complet (PDF)", "Full report (PDF)")}</a> <button type="button" data-act="pdf">${L("Exporter cette page", "Export this page")}</button> <span class="simprog" id="pdfMsg"></span></div>
    <p class="snote">${L("« Victoires » : part des parties gagnées (victoire partagée comptée en fraction). Référence équilibrée : 50 % à 2 joueurs, 25 % à 4. En vert : au moins 3 points au-dessus ; en rouge : 3 points en dessous. « Jouée » : part des parties où un joueur a posé la carte. Cliquez sur un en-tête pour trier.", "“Wins”: share of games won (shared wins count as a fraction). Balanced reference: 50% at 2 players, 25% at 4. Green: at least 3 points above; red: 3 points below. “Played”: share of games where a player placed the card. Click a header to sort.")}</p>
    <div class="rcols">${R.r.map(one).join("")}</div>`;
}
/* ---------- Export PDF de l'onglet ---------- */
const loadJS = src => new Promise((ok, ko) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
async function exportPDF() {
  const el = $("#statsBody"), m = $("#pdfMsg"), say = t => { const e = $("#pdfMsg"); if (e) e.textContent = t; };
  say(L("Préparation du PDF…", "Preparing PDF…"));
  try {
    await loadJS("vendor/html2canvas.min.js");
    await loadJS("vendor/jspdf.umd.min.js");
    el.classList.add("pdfmode");
    const PW = 820, SC = 2.2;
    // points de coupe possibles : bas de chaque ligne de tableau, titre ou paragraphe (pour ne pas couper une ligne en deux)
    const top0 = el.getBoundingClientRect().top;
    const cuts = [...el.querySelectorAll("tr, h3, h4, p, .statgrid, .simbox, section")].map(n => Math.round((n.getBoundingClientRect().bottom - top0) * SC)).sort((x, y) => x - y);
    const heads = [...el.querySelectorAll("h3, h4")].map(n => Math.round((n.getBoundingClientRect().top - top0) * SC));
    const cv = await window.html2canvas(el, { scale: SC, backgroundColor: "#ffffff", useCORS: true, windowWidth: PW, ignoreElements: n => n.classList && (n.classList.contains("noprint") || n.tagName === "BUTTON" || n.tagName === "INPUT") });
    el.classList.remove("pdfmode");
    const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "a4" }), W = 190, pageH = 272, pxPerMm = cv.width / W, maxH = Math.floor(pageH * pxPerMm);
    let y = 0, k = 0;
    while (y < cv.height - 2) {
      let end = Math.min(cv.height, y + maxH);
      if (end < cv.height) {
        const ok = cuts.filter(c => c > y + maxH * 0.5 && c <= end); if (ok.length) end = ok[ok.length - 1];
        const h = heads.filter(c => c > y + maxH * 0.5 && c < end && end - c < 160 * SC); if (h.length) end = h[0] - 4; // pas de titre orphelin en bas de page
      }
      const c = document.createElement("canvas"); c.width = cv.width; c.height = end - y;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(cv, 0, y, cv.width, c.height, 0, 0, cv.width, c.height);
      if (k) pdf.addPage();
      pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 10, 12, W, c.height / pxPerMm);
      pdf.setFontSize(8); pdf.setTextColor(60); pdf.text("Duat · " + (view === "report" ? L("Rapport ", "Report ") + ((window.DUAT_REPORT && DUAT_REPORT.version) || "") : L("Statistiques", "Statistics")) + " · " + (k + 1), 105, 291, { align: "center" });
      y = end; k++;
    }
    pdf.save(view === "report" ? "duat-rapport-" + ((window.DUAT_REPORT && DUAT_REPORT.version) || "v8").toLowerCase() + ".pdf" : "duat-statistiques.pdf"); say(L("PDF téléchargé", "PDF downloaded"));
  } catch (e) { el.classList.remove("pdfmode"); console.warn(e); say(L("Export direct impossible ici : utilisez la fenêtre d'impression (« Enregistrer en PDF »).", "Direct export not possible here: use the print window (“Save as PDF”).")); try { document.body.classList.add("printstats"); window.print(); } finally { document.body.classList.remove("printstats"); } }
}
let view = "stats";
// Tri des tableaux : clic sur un en-tête (2e clic = ordre inverse). L'état est gardé entre deux rendus.
const sortSt = {};
const cellVal = td => { const t = (td ? td.textContent : "").replace(/\u2212/g, "-").replace(/\s/g, ""); const m = t.match(/-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(",", ".")) : (t === "" || t === "—" || t === "-" ? null : t.toLowerCase()); };
function sortTable(tb, col, dir) {
  const rows = [...tb.rows].slice(1), body = tb.rows[0].parentNode;
  rows.sort((a, b) => { const x = cellVal(a.cells[col]), y = cellVal(b.cells[col]);
    if (x === null && y === null) return 0; if (x === null) return 1; if (y === null) return -1;
    const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
    return dir * c; }).forEach(r => body.appendChild(r));
  [...tb.rows[0].cells].forEach((th, i) => th.dataset.sdir = i === col ? (dir > 0 ? "asc" : "desc") : "");
}
function sortable(B) {
  B.querySelectorAll("table.stab").forEach((tb, ti) => {
    if (tb.rows.length < 3) return;
    const key = view + ":" + ti + ":" + tb.rows[0].textContent.slice(0, 40);
    [...tb.rows[0].cells].forEach((th, i) => { th.classList.add("sortable"); th.title = L("Cliquer pour trier", "Click to sort");
      th.onclick = () => { const st = sortSt[key]; const first = cellVal(tb.rows[1].cells[i]);
        const dir = st && st[0] === i ? -st[1] : (typeof first === "number" ? -1 : 1);
        sortSt[key] = [i, dir]; sortTable(tb, i, dir); }; });
    if (sortSt[key]) sortTable(tb, sortSt[key][0], sortSt[key][1]);
  });
}
function render() {
  const B = $("#statsBody"); if (!B) return;
  if (view === "train") { B.innerHTML = trainHTML(); sortable(B); return; }
  if (view === "report") { B.innerHTML = reportHTML(); sortable(B); return; }
  const r = compute(filt);
  const me = r.me || compute({ src: "all", n: "all" }).me || { n: 0 };
  const hdr = `<div class="simbox"><b>${L("Simuler des parties entre IA", "Simulate AI games")}</b>
     <label><input type="number" id="simN" min="1" max="5000" value="${simN}"> ${L("parties à", "games with")}</label>
     <div class="sseg">${[["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["mix", L("2 à 5", "2 to 5")]].map(([v, l]) => `<button type="button" data-sp="${v}" aria-pressed="${simP === v}">${l}</button>`).join("")}</div> ${L("joueurs", "players")}
     <span class="simset">${L("IA", "AI")} <span class="sseg">${[[1, L("Facile", "Easy")], [2, L("Avancé", "Advanced")], [3, L("Expert", "Expert")]].map(([v, l]) => `<button type="button" data-sl="${v}" aria-pressed="${simL === v}">${l}</button>`).join("")}</span> <span class="simhint">· ${simL === 1 ? L("instantané", "instant") : simL === 2 ? L("environ 1 s par partie", "about 1 s per game") : L("plusieurs secondes par partie", "several seconds per game")}</span></span>
     <button type="button" class="primary" id="simGo" ${running || training ? "disabled" : ""}>${L("Lancer", "Run")}</button><button type="button" id="simStop" ${running ? "" : "disabled"}>${L("Arrêter", "Stop")}</button>
     <span class="simprog" id="simProg">${msg}</span>
     <button type="button" data-view="report" class="primary">📊 ${L("Rapport", "Report")} ${window.DUAT_REPORT ? DUAT_REPORT.version : ""} (20 000 ${L("parties", "games")})</button><button type="button" data-act="pdf">📄 ${L("Exporter en PDF", "Export as PDF")}</button><span class="simprog" id="pdfMsg"></span>
     <button type="button" data-act="clear" class="clearTop ${confirmClear ? "danger" : ""}">${confirmClear ? L("Confirmer l'effacement", "Confirm reset") : "🗑 " + L("Effacer les statistiques", "Reset statistics")}</button></div>
   ${me && me.n ? `<p class="snote">${L("Vos parties", "Your games")} : <b>${me.n}</b> · ${L("victoires", "wins")} <b>${me.w}</b> (${pct(me.w, me.n)}%) · ${L("meilleur score", "best score")} <b>${me.best}</b> · ${L("moyenne", "average")} <b>${f1(me.avg)}</b> · ${L("dévoré", "devoured")} ${me.dev}×</p>` : ""}
   <div class="sfilters"><span>${L("Parties", "Games")} :</span>${seg("src", [["all", L("Toutes", "All")], ["human", L("Avec vous", "With you")], ["sim", L("Simulations IA", "AI simulations")]])}
   <span>${L("Joueurs", "Players")} :</span>${seg("n", [["all", L("Tous", "All")], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]])}

   <span>${L("Niveau des IA", "AI level")} :</span>${seg("lvl", [["all", L("Tous", "All")], ["1", L("Facile", "Easy")], ["2", L("Avancé", "Advanced")], ["3", L("Expert", "Expert")]])}</div>`;
  B.innerHTML = hdr + (r.games ? body(r) : `<div class="sempty">${L("Aucune partie enregistrée pour ces filtres. Jouez une partie ou lancez des simulations ci-dessus.", "No games recorded for these filters. Play a game or run simulations above.")}</div>`) +
    `<div class="sfoot"><button type="button" id="statsCopy">${L("Copier les données (JSON)", "Copy data (JSON)")}</button><button type="button" data-act="clear" class="${confirmClear ? "danger" : ""}">${confirmClear ? L("Confirmer l'effacement", "Confirm reset") : L("Effacer", "Reset")}</button></div>
     <p class="snote">${L("Chaque partie terminée sur cet appareil est enregistrée dans ce navigateur (5 000 au maximum). Les simulations utilisent les IA du prototype : elles montrent des tendances, pas le jeu de vrais joueurs.", "Every game finished on this device is saved in this browser (5,000 max). Simulations use the prototype AIs: they show trends, not how real players play.")}</p>`;
  sortable(B);
}
function onClick(e) {
  const b = e.target.closest("button"); if (!b || !$("#statsBody") || !$("#statsBody").contains(b)) return;
  if (b.dataset.view) { view = b.dataset.view; render(); const B = $("#statsBody"); if (B && B.parentNode) B.parentNode.scrollTop = 0; return; }
  if (b.dataset.act === "pdf") { exportPDF(); return; }
  if (b.dataset.f) { const k = b.dataset.f; filt[k] = k === "minG" ? +b.dataset.v : b.dataset.v; confirmClear = false; render(); return; }
  if (b.dataset.sp) { simP = b.dataset.sp; render(); return; }
  if (b.dataset.sl) { simL = +b.dataset.sl; render(); return; }
  if (b.id === "simGo") {
    simN = Math.max(1, Math.min(5000, +$("#simN").value || 100)); msg = L("Démarrage…", "Starting…"); if (filt.lvl !== "all") filt.lvl = String(simL); if (filt.src === "human") filt.src = "all"; render();
    simulate(simN, simP, (k, n, done) => { msg = done ? L("Terminé", "Done") + ` · ${n}` : `${k} / ${n}`; if (done) render(); else { const el = $("#simProg"); if (el) el.innerHTML = `${bar(k, n)} ${msg}`; } });
    setTimeout(render, 30); return;
  }
  if (b.id === "simStop") { stopReq = true; return; }
  if (b.dataset.tp) { tP = b.dataset.tp; render(); return; }
  if (b.id === "tGo") {
    tGens = Math.max(1, Math.min(200, +$("#tGens").value || 10)); tPer = Math.max(20, Math.min(2000, +$("#tPer").value || 200)); tMsg = L("Démarrage…", "Starting…"); render();
    train(full => { if (full) render(); else { const el = $("#tProg"); if (el) el.textContent = tMsg; } }); setTimeout(render, 30); return;
  }
  if (b.id === "tStopB") { tStop = true; return; }
  if (b.id === "tReset") { tw = null; saveW(); D.setWeights(null, curSet()); tLog = []; tMsg = L("IA par défaut rétablie", "Default AI restored"); render(); return; }
  if (b.id === "tCopy") { const txt = JSON.stringify(D.getWeights(curSet())); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { tMsg = L("Réglages copiés", "Settings copied"); render(); }, () => { tMsg = L("Copie impossible ici", "Copy not possible here"); render(); }); return; }
  if (b.id === "statsCopy") { const txt = JSON.stringify(load()); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { msg = L("Données copiées", "Data copied"); render(); }, () => { msg = L("Copie impossible ici", "Copy not possible here"); render(); }); return; }
  if (b.dataset.act === "clear") { if (confirmClear) { S.clear(); confirmClear = false; msg = L("Statistiques effacées", "Statistics reset"); } else confirmClear = true; render(); return; }
}
document.addEventListener("click", onClick);
S.openTrain = () => { view = "train"; U.openSheet(`<div class="sheet-head"><h2>🧠 ${L("Entraînement de l'IA", "AI training")}</h2><button data-close>${L("Fermer", "Close")}</button></div><div id="statsBody"></div>`, "wide"); render(); };
S.open = () => { view = "stats"; confirmClear = false; U.openSheet(`<div class="sheet-head"><h2>${L("Statistiques", "Statistics")}</h2><button data-close>${L("Fermer", "Close")}</button></div><div id="statsBody"></div>`, "wide"); render(); };
S.render = render;
}
