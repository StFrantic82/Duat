{
const D = window.DUAT;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem("duat-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("duat-" + k, JSON.stringify(v)); } catch (e) { } } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const TITLES = { 1: "A Scribe's Life", 2: "A Craftsman's Life", 3: "A Farmer's Life", 4: "Weighing the Harvest", 5: "Funeral Vigil", 6: "Linen Wrappings", 7: "Offerings of First Fruits", 8: "Prayer to Horus", 9: "A Protective Eye", 10: "Prayer at Dawn", 11: "Incense for Ra", 12: "Offering to the Sun", 13: "Morning Hymn", 14: "The Grain Tithe", 15: "The Feather of Ma'at", 16: "Offering Grain to the Temple", 17: "Carving a Divine Statue", 18: "The House of Life", 19: "Festival of the Gods", 20: "Stolen Offerings", 21: "The Village Market", 22: "The Merchant's Bargain", 23: "The Harvest Festival", 24: "Sharing the First Harvest", 25: "Bread for the Departed", 26: "Bribing the Grain Official", 27: "Gilding a Falcon", 28: "The Rigged Workshop Ledger", 29: "Honest Weights", 30: "Weaving for the Temple", 31: "Teaching the Calendar", 32: "The Physician's Secret", 33: "Tending the Sick", 34: "The Writing Lesson", 35: "The Lying Scribe", 36: "Moving the Boundary Stone", 37: "The Quarrel", 38: "Freeing a Debtor", 39: "Clothing the Needy", 40: "Welcoming a Traveler", 41: "The Sun Barque Procession", 42: "The Temple Courtyard", 43: "Confession at the Shrine", 44: "The Overseer's Whip", 45: "The Great Harvest", 46: "Building a House", 47: "The Royal Workshops", 48: "Falsified Accounts", 49: "The House of Books", 50: "The Disputed Inheritance", 51: "The Tomb Robbers", 52: "Wedding Preparations", 53: "Feeding the Village" };
const HAS_ART = id => id <= 53 || id > 100;
const DEV_TITLE = "Going to the Temple";
const COLORS = ["#2f62c4", "#c0392b", "#14a08f", "#e3a21a", "#8e44ad"];
const BA = { "#2f62c4": "blue", "#c0392b": "red", "#14a08f": "teal", "#e3a21a": "gold", "#8e44ad": "purple" };
const ba = (p, cls = "dot") => `<img class="${cls}" src="assets/ba_${BA[p.color] || "red"}.png" alt="" title="${esc(p.name)}">`;
const BOTS = ["Néfertari", "Khâemouaset", "Mérytamon", "Sénedjem"];

/* ---------- textes ---------- */
const T = {
  fr: {
    tagline: "Guidez votre âme à travers les portes du Duat, gagnez la faveur des Gardiens… et présentez à Osiris un cœur en équilibre.",
    meta: "2 à 5 joueurs · 30 minutes · 8 manches", yourName: "Votre nom", players: "Joueurs", start: "Entrer dans le Duat",
    rules: "Règles", pnp: "Print & Play", rulesPdf: "📄 Règles (PDF)", cards: "Le matériel", stats: "Statistiques", tuto: "🎓 Tutoriel", train: "🧠 Entraîner l'IA", home: "Accueil", offer: "Cartes Vie disponibles", journal: "Journal de la partie",
    nhint: n => `Vous contre ${n - 1} adversaire${n > 2 ? "s" : ""} · plateau face ${n <= 3 ? "B" : "A"} · ${n <= 3 ? 4 : n === 4 ? 5 : 6} cartes Vie visibles`,
    round: (r) => r <= 7 ? `Manche ${r}/8` : "Manche 8/8 · Jugement", sideFree: "Direction libre", orient: { L: "Les Fautes", R: "Les Vertus", U: "Les Accomplissements", D: "La Spiritualité" }, impBy: n => `Direction imposée par ${n}`, youChoose: "Vous êtes le 1er joueur : choisissez la direction, elle sera imposée aux autres.", waitFirst: n => `${n} va choisir la direction de la manche…`, imposedTag: "imposée", sideImp: s => `Direction imposée : ${T.fr[s]}`,
    L: "◀ Gauche", R: "Droite ▶", U: "▲ Haut", D: "▼ Bas", subU: "sans scoring", subD: "scoring seul, sur tout le jeu", halfL: "Moitié gauche", halfR: "Moitié droite", adj: "changement de direction", opp: "direction opposée", free: "gratuit", impose: "vous imposez ce côté", change: "changer de côté",
    yourTurn: "<b>À vous !</b> Choisissez une carte Vie, puis le côté où la poser.", pickSide: "<b>Où la poser ?</b> Les icônes du côté choisi rejoignent votre tableau.",
    thinking: n => `${esc(n)} réfléchit…`, gate: k => `Porte en cours : on compte vos`, cost: "Coût", order: "Ordre du tour",
    you: "Vous", scarabs: "Scarabées", scRes: n => `${n} en réserve`, mkRes: n => `${n} marqueur${n > 1 ? "s" : ""}`, mkTip: "Marqueurs Gardien en réserve : pour revendiquer un Gardien, ou à dépenser comme 1 Scarabée (définitivement perdu).", payTitle: "Comment payer ?", paySub: "Un marqueur Gardien dépensé est perdu pour toute la partie.", payOpt: (s, m) => `${s} Scarabée${s > 1 ? "s" : ""}${m ? ` + ${m} marqueur${m > 1 ? "s" : ""} Gardien` : ""}`, payCancel: "Annuler", pvTip: "Points de victoire si la partie s\u2019arrêtait maintenant", pvIfPlaced: "Si vous la posez maintenant :", pvIfNote: "(effet sur votre score actuel ; hors coût en scarabées et cartes Dévotion)", pvHidden: "Posée en haut : son scoring est caché (0 PV).", pvNow: n => `Son scoring rapporte actuellement ${n} PV.`, gMiss: (n, k, have, need) => `Il vous manque ${n} symbole${n > 1 ? "s" : ""} ${k} (vous en avez ${have} sur ${need}). Chaque Scarabée dépensé remplace un symbole manquant.`, gOk: (k, need) => `Condition remplie : vous avez les ${need} symboles ${k}.`, gHidden: "Gardien face cachée : il sera révélé à la fin de sa manche (pendant la manche, son dos indique la ressource qui classe les joueurs).", gTaken: n => `Revendiqué par ${n}.`, gLater: "Revendicable une fois sa porte franchie.", canClaimTip: "Vous pouvez revendiquer ce Gardien à la fin de votre tour", scResTip: "Jetons Scarabée en réserve : pour payer cartes, changements de direction et Gardiens ; 1 PV chacun en fin de partie.", scSymTip: "Symboles Scarabée visibles sur vos cartes", guardians: "Gardiens", tokens: "Jetons Râ", hearts: "Cœurs", diff: d => `Écart ${d}`,
    balanced: "Équilibré", danger: "Ammout guette !", noCard: "—", deck: n => `Pioche : ${n}`,
    raTitle: "Râ vous accorde un jeton bonus", raSub: "Choisissez parmi les jetons restants.", raHalf: "Où poser ce jeton ?", raHalfSub: "Posé à gauche ou à droite de votre Personnage, il ne compte que pour cette moitié de votre jeu.",
    claimTitle: "Revendiquer un Gardien ?", claimSub: "Les Gardiens des portes déjà franchies peuvent être revendiqués. Chaque Scarabée dépensé remplace une icône manquante. Le 1er joueur gagne les PV hauts, les suivants les PV bas.",
    claimBtn: c => c ? `Revendiquer (${c} scarabée${c > 1 ? "s" : ""})` : "Revendiquer (gratuit)", pass: "Passer",
    endTitle: "Le Jugement d'Osiris", rank: "Rang", cardsPV: "Cartes", chrPV: "Personnage", balPV: "Balance", gPV: "Gardiens", scPV: "Scarabées", raPV: "Râ", total: "Total",
    devoured: "Dévoré par Ammout", eliminated: "éliminé de la partie", winYou: "Votre cœur est plus léger que la plume : vous rejoignez le Champ des Roseaux !", winOther: n => `${esc(n)} remporte la partie.`, shared: n => `Égalité parfaite (PV et cœurs) : victoire partagée entre ${esc(n)}.`, nobody: "Ammout a dévoré tout le monde…",
    again: "Rejouer", close: "Fermer", tLife: "Cartes Vie (53)", tGuard: "Gardiens (9)", tChar: "Personnages (10)", byAuthors: "Un jeu de", byPub: "Édité par", tRa: "Jetons Râ (7)", tGods: "Dieux (3)",
    statsT: "Vos statistiques", played: "Parties", wins: "Victoires", best: "Meilleur score", avg: "Score moyen", devs: "Dévoré", reset: "Effacer",
    anubis: "Anubis — gagnez 1 Scarabée par icône Anubis.", horus: "Horus — en fin de partie, 1/2/3/4/5+ symboles Horus rapportent 2/5/8/11/15 PV.", ra: "Râ — gagnez un jeton bonus (7 au total).",
    ankhInfo: "Ankh : quand une carte posée montre un Ankh, piochez autant de cartes Dévotion que d\u2019Ankh dans votre jeu ; gardez-en une et posez-la où vous voulez, même en bas sans symbole visible (gratuit).", scInfo: "Scarabée visible sur une carte posée : +1 Scarabée.",
    devTitle: n => `Dévotion : ${n} carte${n > 1 ? "s" : ""} piochée${n > 1 ? "s" : ""}`, devSub: "Gardez une carte Dévotion ; les autres retournent sous la pioche.", devSide: "Où poser cette carte Dévotion ?", devSideSub: "Gratuit, sans suivre la direction imposée.",
    tDev: "Dévotion (29)", gReq: "Exigences (les deux)", gPvs: (a, b) => `${a} PV pour le 1er joueur · ${b} PV pour les suivants`, gBack: "Dos : pilier (ordre du tour)", gFull: "Deux joueurs l\u2019ont déjà revendiqué.", gYours: "Vous l\u2019avez déjà revendiqué.",
    gMiss2: (n, det) => `Il vous manque ${n} symbole${n > 1 ? "s" : ""} (${det}). Chaque Scarabée dépensé remplace un symbole manquant.`, gOk2: "Exigences remplies.", gNext: pv => `Le prochain à le revendiquer gagne ${pv} PV.`,
    claimBtn2: (c, pv) => `${c ? `${c} scarabée${c > 1 ? "s" : ""}` : "Gratuit"} → +${pv} PV`,
    g: { R1: "Agriculture", R2: "Artisanat", R3: "Connaissance", CN: "Cœurs noirs", CB: "Cœurs blancs", D: "Dieux", SIDE: "Cartes d'un même côté", SC: "Symboles Scarabée", BAL: "Balance", SC2: "1 Scarabée + 2 PV", AK: "Ankh" },
    gNeed: (n, k) => `${n} × ${k} → 7 PV`, gNeutral: "Gardien neutre : sans récompense, il sert seulement à l\u2019ordre du tour.", gPillar: "Pendant sa manche, ce Gardien fixe ce que l'on compte sur le pilier (ordre du tour).",
    char: n => `Personnage ${n}`, charSet: "Personnages", aiLvl: "Niveau des IA", lvl1: "Facile", lvl2: "Avancé", lvl3: "Expert", lvlTip: "Facile : l\u2019IA applique ses règles apprises. Avancé et Expert : elle imagine en plus la fin de la partie pour chaque coup possible.", setClassic: "Classiques (5)", setNew: "Recommandés (6)", setNewNote: "Distribués au hasard, ordre du tour de la 1re manche tiré au hasard, scarabées de départ selon la place : 1, 2, 2, 2, 3.", charName: c => `${c.nh} cœur${c.nh > 1 ? "s" : ""} ${c.hearts === "CN" ? "noir" : "blanc"}${c.nh > 1 ? "s" : ""}`, cardN: n => `Carte Vie n°${n}`,
    log: {
      take: (p, e) => `${p} prend la carte n°${e.id}${e.cost ? ` (${e.cost} scarabée${e.cost > 1 ? "s" : ""})` : ""}${e.gain ? `, ramasse ${e.gain} scarabée${e.gain > 1 ? "s" : ""}` : ""}${e.sideCost ? ` et paie ${e.sideCost} pour changer de direction` : ""}.`,
      place: (p, e) => `${p} pose ${e.dev ? "une carte Dévotion" : `la carte n°${e.id}`} ${({ L: "à gauche", R: "à droite", U: "en haut", D: "en bas" })[e.side]}.`,
      dev: (p, e) => `${p} pioche ${e.n} carte${e.n > 1 ? "s" : ""} Dévotion grâce à l\u2019Ankh.`, anubis: p => `${p} gagne 1 scarabée grâce à Anubis.`, ra: (p, e) => `${p} reçoit le jeton Râ « ${T.fr.g[e.t] || e.t} »${D.HALF_TOKENS.includes(e.t) ? ` et le pose ${e.h === "L" ? "à gauche" : "à droite"}` : ""}.`, horus: p => `${p} complète une paire d'Horus et pioche une carte !`,
      claim: (p, e) => `${p} revendique le Gardien ${D.GUARDIANS[e.gid - 1].name} (+${e.pv} PV).`, soul: (p, e) => `${p} place son âme au niveau ${e.lvl}.`, round: (p, e) => `— Manche ${e.round} —`
    }
  },
  en: {
    tagline: "Guide your soul through the gates of the Duat, win the Guardians' favour… and bring Osiris a heart in perfect balance.",
    meta: "2–5 players · 30 minutes · 8 rounds", yourName: "Your name", players: "Players", start: "Enter the Duat",
    rules: "Rules", pnp: "Print & Play", rulesPdf: "📄 Rules (PDF)", cards: "Components", stats: "Statistics", tuto: "🎓 Tutorial", train: "🧠 Train the AI", home: "Home", offer: "Available Life cards", journal: "Game log",
    nhint: n => `You vs ${n - 1} opponent${n > 2 ? "s" : ""} · board side ${n <= 3 ? "B" : "A"} (${n <= 3 ? 4 : n === 4 ? 5 : 6} cards on display)`,
    round: r => r <= 7 ? `Round ${r}/8` : "Round 8/8 · Judgment", sideFree: "Free direction", orient: { L: "Faults", R: "Virtues", U: "Achievements", D: "Spirituality" }, impBy: n => `Direction imposed by ${n}`, youChoose: "You are the first player: choose the direction, it will be imposed on the others.", waitFirst: n => `${n} will choose this round's direction…`, imposedTag: "imposed", sideImp: s => `Imposed direction: ${T.en[s]}`,
    L: "◀ Left", R: "Right ▶", U: "▲ Top", D: "▼ Bottom", subU: "no scoring", subD: "scoring only, on your whole display", halfL: "Left half", halfR: "Right half", adj: "change of direction", opp: "opposite direction", free: "free", impose: "you impose this side", change: "change side",
    yourTurn: "<b>Your turn!</b> Pick a Life card, then the side to place it on.", pickSide: "<b>Where to place it?</b> The icons on that side join your tableau.",
    thinking: n => `${esc(n)} is thinking…`, cost: "Cost", order: "Turn order",
    you: "You", scarabs: "Scarabs", scRes: n => `${n} in reserve`, mkRes: n => `${n} marker${n > 1 ? "s" : ""}`, mkTip: "Guardian markers in supply: to claim a Guardian, or to spend as 1 scarab (lost for good).", payTitle: "How do you pay?", paySub: "A Guardian marker you spend is lost for the whole game.", payOpt: (s, m) => `${s} scarab${s > 1 ? "s" : ""}${m ? ` + ${m} Guardian marker${m > 1 ? "s" : ""}` : ""}`, payCancel: "Cancel", pvTip: "Victory points if the game ended now", pvIfPlaced: "If you place it now:", pvIfNote: "(effect on your current score; scarab costs and Devotion cards not included)", pvHidden: "Placed on top: its scoring is hidden (0 VP).", pvNow: n => `Its scoring currently gives ${n} VP.`, gMiss: (n, k, have, need) => `You are missing ${n} ${k} symbol${n > 1 ? "s" : ""} (you have ${have} of ${need}). Each scarab spent replaces a missing symbol.`, gOk: (k, need) => `Requirement met: you have the ${need} ${k} symbols.`, gHidden: "Face-down Guardian: revealed at the end of its round (during the round, its back shows the resource that ranks the players).", gTaken: n => `Claimed by ${n}.`, gLater: "Can be claimed once its gate is passed.", canClaimTip: "You can claim this Guardian at the end of your turn", scResTip: "Scarab tokens in reserve: to pay for cards, direction changes and Guardians; 1 VP each at game end.", scSymTip: "Scarab symbols visible on your cards", guardians: "Guardians", tokens: "Ra tokens", hearts: "Hearts", diff: d => `Gap ${d}`,
    balanced: "Balanced", danger: "Ammit is watching!", noCard: "—", deck: n => `Deck: ${n}`,
    raTitle: "Ra grants you a bonus token", raSub: "Choose among the remaining tokens.", raHalf: "Where do you place this token?", raHalfSub: "Placed left or right of your Character, it only counts for that half of your display.",
    claimTitle: "Claim a Guardian?", claimSub: "Guardians of gates you have already passed can be claimed. Each scarab spent replaces one missing icon. The first player scores the high VP, later players the low VP.",
    claimBtn: c => c ? `Claim (${c} scarab${c > 1 ? "s" : ""})` : "Claim (free)", pass: "Pass",
    endTitle: "The Judgment of Osiris", rank: "Rank", cardsPV: "Cards", chrPV: "Character", balPV: "Balance", gPV: "Guardians", scPV: "Scarabs", raPV: "Ra", total: "Total",
    devoured: "Devoured by Ammit", eliminated: "eliminated from the game", winYou: "Your heart is lighter than the feather: you reach the Field of Reeds!", winOther: n => `${esc(n)} wins the game.`, shared: n => `Perfect tie (VP and hearts): shared victory between ${esc(n)}.`, nobody: "Ammit devoured everyone…",
    again: "Play again", close: "Close", tLife: "Life cards (53)", tGuard: "Guardians (9)", tChar: "Characters (10)", byAuthors: "A game by", byPub: "Published by", tRa: "Ra tokens (7)", tGods: "Gods (3)",
    statsT: "Your statistics", played: "Games", wins: "Wins", best: "Best score", avg: "Average", devs: "Devoured", reset: "Reset",
    anubis: "Anubis — gain 1 scarab per Anubis icon.", horus: "Horus — at game end, 1/2/3/4/5+ Horus symbols score 2/5/8/11/15 VP.", ra: "Ra — gain a bonus token (7 in the game).",
    ankhInfo: "Ankh: when a placed card shows an Ankh, draw as many Devotion cards as you have Ankhs; keep one and place it anywhere, even at the bottom with no visible symbol (free).", scInfo: "Visible scarab on a placed card: +1 scarab.",
    devTitle: n => `Devotion: ${n} card${n > 1 ? "s" : ""} drawn`, devSub: "Keep one Devotion card; the others go under the deck.", devSide: "Where do you place this Devotion card?", devSideSub: "Free, ignoring the imposed direction.",
    tDev: "Devotion (29)", gReq: "Requirements (both)", gPvs: (a, b) => `${a} VP for the 1st player · ${b} VP for later players`, gBack: "Back: pillar (turn order)", gFull: "Already claimed by two players.", gYours: "You already claimed it.",
    gMiss2: (n, det) => `You are missing ${n} symbol${n > 1 ? "s" : ""} (${det}). Each scarab spent replaces a missing symbol.`, gOk2: "Requirements met.", gNext: pv => `The next player to claim it scores ${pv} VP.`,
    claimBtn2: (c, pv) => `${c ? `${c} scarab${c > 1 ? "s" : ""}` : "Free"} → +${pv} VP`,
    g: { R1: "Agriculture", R2: "Craft", R3: "Knowledge", CN: "Black hearts", CB: "White hearts", D: "Gods", SIDE: "Cards on one side", SC: "Scarab symbols", BAL: "Balance", SC2: "1 scarab + 2 VP", AK: "Ankh" },
    gNeed: (n, k) => `${n} × ${k} → 7 VP`, gNeutral: "Neutral Guardian: no reward, it only sets the turn order.", gPillar: "During its round, this Guardian sets what is counted on the pillar (turn order).",
    char: n => `Character ${n}`, charSet: "Characters", aiLvl: "AI level", lvl1: "Easy", lvl2: "Advanced", lvl3: "Expert", lvlTip: "Easy: the AI applies its learned rules. Advanced and Expert: it also plays out the rest of the game in its head for each possible move.", setClassic: "Classic (5)", setNew: "Recommended (6)", setNewNote: "Dealt at random, first round turn order drawn at random, starting scarabs by seat: 1, 2, 2, 2, 3.", charName: c => `${c.nh} ${c.hearts === "CN" ? "black" : "white"} heart${c.nh > 1 ? "s" : ""}`, cardN: n => `Life card #${n}`,
    log: {
      take: (p, e) => `${p} takes card #${e.id}${e.cost ? ` (${e.cost} scarab${e.cost > 1 ? "s" : ""})` : ""}${e.gain ? `, collects ${e.gain} scarab${e.gain > 1 ? "s" : ""}` : ""}${e.sideCost ? ` and pays ${e.sideCost} to switch direction` : ""}.`,
      place: (p, e) => `${p} places ${e.dev ? "a Devotion card" : `card #${e.id}`} on the ${({ L: "left", R: "right", U: "top", D: "bottom" })[e.side]}.`,
      dev: (p, e) => `${p} draws ${e.n} Devotion card${e.n > 1 ? "s" : ""} thanks to the Ankh.`, anubis: p => `${p} gains 1 scarab from Anubis.`, ra: (p, e) => `${p} receives the Ra token “${T.en.g[e.t] || e.t}”${D.HALF_TOKENS.includes(e.t) ? ` and places it on the ${e.h === "L" ? "left" : "right"}` : ""}.`, horus: p => `${p} completes a pair of Horus and draws a card!`,
      claim: (p, e) => `${p} claims the Guardian ${D.GUARDIANS[e.gid - 1].name} (+${e.pv} VP).`, soul: (p, e) => `${p} places their soul on level ${e.lvl}.`, round: (p, e) => `— Round ${e.round} —`
    }
  },
  it: {
    tagline: "Guida la tua anima attraverso le porte del Duat, conquista il favore dei Guardiani… e presenta a Osiride un cuore in perfetto equilibrio.",
    meta: "Da 2 a 5 giocatori · 30 minuti · 8 round", yourName: "Il tuo nome", players: "Giocatori", start: "Entra nel Duat",
    rules: "Regole", pnp: "Print & Play", rulesPdf: "📄 Regole (PDF)", cards: "I materiali", stats: "Statistiche", tuto: "🎓 Tutorial", train: "🧠 Allena l'IA", home: "Home", offer: "Carte Vita disponibili", journal: "Diario della partita",
    nhint: n => `Tu contro ${n - 1} avversari${n > 2 ? "" : "o"} · plancia lato ${n <= 3 ? "B" : "A"} · ${n <= 3 ? 4 : n === 4 ? 5 : 6} carte Vita visibili`,
    round: r => r <= 7 ? `Round ${r}/8` : "Round 8/8 · Giudizio", sideFree: "Direzione libera", orient: { L: "Le Colpe", R: "Le Virtù", U: "Le Realizzazioni", D: "La Spiritualità" }, impBy: n => `Direzione imposta da ${n}`, youChoose: "Sei il primo giocatore: scegli la direzione, sarà imposta agli altri.", waitFirst: n => `${n} sceglierà la direzione del round…`, imposedTag: "imposta", sideImp: s => `Direzione imposta: ${T.it[s]}`,
    L: "◀ Sinistra", R: "Destra ▶", U: "▲ Sopra", D: "▼ Sotto", subU: "senza punteggio", subD: "solo punteggio, su tutto il gioco", halfL: "Metà sinistra", halfR: "Metà destra", adj: "cambio di direzione", opp: "direzione opposta", free: "gratis", impose: "imponi questa direzione", change: "cambiare lato",
    yourTurn: "<b>Tocca a te!</b> Scegli una carta Vita, poi dove posarla.", pickSide: "<b>Dove posarla?</b> Le icone del lato scelto entrano nel tuo tableau.",
    thinking: n => `${esc(n)} sta riflettendo…`, cost: "Costo", order: "Ordine di turno",
    you: "Tu", scarabs: "Scarabei", scRes: n => `${n} in riserva`, mkRes: n => `${n} segnalin${n > 1 ? "i" : "o"}`, mkTip: "Segnalini Guardiano in riserva: per reclamare un Guardiano, o da spendere come 1 Scarabeo (perso per sempre).", payTitle: "Come paghi?", paySub: "Un segnalino Guardiano speso è perso per tutta la partita.", payOpt: (s, m) => `${s} Scarabe${s > 1 ? "i" : "o"}${m ? ` + ${m} segnalin${m > 1 ? "i" : "o"} Guardiano` : ""}`, payCancel: "Annulla", pvTip: "Punti vittoria se la partita finisse ora", pvIfPlaced: "Se la posi ora:", pvIfNote: "(effetto sul tuo punteggio attuale; esclusi costi in scarabei e carte Devozione)", pvHidden: "Posata sopra: il suo punteggio è nascosto (0 PV).", pvNow: n => `Il suo punteggio vale ora ${n} PV.`, gMiss: (n, k, have, need) => `Ti manca${n > 1 ? "no" : ""} ${n} simbol${n > 1 ? "i" : "o"} ${k} (ne hai ${have} su ${need}). Ogni Scarabeo speso sostituisce un simbolo mancante.`, gOk: (k, need) => `Requisito soddisfatto: hai i ${need} simboli ${k}.`, gHidden: "Guardiano coperto: verrà rivelato alla fine del suo round (durante il round, il retro indica la risorsa che classifica i giocatori).", gTaken: n => `Reclamato da ${n}.`, gLater: "Reclamabile una volta attraversata la sua porta.", canClaimTip: "Puoi reclamare questo Guardiano alla fine del tuo turno", scResTip: "Gettoni Scarabeo in riserva: per pagare carte, cambi di direzione e Guardiani; 1 PV ciascuno a fine partita.", scSymTip: "Simboli Scarabeo visibili sulle tue carte", guardians: "Guardiani", tokens: "Gettoni Ra", hearts: "Cuori", diff: d => `Scarto ${d}`,
    balanced: "In equilibrio", danger: "Ammit è in agguato!", noCard: "—", deck: n => `Mazzo: ${n}`,
    raTitle: "Ra ti concede un gettone bonus", raSub: "Scegli tra i gettoni rimasti.", raHalf: "Dove posi questo gettone?", raHalfSub: "Posato a sinistra o a destra del tuo Personaggio, conta solo per quella metà del tuo gioco.",
    claimTitle: "Reclamare un Guardiano?", claimSub: "Puoi reclamare i Guardiani delle porte già attraversate. Ogni Scarabeo speso sostituisce un'icona mancante. Il primo giocatore ottiene i PV alti, i successivi i PV bassi.",
    claimBtn: c => c ? `Reclama (${c} scarabe${c > 1 ? "i" : "o"})` : "Reclama (gratis)", pass: "Passa",
    endTitle: "Il Giudizio di Osiride", rank: "Pos.", cardsPV: "Carte", chrPV: "Personaggio", balPV: "Bilancia", gPV: "Guardiani", scPV: "Scarabei", raPV: "Ra", total: "Totale",
    devoured: "Divorato da Ammit", eliminated: "eliminato dalla partita", winYou: "Il tuo cuore è più leggero della piuma: raggiungi il Campo dei Giunchi!", winOther: n => `${esc(n)} vince la partita.`, shared: n => `Parità perfetta (PV e cuori): vittoria condivisa tra ${esc(n)}.`, nobody: "Ammit ha divorato tutti…",
    again: "Gioca ancora", close: "Chiudi", tLife: "Carte Vita (53)", tGuard: "Guardiani (9)", tChar: "Personaggi (10)", byAuthors: "Un gioco di", byPub: "Pubblicato da", tRa: "Gettoni Ra (7)", tGods: "Dei (3)",
    statsT: "Le tue statistiche", played: "Partite", wins: "Vittorie", best: "Punteggio migliore", avg: "Media", devs: "Divorato", reset: "Cancella",
    anubis: "Anubi — guadagna 1 Scarabeo per icona Anubi.", horus: "Horus — a fine partita, 1/2/3/4/5+ simboli Horus valgono 2/5/8/11/15 PV.", ra: "Ra — guadagna un gettone bonus (7 in tutto).",
    ankhInfo: "Ankh: quando una carta posata mostra un Ankh, pesca tante carte Devozione quanti Ankh hai; tienine una e posala dove vuoi, anche sotto senza simboli visibili (gratis).", scInfo: "Scarabeo visibile su una carta posata: +1 Scarabeo.",
    devTitle: n => `Devozione: ${n} carta${n > 1 ? "e" : ""} pescat${n > 1 ? "e" : "a"}`, devSub: "Tieni una carta Devozione; le altre tornano sotto il mazzo.", devSide: "Dove posi questa carta Devozione?", devSideSub: "Gratis, senza seguire la direzione imposta.",
    tDev: "Devozione (29)", gReq: "Requisiti (entrambi)", gPvs: (a, b) => `${a} PV al 1° giocatore · ${b} PV ai successivi`, gBack: "Retro: pilastro (ordine di turno)", gFull: "Già reclamato da due giocatori.", gYours: "L\u2019hai già reclamato.",
    gMiss2: (n, det) => `Ti manca${n > 1 ? "no" : ""} ${n} simbol${n > 1 ? "i" : "o"} (${det}). Ogni Scarabeo speso sostituisce un simbolo mancante.`, gOk2: "Requisiti soddisfatti.", gNext: pv => `Il prossimo a reclamarlo guadagna ${pv} PV.`,
    claimBtn2: (c, pv) => `${c ? `${c} scarabe${c > 1 ? "i" : "o"}` : "Gratis"} → +${pv} PV`,
    g: { R1: "Agricoltura", R2: "Artigianato", R3: "Conoscenza", CN: "Cuori neri", CB: "Cuori bianchi", D: "Dei", SIDE: "Carte su uno stesso lato", SC: "Simboli Scarabeo", BAL: "Bilancia", SC2: "1 Scarabeo + 2 PV", AK: "Ankh" },
    gNeed: (n, k) => `${n} × ${k} → 7 PV`, gNeutral: "Guardiano neutro: nessuna ricompensa, serve solo per l\u2019ordine di turno.", gPillar: "Durante il suo round, questo Guardiano stabilisce cosa si conta sul pilastro (ordine di turno).",
    char: n => `Personaggio ${n}`, charSet: "Personaggi", aiLvl: "Livello delle IA", lvl1: "Facile", lvl2: "Avanzato", lvl3: "Esperto", lvlTip: "Facile: l\u2019IA applica le regole apprese. Avanzato ed Esperto: immagina anche il resto della partita per ogni mossa possibile.", setClassic: "Classici (5)", setNew: "Consigliati (6)", setNewNote: "Distribuiti a caso, ordine di turno del 1° round casuale, scarabei iniziali secondo il posto: 1, 2, 2, 2, 3.", charName: c => `${c.nh} cuor${c.nh > 1 ? "i" : "e"} ${c.hearts === "CN" ? "ner" : "bianc"}${c.nh > 1 ? (c.hearts === "CN" ? "i" : "hi") : "o"}`, cardN: n => `Carta Vita n.${n}`,
    log: {
      take: (p, e) => `${p} prende la carta n.${e.id}${e.cost ? ` (${e.cost} scarabe${e.cost > 1 ? "i" : "o"})` : ""}${e.gain ? `, raccoglie ${e.gain} scarabe${e.gain > 1 ? "i" : "o"}` : ""}${e.sideCost ? ` e paga ${e.sideCost} per cambiare direzione` : ""}.`,
      place: (p, e) => `${p} posa ${e.dev ? "una carta Devozione" : `la carta n.${e.id}`} ${({ L: "a sinistra", R: "a destra", U: "sopra", D: "sotto" })[e.side]}.`,
      dev: (p, e) => `${p} pesca ${e.n} carte Devozione grazie all\u2019Ankh.`, anubis: p => `${p} guadagna 1 scarabeo grazie ad Anubi.`, ra: (p, e) => `${p} riceve il gettone Ra «${T.it.g[e.t] || e.t}»${D.HALF_TOKENS.includes(e.t) ? ` e lo posa ${e.h === "L" ? "a sinistra" : "a destra"}` : ""}.`, horus: p => `${p} completa una coppia di Horus e pesca una carta!`,
      claim: (p, e) => `${p} reclama il Guardiano ${D.GUARDIANS[e.gid - 1].name} (+${e.pv} PV).`, soul: (p, e) => `${p} posa la sua anima al livello ${e.lvl}.`, round: (p, e) => `— Round ${e.round} —`
    }
  }
};
const FLAGS = {'fr': '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#0055A4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#EF4135"/></svg>', 'it': '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE2B37"/></svg>', 'en': '<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M0,0v30h60V0z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2.5"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>'};
let lang = store.get("lang", "fr");
if (!T[lang]) lang = "fr";
const t = (k, ...a) => { const v = T[lang][k]; return typeof v === "function" ? v(...a) : v; };

/* ---------- icônes ---------- */
const IMG = { R1: "iR1", R2: "iR2", R3: "iR3", CN: "iCN", CB: "iCB", AK: "iAK", D1: "iD1", D2: "iD2", D3: "iD3", D: "iGODS", SIDE: "iSIDE", PV: "iPV" };
function ic(k, cls = "ic") {
  if (k === "SC") return `<img class="${cls}" src="assets/scarab.png" alt="Scarabée">`;
  if (k === "BAL") return `<img class="${cls}" src="assets/balance.png" alt="Balance">`;
  if (k === "R") return `<img class="${cls}" src="assets/iANY.png" alt="?" title="${esc(({ fr: "N'importe quelle ressource", en: "Any resource", it: "Qualsiasi risorsa" })[lang])}">`;
  return `<img class="${cls}" src="assets/${IMG[k]}.png" alt="${esc(T[lang].g[k] || k)}" title="${esc(T[lang].g[k] || k)}">`;
}
function effHTML(C) {
  if (!C) return "";
  const bal = C.bal ? `<span class="par">(</span>${ic("BAL")}<span class="par">)</span>` : "";
  if (C.t === "bal") return `<span class="par">(</span>${ic("BAL")}<span class="par">)</span>`;
  if (C.t === "pv") return `${C.v}${ic("PV")}${bal}`;
  const icons = C.icon === "R" ? ic("R") : C.icon === "SET" ? `<span class="setic">${ic("R1")}${ic("R2")}${ic("R3")}</span>` : Array(C.n).fill(ic(C.icon)).join("");
  return `${C.v}${ic("PV")}<span class="par">×</span>${icons}${bal}`;
}
function cardHTML(id, o = {}) {
  const c = D.card(id), ttl = id > 100 ? DEV_TITLE : TITLES[id] || "";
  const art = HAS_ART(id) ? `<img class="art" src="assets/${id > 100 ? "adev" : "a" + id}.jpg?v=56" alt="" loading="lazy">` : `<img class="art ph" src="assets/medal.png" alt="">`;
  const dim = ({ L: "dimR", R: "dimL", U: "dimE", D: "dimT" })[o.side] || "";
  const scs = o.sc ? `<div class="scs">${Array(o.sc).fill('<img src="assets/scarab.png" alt="">').join("")}</div>` : "";
  // Cartes Vie : visuels complets de l'auteur ; les parties qui ne comptent pas (cartouche caché, scoring caché) sont voilées
  const full = id <= 53 ? "c" + id : id <= 129 ? "d" + id : null; // visuels de l'auteur (Vie 1–53, Dévotion 101–128)
  if (full) return `<div class="lc full ${dim} ${id > 100 ? "devc" : ""}" data-card="${id}" title="${esc((ttl || t("cardN", id)) + (o.tip ? "\n" + o.tip : ""))}"><img class="full" src="assets/cards/${full}.jpg?v=93" alt="${esc(ttl)}" loading="lazy"><i class="dz l"></i><i class="dz r"></i><i class="dz b"></i>${scs}</div>`;
  return `<div class="lc ${dim} ${id > 100 ? "devc" : ""}" title="${esc((ttl || t("cardN", id)) + (o.tip ? "\n" + o.tip : ""))}">${art}<div class="ttl">${esc(ttl)}</div>
    <div class="ban l">${c.L.map(k => ic(k)).join("")}</div><div class="ban r">${c.R.map(k => ic(k)).join("")}</div>
    <div class="eff">${effHTML(c.C)}</div><div class="num">${id > 100 ? "✦" : id}</div>${scs}</div>`;
}
// PV d'une carte : ce que la carte rapporterait posée de chaque côté (score avant / après), et ce que rapporte son scoring une fois posée
function gainIfPlaced(p, id, side) {
  const before = D.score(G).rows[p.i].total;
  p.t[side].push(id); const after = D.score(G).rows[p.i].total; p.t[side].pop();
  const vis = D.visIcons(id, side), extra = vis.filter(k => k === "SC").length * D.SC_PV; // scarabées gagnés = 1 PV chacun
  return after - before + extra;
}
function offerTip(id) {
  if (!G || G.over) return "";
  const me = G.players[0];
  return t("pvIfPlaced") + "\n" + D.SIDES.map(s => `${t(s)} : ${gainIfPlaced(me, id, s) >= 0 ? "+" : ""}${gainIfPlaced(me, id, s)} PV`).join("\n") + "\n" + t("pvIfNote");
}
function placedTip(p, id, side) {
  if (!G) return "";
  const C = D.card(id).C; if (!C) return "";
  if (side === "U") return t("pvHidden");
  return t("pvNow", D.cardPV(id, side, p, D.counts(p).diff === 0));
}
function charHTML(p) {
  const ch = D.charOf(p), bonus = charBonus(ch);
  const now = p.i !== undefined && ch.C && ch.C.t === "per" ? ` · ${D.charPV(p)} ${lang === "en" ? "VP" : "PV"}` : "";
  return `<div class="charT" title="${esc(charLabel(ch) + (bonus ? "\n" + bonus : ""))}"><div class="face"><img class="fig" src="assets/${ch.img}.jpg?v=93" alt="${esc(charLabel(ch))}"></div><small>${esc(charLabel(ch))}${now}</small></div>`;
}

function tableauHTML(p) {
  const g = s => p.t[s].map(id => cardHTML(id, { side: s, tip: placedTip(p, id, s) })).join("");
  return `<div class="cross"><div class="side l">${g("L")}</div><div class="mid"><div class="side u">${g("U")}</div>${charHTML(p)}<div class="side d">${g("D")}</div></div><div class="side r">${g("R")}</div></div>`;
}
function halvesHTML(p) {
  const row = h => { const c = D.halfCounts(p, h); return `<div class="half"><b>${t(h === "L" ? "halfL" : "halfR")}</b>${["R1", "R2", "R3", "CN", "CB", "AK"].filter(k => c[k]).map(k => `${ic(k)}${c[k]}`).join(" ") || "—"}</div>`; };
  return `<div class="halves">${row("L")}${row("R")}</div>`;
}
function compassHTML() {
  const first = G.players[G.order[0]], s = G.side;
  const arrow = d => `<span class="ca c${d} ${s === d ? "on" : s ? "off" : ""}">${({ L: "◀", R: "▶", U: "▲", D: "▼" })[d]}</span>`;
  const rose = `<div class="rose">${arrow("U")}${arrow("L")}<span class="cc">${ba(first, "cba")}</span>${arrow("R")}${arrow("D")}</div>`;
  let txt;
  if (s) txt = `<small>${t("impBy", esc(first.name))}</small><b>${t(s)}</b><i>${T[lang].orient[s]}</i>`;
  else if (!first.bot) txt = `<b class="choose">${t("youChoose")}</b>`;
  else txt = `<small>${t("waitFirst", esc(first.name))}</small>`;
  return `${rose}<div class="ctxt">${txt}</div>`;
}
/* ---------- état ---------- */
let G = null, gameId = 0, ui = { sel: null, resolve: null, modalResolve: null };
let nPlayers = store.get("n", 4); window.__nPlayers = nPlayers;
let charSet = "classic"; window.__charSet = charSet; // seuls les personnages classiques (1–5) sont proposés
const JOBS = {
  fr: ["l\u2019Artisan", "la Paysanne", "le Prêtre", "le Scribe", "la Juge", "l\u2019Embaumeuse", "l\u2019Intendant", "le Batelier", "la Marchande", "la Faiseuse d\u2019amulettes"],
  en: ["the Craftsman", "the Peasant", "the Priest", "the Scribe", "the Judge", "the Embalmer", "the Steward", "the Boatman", "the Merchant", "the Amulet Maker"],
  it: ["l\u2019Artigiano", "la Contadina", "il Sacerdote", "lo Scriba", "la Giudice", "l\u2019Imbalsamatrice", "l\u2019Intendente", "il Barcaiolo", "la Mercante", "la Fabbricante di amuleti"] };
const charLabel = ch => ch.img ? `${lang === "fr" ? ch.name : ch.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}, ${JOBS[lang][ch.id - 1]}` : t("char", ch.id);
// Bonus du Personnage (scoring compté sur tout le jeu, Balance, scarabées de départ)
function charBonus(ch) {
  const L = { fr: { pair: "paire de", per: "par", pv: "PV", SET: "série Agriculture + Artisanat + Connaissance", GUARD: "Gardien revendiqué", AK: "Ankh", CN: "cœur noir", CB: "cœur blanc", R: "ressource", BAL: "Balance ⚖", grp: n => `groupe de ${n}`, all: "(tout votre jeu)", bal: "1 Balance ⚖", sc: n => `+${n} Scarabée${n > 1 ? "s" : ""} au départ` },
    en: { pair: "pair of", per: "per", pv: "VP", SET: "set of Agriculture + Craft + Knowledge", GUARD: "Guardian claimed", AK: "Ankh", CN: "black heart", CB: "white heart", R: "resource", BAL: "Balance ⚖", grp: n => `group of ${n}`, all: "(your whole display)", bal: "1 Balance ⚖", sc: n => `+${n} starting scarab${n > 1 ? "s" : ""}` },
    it: { pair: "coppia di", per: "per", pv: "PV", SET: "serie Agricoltura + Artigianato + Conoscenza", GUARD: "Guardiano reclamato", AK: "Ankh", CN: "cuore nero", CB: "cuore bianco", R: "risorsa", BAL: "Bilancia ⚖", grp: n => `gruppo di ${n}`, all: "(tutto il tuo gioco)", bal: "1 Bilancia ⚖", sc: n => `+${n} Scarabe${n > 1 ? "i" : "o"} alla partenza` } }[lang];
  const out = [], C = ch.C;
  if (C && C.t === "bal") out.push(L.bal);
  else if (C && C.t === "per") { const what = /^R[123]$/.test(C.icon) ? T[lang].g[C.icon] : L[C.icon]; out.push(`${C.v} ${L.pv} ${L.per} ${C.n === 2 ? L.pair + " " : C.n > 2 ? L.grp(C.n) + " " : ""}${what}${C.icon === "GUARD" ? "" : " " + L.all}`); }
  else if (C && C.t === "pv") out.push(`${C.v} ${L.pv}`);
  const nsc = D.charSC(ch); if (nsc) out.push(L.sc(nsc));
  return out.join(" · ");
}
let aiLvl = +store.get("lvl", 3) || 3; window.__aiLvl = aiLvl;
function renderLvlSeg() { const el = $("#lvlseg"); el.title = t("lvlTip"); el.innerHTML = [1, 2, 3].map(v => `<button type="button" data-lvl="${v}" aria-pressed="${v === aiLvl}">${t("lvl" + v)}</button>`).join(""); }
function renderSetSeg() { if (!$("#setseg")) return; $("#setseg").innerHTML = [["classic", "setClassic"], ["new", "setNew"]].map(([v, k]) => `<button type="button" data-set="${v}" aria-pressed="${v === charSet}">${t(k)}</button>`).join(""); }

/* ---------- accueil ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  document.querySelectorAll(".lang").forEach(box => box.innerHTML = ["fr", "en", "it"].map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}" title="${({ fr: "Français", en: "English", it: "Italiano" })[l]}">${FLAGS[l]}<span>${l.toUpperCase()}</span></button>`).join(""));
  $("#nhint").textContent = t("nhint", nPlayers);
  $("#pdfBtn").href = "https://stfrantic82.github.io/Duat/rules/" + { fr: "regles-duat-fr.pdf", en: "duat-rules-en.pdf", it: "regole-duat-it.pdf" }[lang] + "?v=56";
  renderSetSeg(); renderLvlSeg(); renderHomeCards();
  if (G && !$("#game").hidden) render();
}
document.addEventListener("click", e => { const b = e.target.closest(".lang button"); if (b) { lang = b.dataset.l; store.set("lang", lang); applyLang(); } });
$("#friezeL").innerHTML = [1, 2, 3, 4].map(i => `<img src="assets/g${i}a.jpg?v=93" alt="">`).join("");
$("#friezeR").innerHTML = [5, 6, 7, 8].map(i => `<img src="assets/g${i}a.jpg?v=93" alt="">`).join("");
$("#nseg").innerHTML = [2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === nPlayers}">${n}</button>`).join("");
$("#nseg").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; nPlayers = +b.dataset.n; window.__nPlayers = nPlayers; store.set("n", nPlayers); $("#nseg").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#nhint").textContent = t("nhint", nPlayers); });
$("#pname").value = store.get("name", "");
$("#lvlseg").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; aiLvl = +b.dataset.lvl; window.__aiLvl = aiLvl; store.set("lvl", aiLvl); renderLvlSeg(); });
$("#setseg") && $("#setseg").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; charSet = b.dataset.set; window.__charSet = charSet; store.set("set", charSet); renderSetSeg(); });
$("#startBtn").onclick = () => startGame();
$("#homeBtn").onclick = () => { gameId++; closeModal(); $("#game").hidden = true; $("#home").hidden = false; window.scrollTo(0, 0); };
$("#rulesBtn2").onclick = showRules;
$("#catBtn").onclick = () => showCatalog("life");

$("#statsBtn").onclick = () => window.DuatStats ? DuatStats.open() : showStats();
$("#trainBtn").onclick = () => window.DuatStats && DuatStats.openTrain();

function startGame(opts = {}) {
  const nPlayers = opts.n || window.__nPlayers;
  const name = $("#pname").value.trim() || t("you");
  store.set("name", $("#pname").value.trim());
  const bots = BOTS.slice().sort(() => Math.random() - .5);
  const players = [{ name, bot: false, color: COLORS[0] }];
  for (let i = 1; i < nPlayers; i++) players.push({ name: bots[i - 1], bot: true, color: COLORS[i] });
  G = D.newGame({ players, set: window.__charSet, seed: opts.seed || (Math.random() * 1e9) | 0 });
  G.lvl = opts.tuto ? 1 : aiLvl;
  G.tuto = !!opts.tuto; if (window.DuatTuto) DuatTuto.reset(G.tuto);
  ui = { sel: null, resolve: null };
  $("#home").hidden = true; $("#game").hidden = false; window.scrollTo(0, 0);
  render(); loop(++gameId);
}

/* ---------- boucle ---------- */
async function loop(id) {
  while (G && !G.over && id === gameId) {
    const p = D.curPlayer(G);
    render();
    if (p.bot) {
      await sleep(350);
      while (window.DuatTuto && DuatTuto.blocking() && id === gameId) await sleep(200);
      if (id !== gameId) return;
      const t0 = Date.now(), g0 = G;
      const ch = await D.chooseMove(G, p, G.lvl);   // l'IA réfléchit (niveaux 2-3 : parties imaginées)
      await sleep(Math.max(0, 550 - (Date.now() - t0)));
      if (id !== gameId || G !== g0) return;
      await D.playTurn(G, ch, D.hooksFor(G.lvl));
    } else {
      const ch = await new Promise(res => { ui.resolve = res; ui.sel = null; render(); });
      if (id !== gameId) return;
      ui.resolve = null; ui.sel = null;
      await D.playTurn(G, ch, humanHooks);
    }
  }
  if (G && G.over && id === gameId) { render(); await sleep(500); showEnd(); }
}
const humanHooks = {
  dev: async (G, p, ids) => {
    const id = +(await openChoice(`<h2>${t("devTitle", ids.length)}</h2><p>${t("devSub")}</p><div class="choices devch">${ids.map(id => `<button type="button" data-v="${id}">${cardHTML(id)}</button>`).join("")}</div>`));
    const sides = ["L", "R", "U", "D"]; // une carte Dévotion se pose n'importe où, même en bas (aucun symbole visible)
    const side = await openChoice(`<h2>${t("devSide")}</h2><p>${t("devSideSub")}</p><div class="choices">${sides.map(s => `<button type="button" data-v="${s}">${t(s)} ${D.visIcons(id, s).map(k => ic(k)).join("") || "—"}</button>`).join("")}</div>`);
    return { id, side };
  },
  ra: async (G, p) => {
    const k = await openChoice(`<h2>${t("raTitle")}</h2><p>${t("raSub")}</p><div class="choices">${G.raPool.map(k => `<button type="button" data-v="${k}"><img src="assets/${raImg(k)}.png?v=47" alt="">${esc(T[lang].g[k])}</button>`).join("")}</div>`);
    if (!D.HALF_TOKENS.includes(k)) return { k, h: "L" };
    const h = await openChoice(`<h2>${t("raHalf")}</h2><p>${t("raHalfSub")}</p><div class="choices">${["L", "R"].map(h => { const c = D.halfCounts(p, h); return `<button type="button" data-v="${h}"><img src="assets/${raImg(k)}.png?v=47" alt="">${t(h)}<small>${t(h === "L" ? "halfL" : "halfR")} : ${ic(k)}${c[k]} → ${c[k] + 1}</small></button>`; }).join("")}</div>`);
    return { k, h };
  },
  claim: (G, p, list) => openChoice(`<h2>${t("claimTitle")}</h2><p>${t("claimSub")}</p><div class="choices">${list.map((c, i) => `<button type="button" class="gch" data-v="${i}"><img src="assets/g${c.gid}a.jpg?v=93" alt="">${t("claimBtn2", c.cost, c.pv)}</button>`).join("")}</div><div class="choices"><button type="button" data-v="pass">${t("pass")}</button></div>`)
    .then(async v => { if (v === "pass") return null; const c = list[+v], mk = await askPay(c.cost, p.sc, D.freeMk(p) - 1, false); return { ...c, mkUse: mk }; })
};
const raImg = k => ({ R1: "tR1", R2: "tR2", R3: "tR3", CN: "tCN", CB: "tCB", BAL: "tBAL", SC2: "tSC2" }[k]);

function openChoice(html) {
  render();
  return new Promise(res => {
    $("#sheet").className = "sheet"; $("#sheet").innerHTML = html; $("#modal").hidden = false;
    $("#sheet").onclick = e => { const b = e.target.closest("button[data-v]"); if (b) { closeModal(); res(b.dataset.v); } };
    const f = $("#sheet button"); if (f) f.focus();
  });
}
function openSheet(html, cls) { $("#sheet").className = "sheet " + (cls || ""); $("#sheet").innerHTML = html; $("#modal").hidden = false; $("#sheet").onclick = e => { if (e.target.closest("[data-close]")) closeModal(); }; }
function closeModal() { $("#modal").hidden = true; $("#sheet").innerHTML = ""; }
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" && $("#sheet [data-close]")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden && $("#sheet [data-close]")) closeModal(); });

/* ---------- rendu ---------- */
const PX = x => (x / 2576 * 100) + "%", PY = y => (y / 515 * 100) + "%";
function soulPos(r, lvl) {
  if (r === 0) return [37, 425];
  if (r === 8) return [2510, [470, 412, 364, 315][lvl]];
  return [332 + 320 * (r - 1), lvl === 0 ? 478 : 425 - (lvl - 1) * 52.5];
}
function renderBoard() {
  let h = "";
  const canClaim = new Set(G.over ? [] : D.claimable(G, G.players[0]).map(x => x.gid)); // Gardiens que vous pouvez revendiquer
  const myC = D.counts(G.players[0]);
  G.gates.forEach((gid, i) => {
    const cur = G.round === i + 1, rev = D.isRev(G, i), cl = D.claimersOf(G, gid), can = !G.over && canClaim.has(gid);
    const g = D.GUARDIANS[gid - 1], full = cl.length >= D.MAX_CLAIMS;
    let tip;
    if (!rev) tip = t("gHidden") + " " + ({ fr: "Pilier : ", en: "Pillar: ", it: "Pilastro: " })[lang] + T[lang].g[g.key] + ".";
    else {
      tip = `${g.name} · ${t("gPvs", g.pv[0], g.pv[1])}\n`;
      if (full) tip += t("gFull");
      else if (cl.includes(0)) tip += t("gYours");
      else {
        const miss = g.req.map(([k, n]) => [k, n, Math.max(0, n - myC[k])]), tot = miss.reduce((a, x) => a + x[2], 0);
        tip += (tot ? t("gMiss2", tot, miss.filter(x => x[2]).map(([k, n, m]) => `${m} ${T[lang].g[k]}`).join(", ")) : t("gOk2")) + " " + t("gNext", g.pv[Math.min(cl.length, 1)]) + (can ? " " + t("canClaimTip") + "." : i + 1 >= G.round ? " " + t("gLater") : "");
      }
    }
    h += `<div class="gslot ${cur ? "cur" : ""} ${full ? "taken" : ""} ${can ? "can" : ""}" title="${esc(tip)}" style="left:${PX(85 + 320 * i)};top:${PY(45)};width:${PX(165)};height:${PY(415)}">
      <img src="assets/${rev ? "g" + gid + "a" : "gb" + Math.ceil(gid / 3)}.jpg?v=89" alt="">${rev ? `<button type="button" data-g="${gid}" aria-label="Gardien"></button>` : ""}${cl.map((pi, k) => ba(G.players[pi], "gown k" + Math.min(k, 1) + (k > 1 ? " kx" + Math.min(k - 1, 3) : ""))).join("")}</div>`;
  });
  // âmes : dernière position de chaque joueur
  const pos = {};
  G.pillars.forEach((pil, r) => Object.entries(pil).forEach(([lvl, st]) => st.forEach((pi, idx) => pos[pi] = { r, lvl: +lvl, idx, len: st.length })));
  Object.entries(pos).forEach(([pi, o]) => {
    const [x, y] = soulPos(o.r, o.lvl), dx = (o.idx - (o.len - 1) / 2) * 15, p = G.players[pi];
    h += `<img class="soul ${p.bot ? "" : "mine"}" src="assets/ba_${BA[p.color]}.png" alt="" title="${esc(p.name)}" style="left:${PX(x + dx)};top:${PY(y - o.idx * 4)};z-index:${10 + o.idx}">`;
  });
  $("#boardLayer").innerHTML = h;
}
$("#boardLayer").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) showGuardian(+b.dataset.g); });

