# Duat — notes de reprise du projet

Ce document résume tout ce qu'il faut savoir pour reprendre le développement de l'app Duat dans une nouvelle conversation.
Dernière mise à jour : 30/11/2026.

## Liens

- **App sur GitHub Pages :** https://stfrantic82.github.io/Duat/ (dépôt `StFrantic82/Duat`, branche `main`, racine)
- **Artifact claude.ai :** https://claude.ai/artifact/43yjU9BUXGpgjMhJm5STJe
  - slug `18b5ddb1-2365-470c-a016-5f1447603d8f`
  - dernière version publiée : `1796056666-1469` (à vérifier avec `get_artifact` avant de republier)

## Règle permanente de l'auteur

**Les 2 versions (artifact claude.ai ET GitHub) doivent toujours être mises à jour en même temps**, avec les mêmes fichiers. Les deux liens sont donnés à chaque mise à jour.

Méthode suivie :
1. Modifier, puis tester en local (`python3 -m http.server 8765` + Playwright).
2. Publier les fichiers modifiés sur l'artifact (`publish_files`, `mode: patch`, `base_version` = version en ligne).
3. Copier les mêmes fichiers dans le clone du dépôt, faire un commit (auteur `StFrantic82 <StFrantic82@users.noreply.github.com>`) et un push sur `main`.
4. Vérifier que les fichiers sont identiques des deux côtés.
5. Augmenter le paramètre anti-cache `?v=N` dans `index.html` (et sur les images remplacées sans changer de nom) à chaque version (actuellement **v=51**, style.css v=54 : titres des cartes en Papyrus si installée, fond de carte texturé papyrus).

## Structure de l'app (site statique)

