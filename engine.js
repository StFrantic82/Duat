/* DUAT — moteur de règles + bots (données issues de l'Excel de l'auteur) */
(function (root) {
  // Cartes Vie v2 (visuels du 03/12/2026). Icônes : R1 Agriculture, R2 Artisanat, R3 Connaissance, CN/CB cœurs, SC scarabée, AK Ankh
  // Cartes Vie : tableur de l'auteur DUAT V8 (« Cartes Vie - V3 »), référence du 10/12/2026
  const RAW_CARDS = [
    "1|CN CN AK|2PV|R1 R1",
    "2|R2 R2|1PV|CB CB AK",
    "3|CN R3|1PV (Balance)|CB R3",
    "4|CN CN R1 R1|Balance|SC R3",
    "5|SC SC|Balance Balance|CB CB R2 R2",
    "6|R3 R3|1PV (Balance)|AK R1",
    "7|R3|2PV (Balance)|R1 R1 R1",
    "8|R2 R2 R2|3PV (Balance)|R3",
    "9|R1 R1|4PV (Balance) (Balance)|CB SC",
    "10|AK|5PV (Balance)|R3 CB",
    "11|CN R2|6PV (Balance)|AK",
    "12|R3|7PV (Balance) (Balance)|SC",
    "13|/|9PV (Balance)|R2",
    "14|AK|8PV (Balance)|/",
    "15|/|10PV (Balance)|/",
    "16|SC CN|3PV/ R1R1 (Balance)|R1 CB",
    "17|R2 CN|4PV/ R2R2 (Balance)|SC CB",
    "18|SC SC|5PV/ R3R3 (Balance)|R3 CB",
    "19|CN SC|7PV / AKAK (Balance)|CB SC",
    "20|R1 AK|1PV/ R1 + 1PV/ R3|/",
    "21|/|1PV/ R2 + 1PV/ R3 (Balance) (Balance)|R3 SC",
    "22|CN R2|1PV/ R1 + 1PV/ R2 (Balance)|CB",
    "23|CN AK|1PV/ R1|R1 R1",
    "24|R1|2PV/ R1|CB AK",
    "25|CN AK|2PV/ R1|R1",
    "26|SC CN|3PV/ R1|SC CB",
    "27|R2 SC|2PV/ R2|CB AK",
    "28|CN AK|2PV/ R2|R2 R1",
    "29|R2|3PV/ R2|CB SC SC",
    "30|CN R1|3PV/ R2|AK",
    "31|R3 SC|2PV/ R3|CB AK",
    "32|CN AK|3PV/ R3|R3",
    "33|R3|3PV/ R3|CB R2",
    "34|AK|4PV/ R3|SC",
    "35|CN SC R2|2PV / CN|/",
    "36|AK|3PV / CN|/",
    "37|CN|4PV / CN|/",
    "38|/|2PV / CB|CB SC R3",
    "39|/|3PV / CB|AK",
    "40|/|4PV / CB|CB",
    "41|AK R1|2PV / AK|SC R2",
    "42|SC|3PV / AK|AK",
    "43|CN|4PV / AK|CB",
    "44|CN CN|4PV/R1R1|AK",
    "45|R1|8PV/R1R1R1 (Balance)|AK",
    "46|R3|5PV/R2R2|CB CB",
    "47|R2 R1|10PV/R2R2R2|R3",
    "48|CN CN|6PV/R3R3|AK",
    "49|R3|12PV/R3R3R3|CB CB",
    "50|R1 R1 R1|5PV/CNCN|/",
    "51|CN AK|9PV/CNCNCN|/",
    "52|/|6PV/CBCB|R2 R2",
    "53|/|10PV/CBCBCB|R1 R1"
  ];
  // 24 cartes Dévotion (101–124) : une seule icône, pas de scoring. Ordre des visuels envoyés par l'auteur.
  // 29 cartes Dévotion (07/12/2026) : "gauche|droite" ; un SC hors cartouche donne 1 Scarabée quand il est visible
  // 28 cartes Dévotion (10/12/2026) : "gauche|centre|droite" ; le centre est un scoring (comme une carte Vie) ou "/"
  // 30 cartes Dévotion (V8-3EQ, 10/12/2026) : "gauche|centre|droite" ; le centre (bas de la carte) est un scoring ou une ⚖, comme une carte Vie
  const RAW_DEV = [ // V8-6EQ (15/12/2026)
    "CN|3PV|R1", "CN|2PV|R2", "CN|1PV|R3", "CN|2PV|SC", "R1|3PV|CB", "R2|2PV|CB",
    "R3|1PV|CB", "SC|2PV|CB", "R1|3PV|R2", "R2|1PV|R3", "R3|2PV|R1", "R1|2PV|R3",
    "R2|3PV|R1", "R3|1PV|R2", "CN|Balance|", "|Balance|CB", "CN|1PV/ CN|", "|1PV/ CB|CB",
    "|1PV/ R1 + 1PV/ R2|", "|1PV/ R1 + 1PV/ R3|SC", "SC|1PV/ R2 + 1PV/ R3|SC", "CN|1PV/ AK|SC", "SC|1PV/ AK|CB", "|Balance Balance|",
    "R1|3PV|R1", "R2|2PV|R2", "R3|1PV|R3", "CN CN|2PV|", "|2PV|CB CB", "SC|Balance|SC"];
  const tok = s => (s.match(/R[123]|CN|CB|SC|AK/g) || []);
  function parseCenter(s) {
    s = s.trim();
    if (s === "/") return null;
    if (/^(Balance\s*)+$/i.test(s)) return { t: "bal", n: s.match(/Balance/gi).length }; // « Balance Balance » = 2 ⚖
    const bal = (s.match(/\(Balance\)/gi) || []).length; // nombre d'icônes ⚖ (carte 12 : deux)
    s = s.replace(/\(Balance\)/gi, "").trim();
    const parts = s.split(/\s\+\s/); // V8-6EQ : « 1PV/ R1 + 1PV/ R3 » = deux scorings additionnés
    if (parts.length > 1 && parts.every(x => x.includes("/"))) { const a = parseCenter(parts[0]), b = parseCenter(parts.slice(1).join(" + ")); a.also = b; a.bal = bal; return a; }
    const m = s.match(/^(\d+)\s*(?:PV)?\s*(?:\/\s*(.*))?$/);
    const v = +m[1];
    if (!m[2]) return { t: "pv", v, bal };
    const icons = m[2].match(/GUARD|BAL|SET|AK|R[123]|CN|CB|R/g);
    return { t: "per", v, icon: icons[0], n: icons.length, bal };
  }
  const CARDS = RAW_CARDS.map(l => {
    const [id, L, C, R] = l.split("|");
    return { id: +id, L: tok(L), C: parseCenter(C), R: tok(R) };
  });
  const DEVOTION = RAW_DEV.map((d, i) => { const [l, c, r] = d.split("|"); return { id: 101 + i, dev: true, L: tok(l), C: parseCenter(c), R: tok(r) }; });
  // 7 Personnages de départ (07/12/2026), sans numéro : distribués au hasard.
  // L/R : symboles des cartouches gauche/droit (un Scarabée « SC » à côté du cartouche = 1 jeton Scarabée de plus au départ).
  // C : scoring du Personnage, toujours actif, compté sur tout le jeu (comme une carte posée en bas) ; { t: "bal" } = une Balance ⚖.
  // Personnages de départ : tableur DUAT V8 (7 nommés + 3 sans scoring, noms provisoires)
  const CHARS = [
    { id: 1, img: "p01", name: "Sennedjem", L: ["CN", "CN"], R: ["R1"], C: { t: "per", v: 1, icon: "R2", n: 1 } },
    { id: 2, img: "p02", name: "Khéty", L: ["R2"], R: ["CB", "CB"], C: { t: "per", v: 1, icon: "R3", n: 1 } },
    { id: 3, img: "p03", name: "Ouserhat", L: ["R2"], R: ["CB"], C: { t: "per", v: 2, icon: "AK", n: 1 } },
    { id: 4, img: "p04", name: "Méryt", L: ["CN"], R: ["R3"], C: { t: "per", v: 1, icon: "R1", n: 1 } },
    { id: 5, img: "p05", name: "Nébet", L: ["R1"], R: ["R2", "SC"], C: { t: "bal", n: 2 } }, // V8-5EQ : 2 Balances
    { id: 6, img: "p06", name: "Isetnofret", L: ["CN"], R: ["SC"], C: { t: "per", v: 2, icon: "CB", n: 1 } },
    { id: 7, img: "p07", name: "Amenemhat", L: ["SC"], R: ["CB"], C: { t: "per", v: 2, icon: "CN", n: 1 } },
    { id: 8, img: "p08", name: "Nakht", L: ["R1", "R3"], R: ["CB", "SC"], C: null },
    { id: 9, img: "p09", name: "Henouttaouy", L: ["CN", "SC"], R: ["R1", "R3"], C: null },
    { id: 10, img: "p10", name: "Tiy", L: ["R3", "SC"], R: ["SC", "R2"], C: null }
  ];
  const CHARS_NEW = []; // ancien set « recommandés » retiré
  // Ordre du 1re manche tiré au hasard ; scarabées de départ selon la place : 1, 2, 2, 3, 3
  const START_SC = [1, 2, 2, 3, 3];
  const charSC = ch => [...ch.L, ...ch.R].filter(k => k === "SC").length;
  const ALL_CHARS = () => CHARS.concat(CHARS_NEW);
  // 9 Gardiens : deux exigences (toutes deux à remplir, 1 scarabée dépensé = 1 symbole manquant), PV pour le 1er / le 2e joueur.
  // key = ressource du dos (1–3 Agriculture, 4–6 Artisanat, 7–9 Connaissance), comptée pour l'ordre du tour.
  const GUARDIANS = [
    { id: 1, name: "Sobek", key: "R1", req: [["R2", 5], ["R3", 4]], pv: [10, 5] },
    { id: 2, name: "Ouadjet", key: "R1", req: [["R3", 3], ["CN", 4]], pv: [8, 4] },
    { id: 3, name: "Taouret", key: "R1", req: [["R2", 3], ["CN", 3]], pv: [6, 3] },
    { id: 4, name: "Horus", key: "R2", req: [["R1", 6], ["CN", 5]], pv: [10, 5] },
    { id: 5, name: "Sekhmet", key: "R2", req: [["R1", 5], ["R3", 3]], pv: [8, 4] },
    { id: 6, name: "Khnoum", key: "R2", req: [["R3", 2], ["CB", 3]], pv: [6, 3] },
    { id: 7, name: "Thot", key: "R3", req: [["R2", 5], ["CB", 5]], pv: [10, 5] },
    { id: 8, name: "Anubis", key: "R3", req: [["R1", 5], ["CB", 4]], pv: [8, 4] },
    { id: 9, name: "Heqet", key: "R3", req: [["R1", 4], ["R2", 3]], pv: [6, 3] }
  ];
  // le Gardien de la porte gi (manche gi + 1) est révélé au début de sa manche (le premier dès la mise en place)
  // Un Gardien est révélé à la fin de sa manche : pendant la manche, son dos indique la ressource qui classe les joueurs
  const isRev = (G, gi) => G.over || G.round > gi + 1;
  // 07/12 : le 1er joueur prend les PV hauts, tous les suivants les PV bas (pas de limite) ; 4 marqueurs par joueur
  const MAX_CLAIMS = Infinity, MARKERS = 4;
  const RA_TOKENS = [];
  const DEVOUR = 3;
  const ROUNDS = 8;

  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // Plateau 2–3 j. : 4 emplacements · plateau 4–5 j. : 6 emplacements, le dernier (2 scarabées) seulement à 5 joueurs
  const costsFor = n => n <= 3 ? [0, 0, 1, 2] : n === 4 ? [0, 0, 1, 1, 2] : [0, 0, 1, 1, 2, 2];

  function newGame(opts) {
    const n = opts.players.length, r = rng(opts.seed || Date.now());
    const set = opts.set === "new" ? "new" : "classic";
    const chars = shuffle(CHARS.map(c => c.id), r).slice(0, n);
    const G = {
      n, r, set, round: 1, turn: 0, side: null, over: false, log: [],
      deck: shuffle(CARDS.map(c => c.id), r),
      gates: shuffle(GUARDIANS.map(g => g.id), r).slice(0, 7),
      claimed: {}, raPool: [], devDeck: shuffle(DEVOTION.map(c => c.id), r),
      costs: costsFor(n), offer: [],
      pillars: Array.from({ length: 9 }, () => ({})),
      players: opts.players.map((p, i) => ({ i, name: p.name, bot: !!p.bot, char: chars[i], t: { L: [], R: [], U: [], D: [] }, sc: 1, mk: 0, tokens: [], guardians: [], color: p.color, st: { takes: [], cardCost: 0, dirCost: 0, guardCost: 0, gRiver: 0, gCard: 0, gAnubis: 0, gSc2: 0, horus: 0, dev: 0, devDrawn: 0, first: 0, free: 0, claims: [] } }))
    };
    G.order = shuffle(G.players.map(p => p.i), r);
    G.order.forEach((pi, k) => { const P = G.players[pi]; P.sc = START_SC[k] + charSC(charOf(P)); P.st.seat = k + 1; });
    G.pillars[0][0] = G.order.slice().reverse();
    refill(G);
    return G;
  }
  function refill(G) {
    G.offer = G.offer.filter(Boolean);
    while (G.offer.length < G.costs.length && G.deck.length) G.offer.push({ card: G.deck.shift(), sc: 0 });
  }
  const card = id => id > 100 ? DEVOTION[id - 101] : CARDS[id - 1];
  // Gauche : côté gauche + scoring · Droite : côté droit + scoring · Haut : les deux côtés, sans scoring · Bas : scoring seul
  const SIDES = ["L", "R", "U", "D"], OPP = { L: "R", R: "L", U: "D", D: "U" };
  // Moitié de tableau : cartouche du personnage + cartes de ce côté + cartouche de ce côté des cartes du haut + jetons Râ posés de ce côté
  function halfCounts(p, h) {
    const c = { R1: 0, R2: 0, R3: 0, CN: 0, CB: 0, SC: 0, AK: 0 };
    const add = arr => arr.forEach(k => { if (c[k] !== undefined) c[k]++; });
    add(charOf(p)[h]); p.t[h].forEach(id => add(card(id)[h])); p.t.U.forEach(id => add(card(id)[h])); add(p.tokens.filter(t => t.h === h).map(t => t.k));
    c.R = c.R1 + c.R2 + c.R3; c.SET = Math.min(c.R1, c.R2, c.R3);
    c.GUARD = p.guardians.length;
    c.BAL = p.t[h].reduce((a, id) => { const K = card(id).C; return a + (K ? (K.t === "bal" ? K.n || 1 : K.bal || 0) : 0); }, 0) + p.tokens.filter(t => t.k === "BAL" && t.h === h).length;
    return c;
  }
  // Un scoring à gauche compte la moitié gauche, à droite la moitié droite ; en bas, tout le jeu.
  function perPV(C, p, side) {
    const f = h => Math.floor(halfCounts(p, h)[C.icon] / C.n) * C.v;
    return (side === "D" ? Math.floor(counts(p)[C.icon] / C.n) * C.v : f(side)) + (C.also ? perPV(C.also, p, side) : 0);
  }
  const visIcons = (id, side) => side === "L" ? card(id).L : side === "R" ? card(id).R : side === "U" ? [...card(id).L, ...card(id).R] : [];
  const scoringCards = p => [...p.t.L, ...p.t.R, ...p.t.D];
  const charOf = p => ALL_CHARS().find(c => c.id === p.char);

  function counts(p) {
    const c = { R1: 0, R2: 0, R3: 0, CN: 0, CB: 0, SC: 0, AK: 0, BAL: 0 };
    const add = arr => arr.forEach(k => c[k]++);
    const ch = charOf(p); add(ch.L); add(ch.R); if (ch.C && ch.C.t === "bal") c.BAL += ch.C.n || 1;
    SIDES.forEach(s => p.t[s].forEach(id => add(visIcons(id, s))));
    scoringCards(p).forEach(id => { const C = card(id).C; if (C) c.BAL += C.t === "bal" ? C.n || 1 : C.bal || 0; }); // icône Balance visible (pas en haut)
    p.tokens.forEach(t => { if (c[t.k] !== undefined) c[t.k]++; });
    c.R = c.R1 + c.R2 + c.R3; c.SET = Math.min(c.R1, c.R2, c.R3); c.SIDE = Math.max(...SIDES.map(s => p.t[s].length));
    c.diff = Math.abs(c.CN - c.CB); c.GUARD = p.guardians.length;
    return c;
  }
  const metric = (p, key) => counts(p)[key];
  const curPlayer = G => G.players[G.order[G.turn]];
  // direction imposée : 0 · toute autre direction : 1
  const sideCost = (G, side) => (G.turn === 0 && G.side === null) || G.side === side ? 0 : 1;

  const claimersOf = (G, gid) => G.claimed[gid] || [];
  // coût en scarabées = symboles manquants sur les deux exigences
  const guardCost = (g, c) => g.req.reduce((a, [k, n]) => a + Math.max(0, n - c[k]), 0);
  // Marqueurs Gardien encore en réserve. Règle du 08/12 : un marqueur de la réserve peut être dépensé comme 1 Scarabée ; il est alors perdu (p.mk).
  const freeMk = p => MARKERS - p.guardians.length - (p.mk || 0);
  // Paiement : mk = nombre de marqueurs dépensés (choix du joueur) ; sinon scarabées d'abord, marqueurs pour le reste
  // (à la dernière manche, les marqueurs inutiles sont dépensés avant les scarabées, qui valent 1 PV). reserve = marqueurs à garder.
  function pay(G, p, amount, mk, hard = 0, soft = 0) {
    const free = Math.max(0, freeMk(p) - hard); // hard : marqueur qu'on est en train de poser sur un Gardien
    if (mk === undefined || mk === null) mk = Math.max(Math.max(0, amount - p.sc), G.round >= ROUNDS ? Math.min(amount, Math.max(0, free - soft)) : 0);
    mk = Math.min(mk, amount);
    if (mk < 0 || mk > free || amount - mk > p.sc) throw new Error("paiement impossible");
    p.mk = (p.mk || 0) + mk; p.sc -= amount - mk; p.st.mkSpent = (p.st.mkSpent || 0) + mk;
    return mk;
  }
  function claimable(G, p) {
    const c = counts(p), out = [], fm = freeMk(p);
    if (fm < 1) return out;
    G.gates.forEach((gid, gi) => {
      const g = GUARDIANS[gid - 1], cl = claimersOf(G, gid);
      if (gi + 1 >= G.round || cl.length >= MAX_CLAIMS || cl.includes(p.i)) return;
      const cost = guardCost(g, c);
      if (cost <= p.sc + fm - 1) out.push({ gid, cost, pv: g.pv[Math.min(cl.length, 1)], mk: Math.max(0, cost - p.sc) });
    });
    return out;
  }

  // Place un carte, résout icônes et dieux. hooks.ra(p, pool) -> token choisi (peut être async)
  // Pose une carte et résout ses effets immédiats : chaque scarabée visible = 1 scarabée ;
  // un Ankh visible déclenche une pioche Dévotion (autant de cartes que d'Ankh dans tout son jeu, on en garde 1).
  async function placeCard(G, p, id, side, hooks, dev = false) {
    p.t[side].push(id);
    const icons = visIcons(id, side);
    G.log.push({ k: "place", p: p.i, id, side, dev });
    for (const ic of icons) if (ic === "SC") { p.sc++; p.st.gCard++; }
    if (!dev && icons.includes("AK") && G.devDeck.length) {
      const nb = Math.min(counts(p).AK, G.devDeck.length), drawn = G.devDeck.splice(0, nb);
      const pick = hooks.dev ? await hooks.dev(G, p, drawn) : botDev(G, p, drawn);
      G.devDeck.push(...drawn.filter(x => x !== pick.id));
      p.st.dev++; p.st.devDrawn += nb;
      G.log.push({ k: "dev", p: p.i, n: nb, id: pick.id, side: pick.side });
      await placeCard(G, p, pick.id, pick.side, hooks, true);
    }
  }

  // Coups légaux. Si le joueur ne peut rien payer : il prend une carte gratuitement, côté imposé.
  function options(G, p) {
    const out = [];
    G.offer.forEach((o, slot) => { if (!o) return; SIDES.forEach(side => { const cost = G.costs[slot] + sideCost(G, side); if (cost <= p.sc + o.sc + freeMk(p)) out.push({ slot, side, cost, mk: Math.max(0, cost - p.sc - o.sc) }); }); });
    if (out.length) return out;
    G.offer.forEach((o, slot) => { if (!o) return; SIDES.forEach(side => { if (sideCost(G, side) === 0) out.push({ slot, side, cost: 0, free: true }); }); });
    return out;
  }
  async function playTurn(G, choice, hooks) {
    const p = curPlayer(G), o = G.offer[choice.slot];
    const opt = options(G, p).find(x => x.slot === choice.slot && x.side === choice.side);
    if (!opt) throw new Error("coup illégal");
    if (G.side === null && G.turn === 0) G.side = choice.side;
    const cost = opt.free ? 0 : G.costs[choice.slot], sc = opt.free ? 0 : sideCost(G, choice.side);
    p.sc += o.sc; const mkUsed = pay(G, p, cost + sc, choice.mk, 0, 1); // à la dernière manche, l'IA garde 1 marqueur pour un dernier Gardien
    p.st.cardCost += cost; p.st.dirCost += sc; p.st.gRiver += o.sc; if (opt.free) p.st.free++; if (G.turn === 0) p.st.first++;
    p.st.takes.push({ id: o.card, side: choice.side, round: G.round, slot: choice.slot, cost, dir: sc, river: o.sc });
    if (p.sc < 0) throw new Error("scarabées insuffisants");
    G.log.push({ k: "take", p: p.i, id: o.card, cost, gain: o.sc, sideCost: sc, mk: mkUsed });
    // les cartes à droite glissent aussitôt vers la gauche (leur coût baisse) ; on recomplète en fin de manche
    G.offer.splice(choice.slot, 1); G.offer.push(null);
    await placeCard(G, p, o.card, choice.side, hooks);
    const cl = claimable(G, p);
    finishTurn(G, p, cl.length ? await hooks.claim(G, p, cl) : null);
  }
  function finishTurn(G, p, pick) {
    if (pick) {
      const cl = G.claimed[pick.gid] = G.claimed[pick.gid] || [], pv = GUARDIANS[pick.gid - 1].pv[Math.min(cl.length, 1)];
      const mkUsed = pay(G, p, pick.cost, pick.mkUse, 1); p.st.guardCost += pick.cost; p.st.claims.push({ gid: pick.gid, round: G.round, cost: pick.cost, pv });
      cl.push(p.i); p.guardians.push({ gid: pick.gid, pv }); G.log.push({ k: "claim", p: p.i, gid: pick.gid, cost: pick.cost, pv, mk: mkUsed });
    }
    // pilier
    const c = counts(p);
    const lvl = G.round <= 7 ? Math.min(7, c[GUARDIANS[G.gates[G.round - 1] - 1].key]) : Math.min(3, c.diff);
    const pil = G.pillars[G.round]; (pil[lvl] = pil[lvl] || []).push(p.i);
    G.log.push({ k: "soul", p: p.i, lvl, round: G.round });
    G.turn++;
    if (G.turn >= G.n) endRound(G);
  }
  function endRound(G) {
    G.hist = G.hist || []; G.hist.push(score(G).rows.map(r => r.devoured ? r.total : r.total));
    if (G.round >= ROUNDS) { G.over = true; G.result = score(G); return; }
    { const o = G.offer.find(Boolean); if (o) o.sc++; } // 1 scarabée sur la carte restante la plus à gauche
    refill(G);
    const pil = G.pillars[G.round], order = [];
    for (let l = 7; l >= 0; l--) if (pil[l]) order.push(...pil[l].slice().reverse());
    G.order = order; G.round++; G.turn = 0; G.side = null;
    G.log.push({ k: "round", round: G.round });
  }

  // Balance : PV selon l'écart de cœurs (0, 1 ou 2) et le nombre de ⚖ visibles (1 à 5+) ; écart 3+ = dévoré
  // V8-2EQ : chaque ⚖ visible vaut 5 PV (écart 0), 3 PV (écart 1) ou 1 PV (écart 2), sans limite
  const BAL_RATE = { 0: 6, 1: 3, 2: 1 }; // V8-3EQ : 6 PV par ⚖ à écart 0
  const BAL_MAX = 12; // affichage des tables seulement (pas de plafond dans le calcul)
  const BAL_TABLE = Object.fromEntries(Object.entries(BAL_RATE).map(([d, r]) => [d, Array.from({ length: BAL_MAX + 1 }, (_, n) => n * r)]));
  const balPV = (diff, n) => BAL_RATE[diff] !== undefined ? BAL_RATE[diff] * n : 0;
  const BAL_PV = BAL_TABLE[0];
  const SC_PV = 1;
  const HORUS_PV = [0, 0, 0, 0, 0, 0]; const horusPV = () => 0; // Horus retiré (v2)
  function cardPV(id, side, p, balanced) {
    const C = card(id).C; if (!C || side === "U" || C.t === "bal") return 0;
    if (C.t === "pv") return C.v;
    return perPV(C, p, side);
  }
  // Scoring du Personnage : toujours actif, compté sur tout le jeu
  const charPV = p => { const C = charOf(p).C; return !C || C.t === "bal" ? 0 : C.t === "pv" ? C.v : perPV(C, p, "D"); };
  const cardsPV = (p, balanced) => ["L", "R", "D"].reduce((s, side) => s + p.t[side].reduce((a, id) => a + cardPV(id, side, p, balanced), 0), 0);
  function score(G) {
    const rows = G.players.map(p => {
      const c = counts(p), balanced = c.diff === 0, devoured = c.diff >= DEVOUR;
      const cards = cardsPV(p, balanced); const chp = charPV(p);
      const bal = balPV(c.diff, c.BAL), guard = p.guardians.reduce((a, g) => a + g.pv, 0), scar = p.sc * SC_PV;
      return { p: p.i, cards, bal, guard, scar, ra: 0, horus: 0, nD2: 0, nAK: c.AK, chr: chp, total: cards + chp + bal + guard + scar, devoured, diff: c.diff, hearts: c.CN + c.CB };
    });
    // départage : le plus de cœurs (noirs + blancs) ; sinon victoire partagée
    const ranked = rows.slice().sort((a, b) => (a.devoured - b.devoured) || (b.total - a.total) || (b.hearts - a.hearts));
    const top = ranked[0], winners = top.devoured ? [] : ranked.filter(r => !r.devoured && r.total === top.total && r.hearts === top.hearts).map(r => r.p);
    return { rows, ranked, winners, winner: winners.length ? winners[0] : null };
  }

  /* ---------- BOTS ---------- */
  // Réglages de l'IA (entraînables). Les valeurs par défaut sont les réglages d'origine.
  // Réglages entraînés pour les règles v2 (1 532 générations, ~560 000 parties simulées, 03/12/2026)
  const DEFAULT_W = {res:  1.112,  gate:  0.492,  guardNear:  3.429,  sc:  6.493,  ankh:  12.811,  heartFix:  0.572,  heartBad:  0.218,  synergy:  1.671,  balIcon:  8.607,  flatPV:  0.662,  perPV:  1.442,  future:  0.166,  cost:  7.491,  river:  12.316,  top:  0.06,  bottom:  -1.36,  claimMax:  0};
  // IA entraînée séparément pour les Personnages recommandés
  const DEFAULT_W_NEW = DEFAULT_W; // personnages « recommandés » retirés
  const DEF = { classic: DEFAULT_W, new: DEFAULT_W_NEW };
  const WS = { classic: Object.assign({}, DEFAULT_W), new: Object.assign({}, DEFAULT_W_NEW) };
  const setWeights = (w, set = "classic") => { WS[set] = Object.assign({}, DEF[set], w || {}); };
  const getWeights = (set = "classic") => Object.assign({}, WS[set]);
  const defaultWeights = (set = "classic") => Object.assign({}, DEF[set]);
  // IA : une ⚖ de plus vaut le gain marginal de la table (croissant), à l'écart de cœurs visé
  const BALW = 1.3;
  const balGain = (c, n, left) => BAL_RATE[n.diff] || 0; // une ⚖ de plus = le taux de l'écart visé
  const wOf = (G, p) => p.w || WS[G.set || "classic"];
  function evalPlace(G, p, id, side, w = wOf(G, p)) {
    const c = counts(p), cd = card(id), icons = visIcons(id, side), left = ROUNDS - G.round;
    const n = { ...c }; icons.forEach(k => n[k]++); n.R = n.R1 + n.R2 + n.R3; n.diff = Math.abs(n.CN - n.CB);
    let v = side === "U" ? w.top : side === "D" ? w.bottom : 0;
    const gateKey = G.round <= 7 ? GUARDIANS[G.gates[G.round - 1] - 1].key : null;
    for (const k of icons) {
      if (/R[123]/.test(k)) {
        v += w.res;
        if (gateKey === k) v += w.gate;
        G.gates.forEach((gid, gi) => { if (!isRev(G, gi)) return; const g = GUARDIANS[gid - 1], cl = claimersOf(G, gid); if (cl.length < MAX_CLAIMS && !cl.includes(p.i) && g.req.some(([kk]) => kk === k) && guardCost(g, c) <= 4 + left / 2) v += w.guardNear; });
      }
      if (k === "SC") v += w.sc;
      if (k === "AK") v += G.devDeck.length ? w.ankh * (1 + 0.25 * c.AK) : 0.3;
      if (k === "CN" || k === "CB") G.gates.forEach((gid, gi) => { if (!isRev(G, gi)) return; const g = GUARDIANS[gid - 1], cl = claimersOf(G, gid); if (cl.length < MAX_CLAIMS && !cl.includes(p.i) && g.req.some(([kk]) => kk === k) && guardCost(g, c) <= 4 + left / 2) v += w.guardNear * 0.6; });
    }
    // Ammout : ne jamais finir avec un écart de 3+ (règle de sécurité, non entraînée)
    const danger = d => { const ex = d - (DEVOUR - 1); if (ex <= 0) return d === DEVOUR - 1 && left <= 1 ? 4 : 0; const cap = left * 1.1; return ex > cap ? 1000 : 14 + 22 * ex / Math.max(1, cap); };
    v += danger(c.diff) - danger(n.diff);
    if (n.diff < c.diff) v += (c.diff >= DEVOUR - 1 ? 4 : w.heartFix) * (c.diff - n.diff);
    if (n.diff > c.diff && n.diff < DEVOUR) v -= w.heartBad * (n.diff - c.diff) * (left < 3 ? 2.5 : 1);
    // synergies avec les scorings déjà posés
    const pot = () => ["L", "R", "D"].reduce((s, sd) => s + p.t[sd].reduce((a, cid) => { const K = card(cid).C; return a + (K && K.t === "per" ? perPV(K, p, sd) : 0); }, 0), 0) + charPV(p);
    const before = pot(); p.t[side].push(id); v += (pot() - before) * w.synergy; p.t[side].pop();
    const pb = n.diff === 0 ? 0.75 : n.diff === 1 ? 0.55 : n.diff === 2 ? 0.25 : 0;
    const C = cd.C;
    if (C && side !== "U") {
      if (C.t === "bal") v += BALW * (C.n || 1) * balGain(c, n, left);
      else if (C.t === "pv") v += C.v * w.flatPV;
      else for (const P of [C, C.also].filter(Boolean)) { let now; const C = P;
        if (C.icon === "SET" || C.icon === "BAL") { p.t[side].push(id); now = side === "D" ? counts(p)[C.icon] : halfCounts(p, side)[C.icon]; p.t[side].pop(); }
        else now = side === "D" ? counts(p)[C.icon] : halfCounts(p, side)[C.icon] + icons.filter(k => k === C.icon || (C.icon === "R" && /R[123]/.test(k))).length;
        const exp = now + left * w.future * (C.icon === "R" ? 2 : C.icon === "SET" ? 0.4 : C.icon === "BAL" ? 0.5 : 1); v += (Math.floor(exp / C.n) * C.v * 0.7 + Math.floor(now / C.n) * C.v * 0.3) * w.perPV; }
      if (C.bal) v += BALW * C.bal * balGain(c, n, left); // icône Balance : gain marginal selon la table
    }
    return v;
  }
  // Blocage : valeur d'une carte pour l'adversaire qui en profiterait le plus (le meneur compte davantage)
  function denyMap(G, p) {
    const opp = G.players.filter(q => q !== p); if (!opp.length) return null;
    const tot = q => { const r = score(G).rows[q.i]; return r.total; }, lead = Math.max(...opp.map(tot)), me = tot(p);
    const m = {}; let sum = 0, k = 0;
    G.offer.forEach(o => { if (!o) return; let best = 0;
      opp.forEach(q => { const wq = wOf(G, q); let b = -1e9; SIDES.forEach(s => { const v = evalPlace(G, q, o.card, s, wq); if (v > b) b = v; }); b *= tot(q) >= lead && lead >= me ? 1.25 : 1; if (b > best) best = b; });
      m[o.card] = best; sum += best; k++; });
    Object.keys(m).forEach(id => m[id] -= sum / k); // relatif à l'offre : on ne paie que l'écart
    return m;
  }
  function botChoose(G, p) {
    const w = wOf(G, p); let best = null;
    const dm = p.block ? denyMap(G, p) : null;
    options(G, p).forEach(({ slot, side, cost, mk }) => {
      const o = G.offer[slot];
      const v = evalPlace(G, p, o.card, side, w) - cost * w.cost - mkPen(G, mk, w) + o.sc * w.river + G.r() * 0.3 + (dm ? p.block * dm[o.card] : 0);
      if (!best || v > best.v) best = { slot, side, v };
    });
    return best;
  }
  function botRa(G, p) {
    const c = counts(p), pool = G.raPool;
    if (c.CN > c.CB && pool.includes("CB")) return "CB";
    if (c.CB > c.CN && pool.includes("CN")) return "CN";
    if (c.diff === 0 && pool.includes("BAL")) return "BAL";
    let best = null;
    pool.forEach(t => { if (/R/.test(t)) { G.gates.forEach(gid => { const g = GUARDIANS[gid - 1]; if (g.obj && g.key === t && G.claimed[gid] === undefined) { const d = g.need - c[t]; if (!best || d < best.d) best = { t, d }; } }); } });
    if (best) return best.t;
    return pool.includes("SC2") ? "SC2" : pool.find(t => !/C[NB]/.test(t)) || pool[0];
  }
  // Un marqueur dépensé comme Scarabée est un Gardien de moins : l'IA l'évite, sauf à la dernière manche
  const mkPen = (G, mk, w) => (mk || 0) * (G.round >= ROUNDS ? 0 : w.cost * 1.5);
  function botClaim(G, p, list) {
    const mx = wOf(G, p).claimMax + 1, ok = list.filter(x => x.cost <= mx).sort((a, b) => (b.pv - b.cost * 2) - (a.pv - a.cost * 2));
    return ok[0] || null;
  }
  // Carte Dévotion : la meilleure carte et le meilleur côté (gauche, droite ou haut)
  function botDev(G, p, ids) {
    let best = null;
    ids.forEach(id => ["L", "R", "U", "D"].forEach(side => { const v = evalPlace(G, p, id, side) + G.r() * 0.1; if (!best || v > best.v) best = { id, side, v }; }));
    return best || { id: ids[0], side: card(ids[0]).L.length ? "L" : "R" };
  }
  // Le jeton Râ est posé du côté où il rapporte le plus aux scorings déjà en place
  function bestHalf(p, k) {
    const pot = () => ["L", "R", "D"].reduce((s, sd) => s + p.t[sd].reduce((a, cid) => { const K = card(cid).C; return a + (K && K.t === "per" ? perPV(K, p, sd) : 0); }, 0), 0) + charPV(p);
    let best = "L", bv = -1;
    (Math.random() < 0.5 ? ["L", "R"] : ["R", "L"]).forEach(h => { p.tokens.push({ k, h }); const v = pot(); p.tokens.pop(); if (v > bv) { bv = v; best = h; } });
    return best;
  }
  const HALF_TOKENS = ["R1", "R2", "R3", "CN", "CB", "BAL"];
  const botHooks = { ra: (G, p) => { const k = botRa(G, p); return { k, h: HALF_TOKENS.includes(k) ? bestHalf(p, k) : "L" }; }, claim: (G, p, l) => botClaim(G, p, l), dev: (G, p, ids) => botDev(G, p, ids) };

  /* ---------- IA experte : anticipation par parties imaginées ---------- */
  // Pour chaque coup candidat, l'IA imagine la fin de la partie plusieurs fois (pioche inconnue rebattue à chaque fois,
  // tous les joueurs jouant avec l'IA de base) et garde le coup qui donne le meilleur résultat moyen.
  function cloneG(G, seed) {
    const C = JSON.parse(JSON.stringify(G, (k, v) => k === "log" || k === "hist" ? undefined : v));
    C.r = rng(seed); C.log = []; shuffle(C.deck, C.r); shuffle(C.devDeck, C.r);
    // Informations cachées : les Gardiens face cachée sont remplacés au hasard par un Gardien encore inconnu de même dos
    const seen = new Set(G.gates.filter((gid, gi) => isRev(G, gi)));
    const pool = GUARDIANS.filter(g => !seen.has(g.id)).map(g => g.id); shuffle(pool, C.r);
    C.gates = G.gates.map((gid, gi) => { if (isRev(G, gi)) return gid; const key = GUARDIANS[gid - 1].key, k = pool.findIndex(x => GUARDIANS[x - 1].key === key); return pool.splice(k, 1)[0]; });
    return C;
  }
  const outcome = (C, me) => {
    const R = C.result, mine = R.rows[me]; if (mine.devoured) return -60;
    let best = -1e9; R.rows.forEach(r => { if (r.p !== me && !r.devoured) best = Math.max(best, r.total); });
    if (best === -1e9) best = mine.total - 30;
    const win = R.winners.includes(me) ? 1 / R.winners.length : 0;
    return Math.max(-40, Math.min(40, mine.total - best)) + 25 * win;
  };
  async function rollout(G, me, first, seed, hooks1) {
    const C = cloneG(G, seed);
    await playTurn(C, first, hooks1 || botHooks);
    let k = 0; while (!C.over && k++ < 200) await playTurn(C, botChoose(C, curPlayer(C)), botHooks);
    return outcome(C, me);
  }
  const LEVELS = { 1: null, 2: { K: 5, B: 40, min: 1, max: 12, beta: 8 }, 3: { K: 8, B: 250, min: 8, max: 40, beta: 8 } };
  async function mcChoose(G, p, cfg) {
    const w = wOf(G, p);
    let cands = options(G, p).map(o => ({ slot: o.slot, side: o.side, h: evalPlace(G, p, G.offer[o.slot].card, o.side, w) - o.cost * w.cost - mkPen(G, o.mk, w) + G.offer[o.slot].sc * w.river }));
    cands.sort((a, b) => b.h - a.h); cands = cands.slice(0, cfg.K);
    if (cands.length < 2) return cands[0];
    cands.forEach(c => c.s = 0);
    // budget : plus la fin approche, plus les parties imaginées sont courtes, donc plus on en joue
    const R = budgetR(G, cfg);
    if (R < 1) return cands[0];
    for (let r = 0; r < R; r++) {
      const seed = (Math.floor(G.r() * 4294967296) ^ (r * 2654435761)) >>> 0 || 1;
      for (const c of cands) c.s += await rollout(G, p.i, c, seed);
    }
    let best = cands[0]; cands.forEach(c => { c.v = c.s / R + c.h * (cfg.beta === undefined ? 3 : cfg.beta) / R; if (c.v > best.v) best = c; });
    return best;
  }
  const budgetR = (G, cfg) => { const rem = (ROUNDS - G.round) * G.n + (G.n - G.turn); return cfg.B ? Math.max(cfg.min || 0, Math.min(cfg.max || 30, Math.round(cfg.B / rem))) : cfg.R; };
  // Revendiquer un Gardien (et lequel) : même méthode, à partir de la position juste après la pose
  async function mcClaim(G, p, list, cfg) {
    const def = botClaim(G, p, list), R = budgetR(G, cfg);
    if (R < 2 || cfg.claim === false) return def;
    const cands = [null, ...list].map(o => ({ o, s: 0 }));
    for (let r = 0; r < R; r++) {
      const seed = (Math.floor(Math.random() * 4294967296) ^ (r * 2654435761)) >>> 0 || 1;
      for (const c of cands) {
        const C = cloneG(G, seed); finishTurn(C, C.players[p.i], c.o);
        let k = 0; while (!C.over && k++ < 200) await playTurn(C, botChoose(C, curPlayer(C)), botHooks);
        c.s += outcome(C, p.i);
      }
    }
    let best = null; cands.forEach(c => { c.v = c.s / R + (c.o === def || (c.o && def && c.o.gid === def.gid) ? 6 / R : 0); if (!best || c.v > best.v) best = c; });
    return best.o;
  }
  // hooks selon le niveau du joueur
  const hooksFor = level => ({ ra: botHooks.ra, dev: botHooks.dev, claim: (G, p, l) => { const cfg = LEVELS[p.lvl || level || 1]; return cfg ? mcClaim(G, p, l, cfg) : botClaim(G, p, l); } });
  // level : 1 = rapide (règles apprises), 2 = avancée, 3 = experte
  const chooseMove = (G, p, level) => { const cfg = LEVELS[p.lvl || level || 1]; return cfg ? mcChoose(G, p, cfg) : botChoose(G, p); };

  // Résumé compact d'une partie terminée, pour les statistiques
  function summary(G, sim) {
    const R = G.result || score(G);
    const rankOf = {}; R.ranked.forEach((r, k) => rankOf[r.p] = k + 1);
    const seat0 = {}; G.pillars[0][0].slice().reverse().forEach((pi, k) => seat0[pi] = k);
    return {
      t: Date.now(), sim: !!sim, n: G.n, set: G.set, lvl: G.lvl || 1, gates: G.gates.slice(), hist: G.hist || [], deckLeft: G.deck.length,
      players: G.players.map(p => {
        const r = R.rows[p.i], c = counts(p), balanced = c.diff === 0;
        return {
          i: p.i, human: !p.bot, seat: seat0[p.i], char: p.char, win: R.winners.includes(p.i), shared: R.winners.length > 1, rank: rankOf[p.i],
          total: r.total, cards: r.cards, chr: r.chr, bal: r.bal, guard: r.guard, scar: r.scar, ra: 0, horusPV: 0, nD2: 0, nAK: c.AK, nDev: p.st.dev, dev: r.devoured, diff: r.diff, CN: c.CN, CB: c.CB, BAL: c.BAL,
          scLeft: p.sc, dirs: { L: p.t.L.length, R: p.t.R.length, U: p.t.U.length, D: p.t.D.length },
          takes: p.st.takes.map(x => Object.assign({}, x, { pv: cardPV(x.id, x.side, p, balanced) })),
          claims: p.st.claims, tokens: p.tokens.map(t => t.k + (HALF_TOKENS.includes(t.k) ? t.h : "")),
          eco: { cardCost: p.st.cardCost, dirCost: p.st.dirCost, guardCost: p.st.guardCost, gRiver: p.st.gRiver, gCard: p.st.gCard, gAnubis: p.st.gAnubis, gSc2: p.st.gSc2 },
          horus: p.st.horus, first: p.st.first, free: p.st.free
        };
      })
    };
  }
  async function simGame(n, seed, ws, set, lv, block) {
    const G = newGame({ seed, set, players: Array.from({ length: n }, (_, i) => ({ name: "IA " + (i + 1), bot: true })) });
    if (block) G.players.forEach((p, i) => { p.block = Array.isArray(block) ? block[i] : block; });
    if (ws) G.players.forEach((p, i) => { if (ws[i]) p.w = ws[i]; });
    if (lv) { G.players.forEach((p, i) => { p.lvl = Array.isArray(lv) ? lv[i] : lv; }); G.lvl = Array.isArray(lv) ? Math.max(...lv) : lv; }
    let k = 0;
    const H = hooksFor(1);
    while (!G.over && k++ < 200) await playTurn(G, await chooseMove(G, curPlayer(G)), H);
    return G;
  }
  const API = { denyMap, BAL_RATE, BAL_PV, BAL_TABLE, balPV, SC_PV, DEVOTION, MAX_CLAIMS, MARKERS, freeMk, guardCost, claimersOf, botDev, isRev, HORUS_PV, horusPV, LEVELS, chooseMove, hooksFor, mcClaim, finishTurn, mcChoose, cloneG, DEFAULT_W, DEFAULT_W_NEW, defaultWeights, CHARS_NEW, START_SC, ALL_CHARS, charPV, charSC, setWeights, getWeights, summary, simGame, HALF_TOKENS, SIDES, OPP, halfCounts, cardsPV, cardPV, visIcons, scoringCards, CARDS, CHARS, GUARDIANS, RA_TOKENS, DEVOUR, ROUNDS, newGame, counts, metric, card, charOf, claimable, sideCost, options, curPlayer, playTurn, score, botChoose, botRa, botClaim, botHooks, evalPlace };
  if (typeof module !== "undefined") module.exports = API; else root.DUAT = API;
})(this);