function chipsHTML(p, big) {
  const c = D.counts(p);
  const hearts = c.diff >= D.DEVOUR ? "warn" : c.diff === 0 ? "ok" : "";
  const sr = G ? D.score(G).rows[p.i] : null;
  const parts = sr ? [`<span class="chip pv" title="${esc(t("pvTip"))}">${sr.total}${ic("PV")}</span>`] : [];
  parts.push(...["R1", "R2", "R3"].map(k => `<span class="chip">${ic(k)}${c[k]}</span>`));
  parts.push(`<span class="chip ${hearts}">${ic("CN")}${c.CN} ${ic("CB")}${c.CB} · ${c.diff === 0 ? t("balanced") : t("diff", c.diff)}${c.diff >= D.DEVOUR ? " · " + t("danger") : ""}</span>`);
  parts.push(`<span class="chip" title="${esc(t("ankhInfo"))}">${ic("AK")}${c.AK}</span>`);
  parts.push(`<span class="chip" title="${esc(t("scSymTip"))}">${ic("SC")}${c.SC}</span>`);
  if (c.BAL) parts.push(`<span class="chip">${ic("BAL")}${c.BAL}</span>`);
  parts.push(`<span class="chip" style="background:var(--turq);color:#fff" title="${esc(t("scResTip"))}">${ic("SC")}${big ? t("scRes", p.sc) : p.sc}</span>`);
  parts.push(`<span class="chip" title="${esc(t("mkTip"))}">${ba(p, "mkic")}${big ? t("mkRes", D.freeMk(p)) : D.freeMk(p)}</span>`);
  return `<div class="chips">${parts.join("")}</div>`;
}
function render() {
  if (!G) return;
  const me = G.players[0], cur = D.curPlayer(G), myTurn = !G.over && !cur.bot && ui.resolve;
  const bimg = (G.n <= 3 ? "assets/board23.jpg" : "assets/board45.jpg") + "?v=93"; if (!$("#board>img").src.endsWith(bimg)) $("#board>img").src = bimg;
  $("#roundTxt").textContent = t("round", Math.min(G.round, 8));
  $("#sideTxt").textContent = G.side ? t("sideImp", G.side) : t("sideFree");
  renderBoard();
  // coach
  let coach = "";
  if (G.over) coach = "";
  else if (myTurn) coach = ui.sel === null ? t("yourTurn") : t("pickSide");
  else coach = cur.bot ? t("thinking", cur.name) : t("yourTurn");
  if (!G.over && G.round <= 7) { const g = D.GUARDIANS[G.gates[G.round - 1] - 1]; coach += ` <span style="margin-left:auto;display:inline-flex;gap:6px;align-items:center">${({ fr: "Pilier", en: "Pillar", it: "Pilastro" })[lang]} : ${ic(g.key)} · ${t("order")} : ${G.order.map(pi => `${ba(G.players[pi])}`).join("")}</span>`; }
  $("#coach").innerHTML = coach;
  $("#gods").innerHTML = `<span class="god">${ic("AK")}${esc(t("ankhInfo"))}</span><span class="god">${ic("SC")}${esc(t("scInfo"))}</span>`;
  // offre
  const opts = myTurn ? D.options(G, me) : [];
  $("#offer").innerHTML = G.offer.map((o, slot) => {
    const can = opts.some(x => x.slot === slot);
    return `<div class="slot ${o ? "" : "empty"} ${ui.sel === slot ? "sel" : ""} ${myTurn && o && !can ? "no" : ""}">
      <span class="cost">${G.costs[slot] ? Array(G.costs[slot]).fill(ic("SC")).join("") : t("free")}</span>
      ${o ? `<button type="button" class="pick" data-slot="${slot}" ${myTurn && can ? "" : "disabled"} aria-label="${esc(t("cardN", o.card))}">${cardHTML(o.card, { sc: o.sc, tip: offerTip(o.card) })}</button>` : `<div class="lc"></div>`}</div>`;
  }).join("") + `<div class="deck"><img src="assets/lback.jpg" alt="">${t("deck", G.deck.length)}</div>`;
  // actions
  let act = "";
  if (myTurn && ui.sel !== null) {
    const id = G.offer[ui.sel].card, c = D.card(id);
    D.SIDES.forEach(side => {
      const o = opts.find(x => x.slot === ui.sel && x.side === side);
      const sc = D.sideCost(G, side), first = G.turn === 0 && G.side === null;
      const note = o && o.free ? t("free") : first ? t("impose") : sc ? `+${sc} ${ic("SC")} ${t(sc === 2 ? "opp" : "adj")}` : t("free");
      act += `<button type="button" class="choice ${o ? "primary" : ""} ${G.side === side ? "imposed" : ""}" data-side="${side}" ${o ? "" : "disabled"}>${G.side === side ? `<em class="imptag">★ ${t("imposedTag")}</em>` : ""}<span>${t(side)} ${D.visIcons(id, side).map(k => ic(k)).join("")}${side !== "U" && c.C ? ` · ${effHTML(c.C)}` : ""}</span><small>${side === "U" ? t("subU") + " · " : side === "D" ? t("subD") + " · " : ""}${note}</small></button>`;
    });
    act += `<button type="button" class="ghost" data-cancel>✕</button>`;
  }
  $("#action").innerHTML = act;
  $("#compass").innerHTML = G.over ? "" : compassHTML();
  // moi
  $("#me").innerHTML = `<div class="me-head"><h2>${ba(me)} ${esc(me.name)}</h2>${chipsHTML(me, true)}</div>
    ${halvesHTML(me)}<div class="tableau">${tableauHTML(me)}</div>
    <div class="mine-extra">${me.guardians.length ? `<div class="trophies">${me.guardians.map(g => `<img src="assets/g${g.gid}a.jpg?v=93" alt="" title="${esc(D.GUARDIANS[g.gid - 1].name)} · ${g.pv} PV">`).join("")}</div>` : ""}
    ${me.tokens.length ? `<div class="toks">${me.tokens.map(o => `<span class="tok"><img src="assets/${raImg(o.k)}.png?v=47" alt="${esc(T[lang].g[o.k])}" title="${esc(T[lang].g[o.k])}">${D.HALF_TOKENS.includes(o.k) ? (o.h === "L" ? "◀" : "▶") : ""}</span>`).join("")}</div>` : ""}</div>`;
  // adversaires
  $("#opps").innerHTML = G.players.slice(1).map(p => `<div class="opp"><h3>${ba(p)}${esc(p.name)} <small style="font-family:inherit;font-size:13px;color:var(--mute)">${charLabel(D.charOf(p))} · ${p.guardians.length} ${t("guardians").toLowerCase()}</small></h3>
    ${chipsHTML(p)}<div class="mini">${D.SIDES.map(s => p.t[s].length ? `<span class="mtag">${t(s)}</span>${p.t[s].map(id => cardHTML(id, { side: s, tip: placedTip(p, id, s) })).join("")}` : "").join("")}</div></div>`).join("");
  // journal
  const L = T[lang].log;
  if (window.DuatTuto) setTimeout(() => DuatTuto.onRender(), 0);
  $("#log").innerHTML = G.log.slice().reverse().slice(0, 120).map(e => { const p = e.p !== undefined ? `<b style="color:${G.players[e.p].color}">${esc(G.players[e.p].name)}</b>` : ""; return L[e.k] ? `<li>${L[e.k](p, e)}</li>` : ""; }).join("");
}
$("#offer").addEventListener("click", e => { const b = e.target.closest("[data-slot]"); if (!b || !ui.resolve) return; ui.sel = +b.dataset.slot; render(); $("#action button")?.focus(); });
$("#action").addEventListener("click", e => {
  if (e.target.closest("[data-cancel]")) { ui.sel = null; render(); return; }
  const b = e.target.closest("[data-side]"); if (!b || !ui.resolve || ui.sel === null) return;
  const slot = ui.sel, side = b.dataset.side, me = G.players[0], o = D.options(G, me).find(x => x.slot === slot && x.side === side);
  if (!o) return;
  const r = ui.resolve; ui.resolve = null; // évite un double clic pendant le choix du paiement
  askPay(o.free ? 0 : o.cost, me.sc + G.offer[slot].sc, D.freeMk(me), true).then(mk => {
    if (mk === null) { ui.resolve = r; render(); return; }
    r(mk === undefined ? { slot, side } : { slot, side, mk });
  });
});
// Paiement avec des marqueurs Gardien : on ne demande que si un marqueur est nécessaire, ou à la dernière manche (où un marqueur inutile vaut mieux qu'un Scarabée à 1 PV)
async function askPay(cost, sc, free, cancel) {
  const min = Math.max(0, cost - sc), max = Math.min(cost, free);
  if (!cost || max <= 0 || (min === 0 && G.round < D.ROUNDS)) return min === 0 ? 0 : min;
  let h = "";
  for (let m = min; m <= max; m++) h += `<button type="button" data-v="${m}">${t("payOpt", cost - m, m)}</button>`;
  if (cancel) h += `<button type="button" data-v="x">${t("payCancel")}</button>`;
  const v = await openChoice(`<h2>${t("payTitle")}</h2><p>${t("paySub")}</p><div class="choices">${h}</div>`);
  return v === "x" ? null : +v;
}