| Fichier | Rôle |
|---|---|
| `index.html` | page d'accueil égyptienne compacte (stèle sur 2 colonnes sur ordinateur, tout visible sans défiler) : Gardiens sur les côtés, nombre de joueurs, niveau des IA, boutons Règles / Règles (PDF) / Matériel / Stats / Entraîner, crédits. Plus de choix de groupe de personnages |
| `engine.js` | moteur de règles et IA (`window.DUAT`) |
| `ui.js` | interface de jeu (récap joueur avec PV en cours et réserve de scarabées ; Gardien revendicable en surbrillance ; infobulles : symboles manquants sur les Gardiens, PV gagnés selon le côté sur les cartes de l'offre, PV du scoring sur les cartes posées), traductions FR/EN/IT (`T.fr/en/it`), règles, catalogue « Le matériel », écran de fin, zoom au survol (`window.DuatUI`) |
| `stats.js` | statistiques, simulations entre IA, onglet d'entraînement de l'IA, tri des tableaux par clic sur l'en-tête |
| `tuto.js` | tutoriel guidé en 3 langues (partie à 2 joueurs, graine fixe 20261125, IA en Facile) |
| `style.css` | styles (sur écran large, la boussole de direction est à gauche de l'offre de cartes) |
| `rules/` | règles en PDF illustrées (3 pages : couverture, matériel illustré + mise en place, règles ; frise en haut et en bas de chaque page, sections jamais coupées ; l'encadré « Hypothèses de cette version » n'est pas repris) : `regles-duat-fr.pdf`, `duat-rules-en.pdf`, `regole-duat-it.pdf`. Régénérer avec `tools/regles_pdf.py` (serveur local sur le port 8765 + Playwright) après toute modification des règles. Seul bouton « Règles » de l'accueil (lien vers le PDF sur GitHub Pages) ; en jeu, le bouton Règles ouvre toujours le texte intégré |
| `assets/` | images : `gods/D1–D3.jpg` (+ `b` = dos) tuiles Dieu, `gback.jpg` dos commun des Gardiens neutres, `g6a–g10a` Gardiens neutres, jetons Râ `t*.png` (+ `tBAL.png`, `tback.png`), `a1–a60.jpg` (illustrations recadrées), `cards/c1–c60.jpg` (vrais visuels complets, utilisés dans les stats), `c1–c5.jpg` (personnages classiques), `n1–n6.jpg` (personnages recommandés), `g1a/b–g8a/b` (Gardiens), `board23/45.jpg`, icônes `i*.png`, jetons `t*.png`, marqueurs Ba `ba_*.png`, `cranio.png` (logo de l'éditeur) |

Stockage local du navigateur :
- `duat_stats_v3` : statistiques, 5 000 parties au maximum (v2 = anciennes règles) ;
- `duat_ai_w_v2` (+ `_new`) : réglages appris de l'IA, par groupe de personnages ;
- préférences : langue, groupe de personnages, niveau des IA.

## Crédits

Un jeu de **Johannes Goupy & Matthieu Verdier**, édité par **Cranio Creations**. Le logo a été découpé sur la couverture de Minikin City et apparaît sur la page d'accueil.

## Règles telles qu'implémentées

- **Placement d'une carte, 4 directions :**
  - ◀ gauche : côté gauche + scoring ;
  - ▶ droite : côté droit + scoring ;
  - ▲ haut : les deux cartouches, pas de scoring ;
  - ▼ bas : scoring seul, compté sur **tout le jeu**.
- **Scoring par moitié :** une carte posée à gauche compte la moitié gauche (cartouche gauche du personnage, cartes posées à gauche, cartouches gauches des cartes posées en haut). La droite est symétrique.
- **Rivière :**
  - coûts 0,0,1,2 à 2–3 joueurs ; 0,0,1,1,2 à 4 joueurs ; 0,0,1,1,2,2 à 5 joueurs (le 6e emplacement ne sert qu'à 5 joueurs) ;
  - quand une carte est prise, les cartes à sa droite glissent aussitôt vers la gauche ;
  - on ne remplit la rivière qu'en fin de manche ; seule la carte restante **la plus à gauche** reçoit 1 scarabée.
- **Personnages :** seulement les 5 personnages classiques (les « recommandés » 11–16 restent dans le code mais ne sont plus proposés). Ordre de la 1re manche : numéro de personnage croissant.
- **Direction :** la direction imposée est gratuite, **toute autre direction coûte 1 scarabée** (choix de l'auteur le 30/11 : plus simple que 1 adjacente / 2 opposée).
- **Scarabées :** 1 au départ, 2 PV chacun en fin de partie, pas de prise gratuite obligatoire.
- **Gardiens (10) :**
  - 1–5 = Gardiens à récompense (R1 7, R2 6, R3 5, CN 6, CB 6 → 7 PV) ; 6–10 = Gardiens neutres (mêmes icônes R1, R2, R3, CN, CB, sans objectif, ils ne servent qu'au pilier / ordre du tour) ;
  - 7 tirés au hasard parmi 10 ; les Gardiens à récompense sont visibles dès le départ, les neutres sont sur le dos commun et révélés au début de leur manche (`isRev`) ;
  - seuls les Gardiens à récompense des portes franchies sont revendicables ; 7 PV chacun.
- **Cœurs et Ammit :**
  - un joueur dont l'écart de cœurs atteint 3 ou plus est dévoré et éliminé ;
  - dans les stats, il est compté comme dévoré mais exclu des moyennes de PV.
- **Égalité :** le plus de cœurs (noirs + blancs) l'emporte, sinon victoire partagée.
- **Balance :**
  - les cartes Balance rapportent toujours leurs PV ;
  - si l'écart final est 0, les ⚖ visibles (cartes 4–6, ⚖ des cartes 7–19, jeton Râ Balance) rapportent **1/4/9/16/25/36 PV pour 1/2/3/4/5/6+** (`BAL_PV`) ;
  - un ⚖ caché par une carte posée en haut ne compte pas.
- **Dieux :**
  - Anubis : +1 scarabée par icône ;
  - Horus : **plus d'effet immédiat** ; en fin de partie, 1/2/3/4/5+ symboles Horus visibles = 2/5/9/14/20 PV (`HORUS_PV`, colonne dans l'écran de fin et dans les stats) ;
  - Râ : choisir un jeton parmi 7 (R1, R2, R3, CN, CB, BAL, SC2).
- **Jetons Râ :**
  - ressource, cœur **et Balance** se posent à gauche ou à droite du personnage et ne comptent que pour cette moitié ;
  - seul SC2 (« 1 scarabée + 2 PV ») n'a pas de côté ;
  - le jeton Balance compte dans le nombre de ⚖ quel que soit son côté.
  - Nouveaux visuels des 7 jetons (30/11) : le jeton scarabée n'affiche plus « 2 PV » — **règle SC2 (1 scarabée + 2 PV) gardée en attendant confirmation**.

## Données (dans `engine.js`)

- `RAW_CARDS` : **53 cartes** (54–60 retirées le 30/11) au format `"id|gauche|scoring|droite"`. Les données suivent l'Excel de l'auteur et les visuels envoyés.
- Cartes 7–15 (30/11) : 2 à 10 PV (⚖) au lieu de 5 à 13 ; carte 10 droite = R1 CB (au lieu de R3 CB). Visuels complets à jour dans `assets/cards/c7–c15.jpg`.
- Codes des icônes :
  - R1 Agriculture, R2 Artisanat, R3 Connaissance ;
  - CN ❤ noir (toujours à gauche), CB ❤ blanc (toujours à droite) ;
  - D1 Anubis, D2 Horus, D3 Râ ;
  - SC scarabée ;
  - SET et BAL sont des cibles de scoring.
- Totaux du paquet (53 cartes) : 6 icônes de chaque dieu, 23 ❤ noirs pour 24 ❤ blancs, R1 31, R2 25, R3 18, SC 32.
- **Personnages classiques** (5) :
  1. `L:CN CN / R:R1`
  2. `L:R2 / R:CB CB`
  3. `L:CN / R:R3`
  4. `L:R1 / R:CB`
  5. `L:R3 / R:R2`
- **Personnages recommandés** (6, identifiants 11–16, images `n1–n6`) : plus proposés depuis le 30/11 (code conservé).

## IA

- **Niveau Facile :**
  - heuristique `evalPlace` avec des poids entraînables (`DEFAULT_W`, `DEFAULT_W_NEW`) ;
  - fonction « danger d'Ammit » qui lui fait éviter d'être dévorée.
- **Niveaux Avancé et Expert (`mcChoose`) :**
  - pour les meilleurs coups candidats, l'IA joue la fin de la partie dans sa tête (pioche rebattue, tous les joueurs en IA Facile) et garde le meilleur résultat moyen ;
  - même méthode pour revendiquer un Gardien (`mcClaim`) ;
  - réglages dans `LEVELS` : Avancé `{K:5,B:40,min:1,max:12,beta:8}`, Expert `{K:8,B:250,min:8,max:40,beta:8}`.
- **Force mesurée contre l'IA Facile** (égalité ≈ 43 %) : Avancé ≈ 58–60 %, Expert ≈ 74–76 % de victoires.
- **Où chaque niveau sert :**
  - page d'accueil : choix du niveau, Expert par défaut ;
  - **stats : simulations toujours en IA Expert** (choix de l'auteur, c'est elle qui sert aux réglages du jeu), filtre par niveau, Expert par défaut ;
  - tutoriel : Facile.
- **Onglet « Entraîner l'IA » :** un challenger aux poids modifiés affronte l'IA actuelle et la remplace s'il gagne nettement mieux.

## Analyses d'équilibrage (simulations)

> Analyses faites **avant** les règles du 30/11 (Horus, Balance au carré, 10 Gardiens, cartes 7–15, 54–60 retirées) : à refaire. Les stats sont stockées dans `duat_stats_v3` depuis le 30/11 (les anciennes restent dans `duat_stats_v2`).

- Les Gardiens font environ 13 % du score. Les gagnants en prennent environ 2,3 contre 1,3 pour les perdants, même quand ils valent 4 PV : on les garde à **7 PV**.
- Scorer sur les cœurs rapporte plus, mais l'auteur le veut ainsi (risque / récompense avec Ammit). L'IA est très prudente : environ 0,5 % de joueurs dévorés.
- Les cartes 1–3 (sans scoring, riches en icônes) gagnent beaucoup, surtout posées en haut. La carte 3 est peut-être trop forte.
- Le scoring Connaissance (31–34) est faible : il n'y a que 20 icônes Connaissance dans le paquet.
- Le joueur qui commence la 1re manche gagne environ 45 % des parties, pour environ 29 % attendus. C'est l'avantage le plus marqué, en partie corrigé par les personnages recommandés.
- **Cartes 54–60, à surveiller :**
  - 57 (set) est un peu faible (environ 22 %, pour une moyenne d'environ 28 %) : pourrait passer à 8 PV ;
  - les cartes Dieu 54–56 valent surtout posées en bas.

## Points en attente / idées

- Écart image / Excel : carte 49, 16 PV par paire ou par triple de Connaissance ? L'app suit l'Excel.
- Verso des tuiles Dieu, second pouvoir, et « Creuser la rivière » : pas encore implémentés.
- Plateau : face A (3–5 joueurs) / face B (1–2 joueurs) annoncées, pas encore de visuels ; l'app utilise encore `board23` / `board45` (2–5 joueurs) et une valeur de dévoration fixe (3). L'image du plateau affiche encore « 0 = 5 PV ⚖ ».
- Illustrations des 53 cartes remplacées le 30/11 (scènes et titres de la feuille Google « Duat — scènes de vie des 53 cartes Vie », dossier Drive de l'auteur) : `assets/a1–a53.jpg` (360×360, `?v=51`), titres dans `TITLES` (ui.js). Les visuels complets `assets/cards/` (stats) ne sont pas encore refaits.
- Idées de scoring proposées mais non retenues pour l'instant :
  - 4 PV par paire ❤ noir + ❤ blanc ;
  - X PV par Gardien ;
  - 2 PV par type d'icône différent ;
  - X PV par carte posée en haut ;
  - Balance graduée (15 PV à écart 0, 8 PV à écart 1) ;
  - 12 PV à écart exactement 2 ;
  - X PV par Gardien non revendiqué.
- Option : utiliser les vrais visuels (`assets/cards/`) aussi dans le jeu et le catalogue (pour l'instant, seulement dans les stats).

## Tests (scripts recréables)

Tests Playwright sur `http://localhost:8765/index.html` :
- partie complète ;
- 300 simulations dans les stats ;
- parcours en italien ;
- onglet d'entraînement ;
- tutoriel dans chaque langue.

Vérifier chaque fois qu'il n'y a aucune erreur JavaScript (`pageerror`).