/* ---------- fin ---------- */
function showEnd() {
  const R = G.result, me = G.players[0];
  const stats = store.get("stats", { played: 0, wins: 0, best: 0, total: 0, dev: 0 });
  const mine = R.rows[0];
  stats.played++; stats.total += mine.total; if (R.winners.includes(0)) stats.wins++; if (mine.devoured) stats.dev++; else stats.best = Math.max(stats.best, mine.total);
  store.set("stats", stats);
  if (window.DuatStats) DuatStats.add(D.summary(G, false));
  const head = R.winner === null ? t("nobody") : R.winners.length > 1 ? t("shared", R.winners.map(i => G.players[i].name).join(" & ")) : R.winner === 0 ? t("winYou") : t("winOther", G.players[R.winner].name);
  openSheet(`<div class="sheet-head"><h2>${t("endTitle")}</h2><button data-close>${t("close")}</button></div>
    <p style="font-size:19px">${head}</p>
    <div class="scroll"><table class="score"><thead><tr><th>${t("rank")}</th><th>${ic("CN")}/${ic("CB")}</th><th>${t("cardsPV")}</th><th>${t("chrPV")}</th><th>${t("balPV")}</th><th>${t("gPV")}</th><th>${t("scPV")}</th><th>${t("total")}</th></tr></thead><tbody>
    ${R.ranked.map((r, i) => `<tr class="${R.winners.includes(r.p) ? "win" : ""} ${r.devoured ? "dev" : ""}"><td>${i + 1}. ${ba(G.players[r.p])} ${esc(G.players[r.p].name)}${r.devoured ? ` <span class="ammit">· ${t("devoured")}</span>` : ""}</td><td>${r.diff === 0 ? "⚖" : r.diff}</td>${r.devoured ? `<td colspan="6" style="text-align:center">${t("eliminated")}</td>` : `<td>${r.cards}</td><td>${r.chr}</td><td>${r.bal}</td><td>${r.guard}</td><td>${r.scar}</td><td><b>${r.total}</b></td>`}</tr>`).join("")}
    </tbody></table></div>
    <p class="note">${lang === "fr" ? "Balances ⚖ visibles (5 au plus) selon l\u2019écart de cœurs : 0 = 3/7/12/18/25 PV · 1 = 2/5/8/11/15 PV · 2 = 1/2/3/4/5 PV · 3+ = dévoré par Ammout." : lang === "it" ? "Bilance ⚖ visibili (5 al massimo) secondo lo scarto dei cuori: 0 = 3/7/12/18/25 PV · 1 = 2/5/8/11/15 PV · 2 = 1/2/3/4/5 PV · 3+ = divorato da Ammit." : "Visible Balances ⚖ (5 at most) by heart gap: 0 = 3/7/12/18/25 VP · 1 = 2/5/8/11/15 VP · 2 = 1/2/3/4/5 VP · 3+ = devoured by Ammit."}</p>
    <div class="choices"><button class="primary" id="againBtn">${t("again")}</button><button id="homeBtn2">${t("home")}</button></div>`);
  $("#againBtn").onclick = () => { closeModal(); startGame(); };
  $("#homeBtn2").onclick = () => { closeModal(); $("#homeBtn").click(); };
}

/* ---------- règles, catalogue, stats ---------- */
function showGuardian(gid) {
  const g = D.GUARDIANS[gid - 1], cl = G ? D.claimersOf(G, gid) : [];
  openSheet(`<div class="sheet-head"><h2>${esc(g.name)}</h2><button data-close>${t("close")}</button></div>
    <div class="gpair" style="justify-content:center"><img src="assets/g${gid}a.jpg?v=93" alt=""><img src="assets/gb${Math.ceil(gid / 3)}.jpg?v=57" alt=""></div>
    <p><b>${t("gReq")}</b> : ${g.req.map(([k, n]) => `${n} ${ic(k)}`).join(" + ")}</p><p>${t("gPvs", g.pv[0], g.pv[1])}</p>
    <p class="note">${t("gBack")} : ${ic(g.key)} ${esc(T[lang].g[g.key])}${cl.length ? " · " + cl.map(pi => esc(G.players[pi].name)).join(", ") : ""}</p>`);
}
function showRules() {
  const fr = lang === "fr";
  openSheet(`<div class="sheet-head"><h2>${t("rules")}</h2><button data-close>${t("close")}</button></div><div class="rules">${lang === "it" ? `
  <p><b>Scopo:</b> ottenere più PV dopo 8 round… senza essere divorati da Ammit.</p>
  <h3>Preparazione</h3><ul><li>Lato del tabellone: A con 4–5 giocatori, B con 2–3 giocatori.</li><li>Mescola i 9 Guardiani e mettine 7 a caso sulle porte, coperti (si vede il retro con la sua risorsa).</li><li>Carte Vita visibili: 4 con 2–3 giocatori (costi 0, 0, 1, 2), 5 con 4 giocatori (0, 0, 1, 1, 2), 6 con 5 giocatori (0, 0, 1, 1, 2, 2).</li><li>Ognuno riceve a caso uno dei 10 Personaggi di partenza (contano entrambi i cartigli) e 4 segnalini Guardiano. Alcuni Personaggi hanno un punteggio, sempre attivo e calcolato su tutto il gioco (come una carta posata sotto), o una Bilancia ⚖.</li><li>Ordine di turno del 1° round estratto a caso: metti i segnalini Bâ sul 1° pilastro, il primo giocatore in alto. Scarabei di partenza secondo il posto: 1 per il 1° giocatore, 2 per il 2° e il 3°, 3 per il 4° e il 5°, più 1 per ogni Scarabeo disegnato sul Personaggio.</li><li>Mescola le 29 carte Devozione in un mazzo coperto.</li></ul>
  <h3>Il tuo turno</h3><ol><li><b>Prendi una carta Vita</b> e paga il suo costo in Scarabei (raccogli gli Scarabei posati sopra).</li><li><b>Posala</b> intorno al tuo Personaggio, infilandola sotto la carta precedente:<ul><li>◀ <b>Sinistra</b>: tieni il lato sinistro e il punteggio.</li><li><b>Destra</b> ▶: tieni il lato destro e il punteggio.</li><li>▲ <b>Sopra</b>: tieni entrambi i lati, il punteggio è nascosto.</li><li>▼ <b>Sotto</b>: tieni solo il punteggio, che conta <b>tutto il tuo gioco</b>.</li></ul>Il primo giocatore del round sceglie liberamente e impone la sua direzione. Ogni altra direzione costa 1 Scarabeo.</li><li><b>Punteggio per metà:</b> un punteggio a sinistra conta solo la metà sinistra del tuo gioco (cartiglio sinistro del Personaggio, carte a sinistra, lato sinistro delle carte sopra). Lo stesso a destra.</li><li><b>Effetti immediati</b> delle icone visibili della carta posata: ${ic("SC")} +1 Scarabeo · ${ic("AK")} Ankh: pesca tante carte Devozione quanti Ankh hai in tutto il tuo gioco (compresa questa carta), tienine una e posala dove vuoi (anche sotto, senza alcun simbolo visibile), gratis; le altre tornano sotto il mazzo.</li><li><b>Reclama</b> (facoltativo) un Guardiano rivelato di una porta già attraversata: servono <b>entrambi</b> i requisiti, ogni Scarabeo speso sostituisce un simbolo mancante. Metti un tuo segnalino: il 1° giocatore prende i PV alti, tutti i successivi quelli bassi; al massimo 4 Guardiani per giocatore. Un segnalino Guardiano della tua riserva può essere speso al posto di uno Scarabeo: viene rimosso dal gioco e non torna più.</li><li><b>Posa la tua anima</b> sul pilastro del round, al livello pari al numero di icone della risorsa indicata sul retro del Guardiano della porta (da 0 a 7+). In caso di parità mettiti sopra: giocherai prima.</li></ol>
  <h3>Il fiume</h3><p>Appena un giocatore prende una carta, le carte alla sua destra scivolano a sinistra: il loro costo diminuisce.</p><h3>Fine del round</h3><p>La carta rimasta più a sinistra riceve 1 Scarabeo, poi si completano gli spazi. Si rivela il Guardiano della porta appena superata: ora può essere reclamato. L'ordine seguente si legge sul pilastro, dall'alto in basso.</p>
  <h3>Giudizio di Osiride</h3><p>Confronta ${ic("CN")} e ${ic("CB")}. Scarto di 3+: divorato da Ammit, perdi. Altrimenti le tue ${ic("BAL")} visibili (5 al massimo) valgono: scarto 0 = 3/7/12/18/25 PV · scarto 1 = 2/5/8/11/15 PV · scarto 2 = 1/2/3/4/5 PV.</p><p>Punteggio = punteggi delle carte + punteggio del Personaggio + Guardiani + Bilancia + 1 PV per Scarabeo rimasto. Parità: vince chi ha più cuori (neri + bianchi); altrimenti vittoria condivisa.</p>
  <h3>Ipotesi di questa versione</h3><ul class="note"><li>Una carta Devozione si posa a sinistra, a destra o sopra; il suo simbolo conta come quello di una carta Vita (un Scarabeo dà 1 Scarabeo). Non segue la direzione imposta.</li><li>La pesca Devozione avviene quando la carta posata mostra un Ankh visibile.</li><li>Al round 8, l'anima va sul pilastro del Giudizio secondo lo scarto dei cuori.</li></ul>
` : fr ? `
  <p><b>But :</b> marquer le plus de PV après 8 manches… sans être dévoré par Ammout.</p>
  <h3>Mise en place</h3><ul><li>Face du plateau : A à 4–5 joueurs, B à 2–3 joueurs.</li><li>On mélange les 9 Gardiens et on en place 7 au hasard sur les portes, face cachée (on voit le dos avec sa ressource).</li><li>Cartes Vie visibles : 4 à 2–3 joueurs (coûts 0, 0, 1, 2), 5 à 4 joueurs (0, 0, 1, 1, 2), 6 à 5 joueurs (0, 0, 1, 1, 2, 2).</li><li>Chaque joueur reçoit au hasard un des 10 Personnages de départ (ses deux cartouches comptent) et 4 marqueurs Gardien. Certains Personnages ont un scoring, toujours actif et compté sur tout le jeu (comme une carte posée en bas), ou une Balance ⚖.</li><li>Ordre du tour de la 1re manche tiré au hasard : on place les marqueurs Bâ sur le 1er pilier, le 1er joueur en haut. Scarabées de départ selon la place : 1 pour le 1er joueur, 2 pour les 2e et 3e, 3 pour les 4e et 5e, plus 1 par Scarabée dessiné sur le Personnage.</li><li>On mélange les 29 cartes Dévotion en une pioche face cachée.</li></ul>
  <h3>Votre tour</h3><ol><li><b>Prenez une carte Vie</b> et payez son coût en Scarabées (vous ramassez les Scarabées posés dessus).</li><li><b>Posez-la</b> autour de votre Personnage, en la glissant sous la carte précédente :<ul><li>◀ <b>Gauche</b> : on garde le côté gauche et le scoring.</li><li><b>Droite</b> ▶ : on garde le côté droit et le scoring.</li><li>▲ <b>Haut</b> : on garde les deux côtés, le scoring est caché.</li><li>▼ <b>Bas</b> : on ne garde que le scoring, qui compte <b>tout votre jeu</b>.</li></ul>Le premier joueur de la manche choisit librement et impose sa direction. Toute autre direction coûte 1 Scarabée.</li><li><b>Scoring par moitié :</b> un scoring posé à gauche ne compte que la moitié gauche de votre jeu (cartouche gauche du Personnage, cartes à gauche, côté gauche des cartes du haut). Idem à droite.</li><li><b>Effets immédiats</b> des icônes visibles de la carte posée : ${ic("SC")} +1 Scarabée · ${ic("AK")} Ankh : piochez autant de cartes Dévotion que d'Ankh dans tout votre jeu (celle-ci comprise), gardez-en une et posez-la où vous voulez (même en bas, sans aucun symbole visible), gratuitement ; les autres retournent sous la pioche.</li><li><b>Revendiquez</b> (facultatif) un Gardien révélé d'une porte déjà franchie : il faut remplir <b>ses deux exigences</b>, chaque Scarabée dépensé remplace un symbole manquant. Posez-y un marqueur : le 1er joueur prend les PV hauts, tous les suivants les PV bas ; 4 Gardiens au plus par joueur. Un marqueur Gardien de votre réserve peut être dépensé à la place d\u2019un Scarabée : il est alors retiré du jeu et ne revient jamais.</li><li><b>Placez votre âme</b> sur le pilier de la manche, au niveau égal au nombre d'icônes de la ressource indiquée au dos du Gardien de la porte (de 0 à 7+). En cas d'égalité, placez-vous dessus : vous jouerez avant.</li></ol>
  <h3>La rivière</h3><p>Dès qu'un joueur a pris une carte, les cartes situées à sa droite glissent vers la gauche : leur coût diminue.</p><h3>Fin de manche</h3><p>La carte restante la plus à gauche reçoit 1 Scarabée, puis on recomplète les emplacements. On révèle le Gardien de la porte qui vient d'être franchie : il peut désormais être revendiqué. L'ordre suivant se lit sur le pilier, de haut en bas.</p>
  <h3>Jugement d'Osiris</h3><p>Comparez ${ic("CN")} et ${ic("CB")}. Écart de 3 ou plus : dévoré par Ammout, vous perdez. Sinon vos ${ic("BAL")} visibles (5 au plus) rapportent : écart 0 = 3/7/12/18/25 PV · écart 1 = 2/5/8/11/15 PV · écart 2 = 1/2/3/4/5 PV.</p><p>Score = scorings des cartes + scoring du Personnage + Gardiens + Balance + 1 PV par Scarabée restant. Égalité : le plus de cœurs (noirs + blancs) ; sinon victoire partagée.</p>
  <h3>Hypothèses de cette version</h3><ul class="note"><li>Une carte Dévotion se pose à gauche, à droite ou en haut ; son symbole compte comme celui d'une carte Vie (un Scarabée donne 1 Scarabée). Elle ne suit pas la direction imposée.</li><li>La pioche Dévotion a lieu quand la carte posée montre un Ankh visible.</li><li>À la manche 8, l'âme va sur le pilier du Jugement selon l'écart de cœurs.</li></ul>
` : `
  <p><b>Goal:</b> score the most VP after 8 rounds… without being devoured by Ammit.</p>
  <h3>Setup</h3><ul><li>Board side: A for 4–5 players, B for 2–3 players.</li><li>Shuffle the 9 Guardians and place 7 at random on the gates, face down (the back shows its resource).</li><li>Life cards on display: 4 with 2–3 players (costs 0, 0, 1, 2), 5 with 4 players (0, 0, 1, 1, 2), 6 with 5 players (0, 0, 1, 1, 2, 2).</li><li>Each player gets one of the 10 starting Characters at random (both cartouches count) and 4 Guardian markers. Some Characters have a scoring, always active and counting your whole display (like a card placed at the bottom), or a Balance ⚖.</li><li>First-round turn order is drawn at random: place the Bâ markers on the 1st pillar, first player on top. Starting scarabs by seat: 1 for the 1st player, 2 for the 2nd and 3rd, 3 for the 4th and 5th, plus 1 per scarab drawn on the Character.</li><li>Shuffle the 29 Devotion cards into a face-down deck.</li></ul>
  <h3>Your turn</h3><ol><li><b>Take a Life card</b> and pay its cost in scarabs (collect any scarabs on it).</li><li><b>Place it</b> around your Character, tucked under the previous card:<ul><li>◀ <b>Left</b>: keep the left side and the scoring.</li><li><b>Right</b> ▶: keep the right side and the scoring.</li><li>▲ <b>Top</b>: keep both sides, the scoring is hidden.</li><li>▼ <b>Bottom</b>: keep only the scoring, which counts <b>your whole tableau</b>.</li></ul>The round's first player chooses freely and imposes their direction. Any other direction costs 1 scarab.</li><li><b>Scoring by half:</b> a scoring on the left counts only the left half of your tableau (left cartouche of the Character, cards on the left, left side of top cards). Same on the right.</li><li><b>Immediate effects</b> of the visible icons of the placed card: ${ic("SC")} +1 scarab · ${ic("AK")} Ankh: draw as many Devotion cards as you have Ankhs in your whole tableau (this one included), keep one and place it anywhere (even at the bottom, showing no symbol), for free; the others go under the deck.</li><li><b>Claim</b> (optional) a revealed Guardian of a gate already passed: you must meet <b>both requirements</b>, each scarab spent replaces a missing symbol. Place a marker: the 1st player takes the high VP, every later player the low VP; at most 4 Guardians per player. A Guardian marker from your supply can be spent in place of a scarab: it is then removed from the game and never comes back.</li><li><b>Place your soul</b> on the round's pillar, at the level equal to your number of icons of the resource shown on the back of the gate's Guardian (0 to 7+). On a tie, stack on top: you will play earlier.</li></ol>
  <h3>The river</h3><p>As soon as a player takes a card, the cards to its right slide left: their cost goes down.</p><h3>End of round</h3><p>The leftmost leftover card gets 1 scarab, then refill the spaces. Reveal the Guardian of the gate just passed: it can now be claimed. Next order is read on the pillar, top to bottom.</p>
  <h3>Judgment of Osiris</h3><p>Compare ${ic("CN")} and ${ic("CB")}. Gap of 3+: devoured by Ammit, you lose. Otherwise your visible ${ic("BAL")} (5 at most) score: gap 0 = 3/7/12/18/25 VP · gap 1 = 2/5/8/11/15 VP · gap 2 = 1/2/3/4/5 VP.</p><p>Score = card scorings + Character scoring + Guardians + Balance + 1 VP per remaining scarab. Tie: most hearts (black + white); otherwise a shared win.</p>
  <h3>Assumptions in this version</h3><ul class="note"><li>A Devotion card is placed left, right or on top; its symbol counts like a Life card's (a scarab gives 1 scarab). It ignores the imposed direction.</li><li>The Devotion draw happens when the placed card shows a visible Ankh.</li><li>In round 8, the soul goes on the Judgment pillar according to the heart gap.</li></ul>
`}</div>`);
}
const CAT_TABS = [["life", "tLife"], ["dev", "tDev"], ["guard", "tGuard"], ["char", "tChar"]];
function catalogBody(tab) {
  let body = "";
  if (tab === "life") body = `<div class="grid">${D.CARDS.map(c => cardHTML(c.id)).join("")}</div>`;
  if (tab === "dev") body = `<p>${ic("AK")} ${esc(t("ankhInfo"))}</p><div class="grid">${D.DEVOTION.map(c => cardHTML(c.id)).join("")}<div class="lc devback"><img src="assets/devback.jpg?v=64" alt=""></div></div>`;
  if (tab === "guard") body = `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${D.GUARDIANS.map(g => `<div style="display:grid;gap:6px;justify-items:center"><div class="gpair"><img src="assets/g${g.id}a.jpg?v=93" alt=""><img src="assets/gb${Math.ceil(g.id / 3)}.jpg?v=57" alt=""></div><b>${esc(g.name)}</b><span>${g.req.map(([k, n]) => `${n} ${ic(k)}`).join(" + ")}</span><span>${t("gPvs", g.pv[0], g.pv[1])}</span></div>`).join("")}</div>`;
  if (tab === "char") body = `<div class="grid">${D.CHARS.map(c => `<div class="cwrap">${charHTML({ char: c.id, t: { L: [], R: [], U: [], D: [] }, tokens: [], guardians: [] })}<p class="cbonus">${esc(charBonus(c)) || "—"}</p></div>`).join("")}</div>`;
  return body;
}
function showCatalog(tab) {
  const tabs = CAT_TABS, body = catalogBody(tab);
  openSheet(`<div class="sheet-head"><h2>${t("cards")}</h2><button data-close>${t("close")}</button></div><div class="tabs">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t(l)}</button>`).join("")}</div>${body}`);
  $("#sheet").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => showCatalog(b.dataset.tab));
}
// Liste des cartes affichée directement sur l'accueil
let homeTab = "life";
function renderHomeCards() {
  const el = $("#homeCards"); if (!el) return;
  el.innerHTML = `<h2 class="hc-title">${t("cards")}</h2><div class="tabs">${CAT_TABS.map(([k, l]) => `<button type="button" data-htab="${k}" aria-pressed="${k === homeTab}">${t(l)}</button>`).join("")}</div>${catalogBody(homeTab)}`;
  el.querySelectorAll("[data-htab]").forEach(b => b.onclick = () => { homeTab = b.dataset.htab; renderHomeCards(); });
}
function showStats() {
  const s = store.get("stats", { played: 0, wins: 0, best: 0, total: 0, dev: 0 });
  openSheet(`<div class="sheet-head"><h2>${t("statsT")}</h2><button data-close>${t("close")}</button></div><div class="statgrid">
    ${[["played", s.played], ["wins", s.wins], ["best", s.best], ["avg", s.played ? Math.round(s.total / s.played) : 0], ["devs", s.dev]].map(([k, v]) => `<div class="stat"><b>${v}</b>${t(k)}</div>`).join("")}</div>
    <div class="choices"><button id="resetStats">${t("reset")}</button></div>`);
  $("#resetStats").onclick = () => { store.set("stats", { played: 0, wins: 0, best: 0, total: 0, dev: 0 }); showStats(); };
}
// Zoom au survol des éléments du jeu (souris uniquement)
(function zoomInit() {
  if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const pop = document.createElement("div"); pop.id = "zoomPop"; document.body.appendChild(pop);
  const SEL = ".lc, .charT .face, .gpair img, .rtok img, .trophies img, .gch img, .frieze img, .gslot, img.cimg";
  let cur = null;
  const place = e => { const r = pop.getBoundingClientRect(), m = 14; let x = e.clientX + 22, y = e.clientY - r.height / 2;
    if (x + r.width > innerWidth - m) x = e.clientX - r.width - 22; y = Math.max(m, Math.min(y, innerHeight - r.height - m));
    pop.style.left = Math.max(m, x) + "px"; pop.style.top = y + "px"; };
  document.addEventListener("mouseover", e => {
    const el = e.target.closest && e.target.closest(SEL);
    if (el === cur) return; cur = el;
    if (!el || el.closest("#zoomPop")) { pop.style.display = "none"; return; }
    const im = el.tagName === "IMG" ? el : el.classList.contains("gslot") ? el.querySelector("img") : el.querySelector("img.full, img.fig");
    const r = (im || el).getBoundingClientRect(); if (r.height < 20) { pop.style.display = "none"; return; }
    const k = Math.max(1.4, Math.min(2.6, Math.min(280, innerHeight * .5) / r.height));
    if (k * r.height < r.height + 30) { pop.style.display = "none"; return; }
    if (im) pop.innerHTML = `<img class="zimg" src="${im.src}" style="width:${r.width * k}px;height:${r.height * k}px;object-fit:contain">`;
    else { const c = el.cloneNode(true); c.classList.remove("dimL", "dimR", "dimE", "dimT"); c.removeAttribute("title");
      c.style.width = r.width + "px"; c.style.height = r.height + "px"; c.style.margin = "0";
      pop.innerHTML = `<div style="width:${r.width * k}px;height:${r.height * k}px"><div class="zin" style="transform:scale(${k});width:${r.width}px"></div></div>`;
      pop.querySelector(".zin").appendChild(c); }
    pop.style.display = "block"; place(e);
  });
  document.addEventListener("mousemove", e => { if (cur && pop.style.display === "block") place(e); });
  document.addEventListener("mousedown", () => { pop.style.display = "none"; });
  document.addEventListener("scroll", () => { pop.style.display = "none"; cur = null; }, true);
})();
window.DuatUI = { charLabel, charBonus, ic, cardHTML, raImg, gname: k => T[lang].g[k], lang: () => lang, openSheet, state: () => ({ G, ui }), startGame, t };
applyLang();
}
