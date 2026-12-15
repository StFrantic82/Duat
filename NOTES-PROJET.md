# Duat — notes de reprise du projet

Ce document résume tout ce qu'il faut savoir pour reprendre le développement de l'app Duat dans une nouvelle conversation.
Dernière mise à jour : 30/11/2026.

## Liens

- **App sur GitHub Pages :** https://stfrantic82.github.io/Duat/ (dépôt `StFrantic82/Duat`, branche `main`, racine)
- **Artifact claude.ai :** https://claude.ai/artifact/43yjU9BUXGpgjMhJm5STJe
  - slug `18b5ddb1-2365-470c-a016-5f1447603d8f`
  - dernière version publiée : `1796752137-cb30` (à vérifier avec `get_artifact` avant de republier)

## Règle permanente de l'auteur

**Les 2 versions (artifact claude.ai ET GitHub) doivent toujours être mises à jour en même temps**, avec les mêmes fichiers. Les deux liens sont donnés à chaque mise à jour.

Méthode suivie :
1. Modifier, puis tester en local (`python3 -m http.server 8765` + Playwright).
2. Publier les fichiers modifiés sur l'artifact (`publish_files`, `mode: patch`, `base_version` = version en ligne).
3. Copier les mêmes fichiers dans le clone du dépôt, faire un commit (auteur `StFrantic82 <StFrantic82@users.noreply.github.com>`) et un push sur `main`.
4. Vérifier que les fichiers sont identiques des deux côtés.
5. Augmenter le paramètre anti-cache `?v=N` dans `index.html` (et sur les images remplacées sans changer de nom) à chaque version (actuellement **v=51**, style.css v=54 : titres des cartes en Papyrus si installée, fond de carte texturé papyrus).
6. **Google Sheet « Duat – données du jeu »** (https://docs.google.com/spreadsheets/d/1eOYpk2vKfcOk8CMg1I21EQ8ZiTEGzQifGEVsCq5wpus) : demande permanente de l'auteur (10/12/2026), il doit **toujours refléter l'état actuel du jeu dans l'app**. À chaque changement de données (cartes, Personnages, Gardiens, Balance) ou de rapport, lancer `python3 tools/sheet_rows.py` et réécrire les plages : 'Cartes Vie'!C2:I54, 'Personnages'!C2:I11, 'Cartes Dévotion'!A2:J31 (30 cartes), 'Gardiens'!C2:G10, 'Balance'!A1:B5 (titres et noms en colonne B inchangés ; colonnes de puissance issues du dernier rapport report-v8.js).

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
| `assets/` | images : `gods/D1–D3.jpg` (+ `b` = dos) tuiles Dieu, `gback.jpg` dos commun des Gardiens neutres, `g6a–g10a` Gardiens neutres, jetons Râ `t*.png` (+ `tBAL.png`, `tback.png`), `a1–a60.jpg` (illustrations recadrées), `cards/c1–c60.jpg` (vrais visuels complets, utilisés dans les stats), `p01–p12.jpg` (12 personnages de départ, 600×600, cartouches et scoring dessinés sur l'image), `g1a/b–g8a/b` (Gardiens), `board23/45.jpg`, icônes `i*.png`, jetons `t*.png`, marqueurs Ba `ba_*.png`, `cranio.png` (logo de l'éditeur) |

Stockage local du navigateur :
- `duat_stats_v4` (v2 du 03/12 ; v3 = règles du 30/11) : statistiques, 5 000 parties au maximum (v2 = anciennes règles) ;
- `duat_ai_w_v2` (+ `_new`) : réglages appris de l'IA, par groupe de personnages ;
- préférences : langue, groupe de personnages, niveau des IA.

## Crédits

Un jeu de **Johannes Goupy & Matthieu Verdier**, édité par **Cranio Creations**. Le logo a été découpé sur la couverture de Minikin City et apparaît sur la page d'accueil.

## Règles telles qu'implémentées (version 2 du 03/12/2026)

Source : texte de règles + visuels envoyés par l'auteur le 03/12 (relevé complet dans `tools/cartes-v2.txt`).

- **Matériel :** plateau recto verso (A 4–5 j, B 2–3 j), 9 Gardiens, 12 Personnages, 53 cartes Vie, 24 cartes Dévotion, 25 Scarabées, 1 âme + 5 marqueurs Gardien par joueur. **Plus de Dieux, de jetons Râ ni d'Horus.**
- **Icônes :** R1 Agriculture, R2 Artisanat, R3 Connaissance, CN/CB cœurs, SC scarabée, AK Ankh, ⚖ Balance (scoring).
- **Personnages (version officielle du 07/12) :** 7 personnages sans numéro, distribués au hasard (les 12 du 03/12 sont supprimés, images `p08–p12` effacées). Données dans `CHARS` (engine.js) : `L`/`R` = cartouches ; `SC` = scarabée dessiné hors cartouche = +1 jeton au départ ; `C` = scoring toujours actif, compté sur tout le jeu, ou `{t:"bal"}` = 1 Balance. Colonne « Personnage » (`chr`) dans le score. Stats : `duat_stats_v6`.
  - Sennedjem, Artisan : CN CN | R1 · 1 PV / Artisanat ; Méryt, Paysanne : R2 | CB CB · 1 PV / Agriculture ; Ouserhat, Prêtre : CN | R3 · 2 PV / Ankh ; Khéty, Scribe : R1 | CB · 1 PV / Connaissance ;
  - Nébet, Juge : R3 | R2 · ⚖ ; Isetnofret, Embaumeuse : CN | (Scarabée) · 2 PV / cœur blanc ; Amenemhat, Intendant : (Scarabée) | CB · 2 PV / cœur noir.
  - **Gardiens révélés à la fin de leur manche** (`isRev`), pour voir pendant la manche la ressource du dos qui classe les joueurs.
  - **Ordre de la manche 1 tiré au hasard** (marqueurs Bâ : 1er joueur en haut). Scarabées de départ selon la place : **1, 2, 2, 3, 3** (`START_SC`, depuis le 03/12 au soir ; 1, 2, 3, 3, 3 compensait trop une fois l'IA privée des Gardiens cachés), + scarabées du personnage.
- **Rivière :** 4 cartes à 2–3 j (0,0,1,2), 5 à 4 j (0,0,1,1,2), 6 à 5 j (0,0,1,1,2,2). 1 scarabée sur la carte restante la plus à gauche en fin de manche.
- **Pose :** gauche / droite = ce côté + scoring ; haut = les deux côtés, sans scoring ; bas = scoring seul, qui compte **tout le jeu** (confirmé). Direction imposée gratuite, toute autre direction 1 scarabée.
- **Effets immédiats** des icônes visibles de la carte posée : chaque SC = +1 scarabée ; un AK visible = pioche de N cartes Dévotion (N = tous les Ankh de son jeu, carte posée comprise), on en garde 1, les autres sous la pioche. Les icônes hors cartouche fonctionnent comme les autres (visibles selon le côté).
- **Dévotion :** la carte gardée se pose où on veut (gauche, droite ou haut), gratuitement, sans direction imposée ; elle ne redéclenche pas de pioche. Ids 101–124 dans le moteur.
- **Gardiens :** 7 tirés parmi 9, face cachée ; le dos indique la ressource du pilier (1–3 Agriculture, 4–6 Artisanat, 7–9 Connaissance). Le 1er est révélé à la mise en place, puis un par manche. Revendication d'un Gardien révélé d'une porte franchie : **les deux exigences**, 1 scarabée = 1 symbole manquant ; 2 joueurs max par Gardien (1er = PV hauts, 2e = PV bas), 5 Gardiens max par joueur, un seul par tour.
- **Pilier :** niveau = nombre d'icônes de la ressource du dos (0 à 7+) ; manche 8 = pilier du Jugement selon l'écart (1/2/3+).
- **Jugement :** écart ≥ 3 = dévoré. Balance (⚖ visibles, 1 à 5+) : écart 0 = 1/4/9/16/25, écart 1 = 1/3/6/10/15, écart 2 = 1/2/3/4/5.
- **Score :** scorings des cartes + Gardiens + Balance + **1 PV par scarabée**. Égalité : le plus de cœurs, sinon victoire partagée.
- **Cartes :** carte 19 = 7 PV / 2 Ankh ; 41–43 = PV par Ankh ; 20–22 = PV par ressource ; 49 = 16 PV par **paire** de Connaissance.

## IA

- **Informations cachées (03/12)** : l'IA ne voit pas les Gardiens face cachée (seulement la ressource du dos). Dans les parties imaginées (`cloneG`), la pioche Vie et la pioche Dévotion sont mélangées, et chaque Gardien caché est remplacé au hasard par un Gardien inconnu de même dos. `evalPlace` ne compte que les Gardiens révélés pour le bonus « Gardien presque atteint ».

- **Niveau Facile :**
  - heuristique `evalPlace` avec des poids entraînables (`DEFAULT_W`, `DEFAULT_W_NEW`) ;
  - fonction « danger d'Ammit » qui lui fait éviter d'être dévorée.
- **Niveaux Avancé et Expert (`mcChoose`) :**
  - pour les meilleurs coups candidats, l'IA joue la fin de la partie dans sa tête (pioche rebattue, tous les joueurs en IA Facile) et garde le meilleur résultat moyen ;
  - même méthode pour revendiquer un Gardien (`mcClaim`) ;
  - réglages dans `LEVELS` : Avancé `{K:5,B:40,min:1,max:12,beta:8}`, Expert `{K:8,B:250,min:8,max:40,beta:8}`.
- **Entraînement v2 (03/12) :** poids réentraînés hors ligne pour les règles v2 (2 chaînes × ~870 générations de 300 parties, puis 2 chaînes × ~650 générations de 400 parties ; méthode identique à l'onglet « Entraîner l'IA »). Les nouveaux poids gagnent 1,28× plus souvent qu'attendu face aux anciens (20 000 parties). Clés inutilisées (Dieux, Horus, Râ) retirées ; nouvelle clé `ankh`. Poids enregistrés dans le navigateur : clé `duat_ai_w_v3` (les anciens réglages entraînés ne sont plus chargés). Expert contre Facile : ~1,5× les victoires attendues (120 parties, à confirmer).
- **Force mesurée contre l'IA Facile** (règles du 30/11, égalité ≈ 43 %) : Avancé ≈ 58–60 %, Expert ≈ 74–76 % de victoires.
- **Où chaque niveau sert :**
  - page d'accueil : choix du niveau, Expert par défaut ;
  - **stats : simulations toujours en IA Expert** (choix de l'auteur, c'est elle qui sert aux réglages du jeu), filtre par niveau, Expert par défaut ;
  - tutoriel : Facile.
- **Onglet « Entraîner l'IA » :** un challenger aux poids modifiés affronte l'IA actuelle et la remplace s'il gagne nettement mieux.

## Analyses d'équilibrage (simulations)

- **03/12, règles v2** : analyse complète dans `Duat-analyse-equilibrage-v2.pdf` (envoyée à l'auteur). 1er joueur très favorisé avec 1 scarabée chacun → corrigé par l'ordre aléatoire + scarabées 1/2/3. Gardiens = levier principal ; Balance faible ; carte 49 très forte ; cartes 41–43 (Ankh) faibles ; 3–5 % de joueurs dévorés.
- Feuille de score imprimable (6 par A4) faite le 03/12, avec une ligne Personnage (pas dans le dépôt).

> Toutes les analyses ci-dessous datent d'avant la v2 du 03/12 (à refaire). Analyses faites **avant** les règles du 30/11 (Horus, Balance au carré, 10 Gardiens, cartes 7–15, 54–60 retirées) : à refaire. Les stats sont stockées dans `duat_stats_v5` depuis les nouveaux personnages (03/12) ; `duat_stats_v3` depuis le 30/11 (les anciennes restent dans `duat_stats_v2`).

- Les Gardiens font environ 13 % du score. Les gagnants en prennent environ 2,3 contre 1,3 pour les perdants, même quand ils valent 4 PV : on les garde à **7 PV**.
- Scorer sur les cœurs rapporte plus, mais l'auteur le veut ainsi (risque / récompense avec Ammit). L'IA est très prudente : environ 0,5 % de joueurs dévorés.
- Les cartes 1–3 (sans scoring, riches en icônes) gagnent beaucoup, surtout posées en haut. La carte 3 est peut-être trop forte.
- Le scoring Connaissance (31–34) est faible : il n'y a que 20 icônes Connaissance dans le paquet.
- Le joueur qui commence la 1re manche gagne environ 45 % des parties, pour environ 29 % attendus. C'est l'avantage le plus marqué, en partie corrigé par les personnages recommandés.
- **Cartes 54–60, à surveiller :**
  - 57 (set) est un peu faible (environ 22 %, pour une moyenne d'environ 28 %) : pourrait passer à 8 PV ;
  - les cartes Dieu 54–56 valent surtout posées en bas.

## Points en attente / idées

- **Stats (07/12)** : clé `duat_stats_v7` (remise à zéro après les changements du 07/12) ; simulations au choix en IA Facile / Avancée / Expert ; ligne « Scoring du Personnage » dans le détail des points ; bonus et PV du Personnage dans le tableau des personnages ; « Joueurs par Gardien » dans le tableau des Gardiens. Les poids de l'IA n'ont pas été réentraînés pour les règles du 07/12.

- **07/12 : 29 cartes Dévotion** (se posent n'importe où, y compris en bas sans symbole visible ; ids 101–129, format `RAW_DEV` = "gauche|droite", jusqu'à 2 symboles par côté ; un SC hors cartouche visible donne 1 Scarabée). Les 24 anciennes sont supprimées. Visuels `assets/cards/d101–d129.jpg`.

- **07/12 : Gardiens et Balance** : nouveaux visuels des 9 Gardiens (`g1a–g9a.jpg`), mêmes exigences, PV 10/5 (1, 4, 7), 8/4 (2, 5, 8), 6/3 (3, 6, 9). Le 1er qui revendique prend les PV hauts, **tous les suivants** les PV bas (`MAX_CLAIMS = Infinity`) ; **4 marqueurs** par joueur. Nouveau plateau (`board23/45.jpg`) avec le barème de Balance **0 : 4/9/16/25/36 · 1 : 2/5/9/14/20 · 2 : 1/2/3/4/5**, 5 ⚖ au plus.

- **07/12 : 14 cartes modifiées par l'auteur** (visuels fournis), détail en fin de `tools/cartes-v2.txt` : cartes 1, 2, 3 retrouvent leur ressource mais 1 et 2 reçoivent un scoring ⚖ (elles perdent donc des symboles si posées en haut) ; 13 = 9 PV + ⚖, 14 = Ankh + 8 PV + ⚖ ; cœurs baissés (35 : 2/CN, 36 : 3/CN, 37 : 4/CN, 38 : 2/CB, 39 : 3/CB, 40 : 4/CB) ; ressources remplacées par des Ankh sur 14, 30, 32, 36, 39, 48 ; 35 : Artisanat au lieu de Connaissance.

- **Sennedjem** : 3 PV / paire trop faible (0,84 Avancée), 4 PV / paire trop fort (1,20 Avancée, 1,25 Facile) ; 5 PV / triple donne 1,07 (Facile). L'auteur trouve ça peu « clean » : à revoir plus tard. Prêtre un peu haut (1,06 Avancée, 1,14 Facile) : à surveiller.

- **Baisses de scorings du 03/12** (visuels fournis) : carte 22 = 3 PV par paire de ressources, 46 = 7 PV / 2 Artisanat, 47 = 12 PV / 3 Artisanat. Les cartes 37, 40, 51 et 53 gardent leur scoring (l'auteur récompense le risque d'Ammout). Cartes 1, 2, 3 et 6 : une ressource retirée chacune (1 et 2 : un Artisanat ; 3 : une Agriculture ; 6 : une Connaissance ; visuels fournis). Piste non retenue pour l'instant : Méryt 3 PV / paire et Sennedjem 4 PV / paire. Valeur d'un symbole présent dès le départ (IA Facile) : Connaissance +9,5 PV, Artisanat +7,5, Agriculture +6,3, cœur blanc +4,5, cœur noir +3,9, jeton Scarabée +3,3, Ankh +2,1.
- **Balance** : le barème ne doit pas changer (choix de l'auteur). Trop peu de ⚖ en jeu ; piste testée la plus efficace : cartes 3–5 et 10–15 à 2 ⚖, ⚖ sur les cartes paires 20–38, barème prolongé jusqu'à 7 ⚖ (36/49, 21/28, 6/7). Non appliqué.

- Carte 49 : **16 PV par triple** de Connaissance (confirmé par l'auteur le 03/12).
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
- Depuis le 03/12, les cartes Vie du jeu et du catalogue utilisent les visuels complets de l'auteur (`assets/cards/c1–c53.jpg`) ; les parties qui ne comptent pas sont voilées (`.dz`). Les 24 cartes Dévotion aussi (`assets/cards/d101–d124.jpg`, même ordre que `RAW_DEV`), nouveau dos `devback.jpg`. Zoom au survol : ~280 px max.

## V8 du jeu (10/12/2026) — RÉFÉRENCE ACTUELLE
- Source de vérité : tableur de l'auteur « DUAT-V8 » (Google Sheet 1B2ISOG2I2k2F83M8xnXMBCAccxFzJMPcCAlt2N1DEFo). Les sections « Rééquilibrage », « 12 Personnages » et « Passe d'équilibrage » plus bas sont remplacées par la V8 (historique seulement).
- Cartes Vie : onglet « Cartes Vie - V3 » repris tel quel (D1 → AK, DD → AK AK) ; visuels régénérés provisoirement par /home/claude/ana/life/gen.py.
- 29 cartes Dévotion sans scoring (ressources seules, centre vide) : visuels originaux de l'auteur (d101–d129, restaurés depuis le commit 6480308~1).
- 10 Personnages : Sennedjem, Méryt, Ouserhat, Khéty, Nébet, Isetnofret, Amenemhat (visuels d'origine, Méryt/Khéty retouchés) + 3 sans nom dans le tableur, nommés provisoirement Nakht (Batelier), Henouttaouy (Marchande), Tiy (Faiseuse d'amulettes) avec d'anciennes illustrations.
- Gardiens 10/5, 8/4, 6/3. Balance (5 ⚖ au plus) : écart 0 = 3/7/12/18/25 ; écart 1 = 2/5/8/11/15 ; écart 2 = 1/2/3/4/5 (onglet « Plateau », pas le texte MECA qui a encore les anciennes valeurs).
- Non repris : MECA parle de 8 Personnages, 1 Scarabée chacun et ordre par numéros — l'app garde l'ordre aléatoire et les Scarabées de départ 1/2/2/3/3 (à confirmer avec l'auteur).
- Simulation de référence V8 (20 000 parties, IA Facile) : moyenne 88,7, gagnant 106,3 ; sd persos 0,164 (Khéty 1,40 fort, Nébet 0,77 faible) ; sd cartes Vie 0,244 (fortes 1, 2, 3, 6, 22, 36, 39 ; faibles 12, 13, 15, 16) ; Dévotion posée en haut 91 %. Équilibrage à faire plus tard.
- Google Sheet « Duat – données du jeu » réécrit avec la V8 + colonnes de puissance. Stats : duat_stats_v10. TTS v23. Print & Play et feuilles de score régénérés.

## V8-6EQ (15/12/2026) — RÉFÉRENCE ACTUELLE
Tableur : https://docs.google.com/spreadsheets/d/1G83LVKApkiqhQVoVb6-mHNXEkp5yHd8yrqfYm8MDudc (export : uploads/e2bd42ba-DUAT-V8-6EQ).
- Nouveau type de scoring « double » : « 1PV/ R1 + 1PV/ R3 » → C.also (parseCenter, perPV, IA, effHTML, life/gen.py ; Balances sur une 2e ligne si double scoring + Balance).
- Dévotion 19 = 1 PV/Agri + 1 PV/Arti ; 20 = Agri + Conn ; 21 = Arti + Conn.
- Vie 20 = R1 AK | 1 PV/Agri + 1 PV/Conn | — ; 21 = — | 1 PV/Arti + 1 PV/Conn + 2 ⚖ | R3 SC ; 22 = CN R2 | 1 PV/Agri + 1 PV/Arti + ⚖ | CB ; 26 = SC CN | 3 PV/Agri | SC CB.
- Mini PnP des modifs : tools/pnp_maj.py 20 21 22 26 d19 d20 d21 p- (OUT=…, TAG=…).

## V8-5EQ (14/12/2026)
Tableur : https://docs.google.com/spreadsheets/d/1dVEDh3sXu4764LxpINUjU-DJOJtjcaIKRTzzPbcXQ0I (export texte : uploads/b9fe3276-DUAT-V8-5EQ).
- 30 cartes Dévotion refaites : de nouveau des PV au centre (1–14 et 25–29 : 1 à 3 PV fixes ; 15, 16, 24, 30 : Balance ; 17–23 : 1 PV par icône). Elles se posent toujours comme une carte Vie.
- Cartes Vie : 1 = CN CN AK | 2 PV | R1 R1 ; 2 = R2 R2 | 1 PV | CB CB AK ; 3 = CN R3 | 1 PV + Balance | CB R3 ; 34 = AK | 4 PV / R3 | SC.
- Visuels : life/gen.py (c1, c2, c3, c34) et dev/gen2.py (d101–d130) relancés ; Print & Play refait.
- Modifs du 15/12 : Dévotion 28 et 29 → 2 PV ; Nébet = 2 Balances (C: {t:"bal", n:2}, visuel p05 avec deux « (⚖) ») ; carte Vie 22 = 1 PV par ressource + Balance ; carte Vie 26 = Scarabée à droite.
- Visuels « clean » des 10 Personnages fournis le 15/12 (assets/p01–p10, 744 px). Noms échangés pour suivre ces visuels : id 2 = Khéty (R2 | CB CB · 1 PV / Connaissance), id 4 = Méryt (CN | R3 · 1 PV / Agriculture).
- Cartes Dieu (petites cartes 41 × 63 mm) : idée abandonnée le 14/12, fichiers retirés (encore dans l'historique git, commit d39d2bc).

## V8-4EQ (11/12/2026)
- Tableur de l'auteur « DUAT-V8-4EQ » (Google Sheet 1WiwteXRpRSF2oTEo3H2mzUXiIZc47C8ZDej8y-0tKPs).
- Cartes Vie : 1 = 3 PV, 2 = 1 PV, 3 = 2 PV (Ankh passé à gauche) ; 4 droite Scarabée + Connaissance ; 23 gauche cœur noir + Ankh ; 27 droite cœur blanc + Ankh ; 29 droite cœur blanc + 2 Scarabées ; 34 droite 2 Scarabées.
- Nébet : Artisanat + Scarabée à droite (1 Scarabée de plus au départ ; Scarabée ajouté sous le cartouche de p05).
- Rapport V8-4EQ (report-v8.js, print/duat-rapport-v8-4eq.pdf) avec focus cartes 1-3 (variantes sans Ankh / sans les PV). Stats : duat_stats_v13. TTS v34.

## Visuels finaux des Gardiens et du plateau (11/12/2026)
- 9 Gardiens + 3 dos (dos 1-3 « + Agriculture », 4-6 « + Artisanat », 7-9 « + Connaissance ») et plateaux 2-3 / 4-5 joueurs fournis par l'auteur (7087 × 1417, Balance 1 / 3 / 6 PV déjà imprimée). Données identiques au moteur.
- tts/guardian*_orig.jpg, guardian*.jpg, guardian_back*.jpg, board*_orig.jpg et board*.jpg = ces visuels ; assets/g*a.jpg, gb*.jpg (236 × 590) et board*.jpg (2600 × 520) en sont réduits.
- Print & Play : Personnages en 8 × 8 cm, 6 par page A4 paysage, chaque page suivie de celle des dos en miroir (recto-verso bord long).
- Drive partagé (1Ajw25NNrRBy1_u7v2ztNNypZV9-bPn5C) : y déposer le Print & Play en version allégée (`PNP_LIGHT=1 python3 tools/pnp_build.py` → print/duat-print-and-play-leger.pdf, < 7 Mo, limite du connecteur Drive, sans les règles) et les règles FR à part.
- tools/patch_values.py est obsolète (il s'arrête tout de suite) : ne plus réécrire les valeurs sur ces images.

## V8-3EQ (10/12/2026)
- Tableur de l'auteur « DUAT-V8-3EQ » (Google Sheet 1s-WAHHndK72O9FBSprpzz0VB-_10DQWkpE51NwFeTIg).
- Balance : 6 PV par ⚖ à écart 0 (onglet Plateau, MODIF ; le texte MECA dit encore 5), 3 PV à écart 1, 1 PV à écart 2.
- 30 cartes Dévotion avec scoring en bas (⚖, 1 PV par icône, 2 ou 4 PV), posées comme une carte Vie ; visuels générés par /home/claude/ana/dev/gen2.py sur l'illustration d'origine (base_d101.jpg).
- Cartes Vie : 1, 2, 3 sans Scarabée ; 5 = deux ⚖ ; 6 gauche Connaissance ×2 ; 9 = 4 PV + 2 ⚖ ; 21 = 1 PV par ressource + ⚖ ; 22 = cœur noir | 1 PV par ressource | cœur blanc ; 45 droite Ankh. « Balance Balance » = { t: "bal", n: 2 }.
- Personnages : Ouserhat Artisanat | cœur blanc ; Khéty cœur noir | 1 PV par Agriculture | Connaissance ; Nébet Agriculture | Artisanat ; Nakht Agriculture + Connaissance ; Tiy Connaissance + Scarabée (cartouches repeints par /home/claude/ana/chars/v8b.py et v8.py).
- Rapport relancé (version « V8-3EQ ») avec les cartes Dévotion (posées, victoires, PV, côtés). Stats : duat_stats_v12. TTS v31.
- Rapport complet en PDF vectoriel : `python3 tools/report_pdf.py` → print/duat-rapport-<version>.pdf, déposé dans le dossier Drive partagé 1Ajw25NNrRBy1_u7v2ztNNypZV9-bPn5C.

## V8-2EQ (10/12/2026)
- Tableur de l'auteur « DUAT-V8-2EQ » (Google Sheet 1FCsTxPqg9V7Kqz8IzgVjB7mElBqsLzDffqshE8F27lg).
- Balance : chaque ⚖ visible vaut 5 PV (écart 0), 3 PV (écart 1), 1 PV (écart 2), sans limite ; écart 3+ = dévoré (engine.js BAL_RATE).
- Cartes Vie modifiées : 1, 2, 3 sans scoring ; 6 droite Ankh + Agriculture ; 12 = 7 PV + 2 ⚖ (parseCenter compte les « (Balance) ») ; 16 gauche Scarabée + cœur noir ; 17 droite Scarabée + cœur blanc ; 19 = 7 PV / 2 Ankh ; 22 sans icônes ; 28 gauche cœur noir + Ankh ; 31 droite cœur blanc + Ankh ; 36 gauche Ankh ; 39 droite Ankh ; 45 = 8 PV / 3 Agriculture + ⚖.
- Personnages : Khéty gauche Connaissance ; Tiy gauche Agriculture + Scarabée, droite Scarabée + Artisanat (2 Scarabées de plus au départ). Noms des 3 derniers toujours « ??? » dans le tableur (provisoires : Nakht, Henouttaouy, Tiy).
- Plateaux (× 5 / × 3 / × 1 PV par ⚖), feuille de score (ligne Balance ajoutée), règles, tutoriel, TTS v30, Print & Play et Google Sheet à jour. Stats : duat_stats_v11.
- Rapport relancé (report-v8.js, version « V8-2EQ ») avec la répartition des joueurs selon le nombre de ⚖ visibles (0 à 5+).

## Rapport V8 dans l'onglet Stats (10/12/2026)
- Bouton « Rapport V8 (20 000 parties) » : 10 000 parties à 2 et 10 000 à 4 joueurs, toutes les IA en mode blocage (engine.js : p.block = 0,6 → denyMap, valeur de la carte pour l'adversaire qui en profiterait le plus, meneur ×1,25). Données figées dans report-v8.js, produites par /home/claude/ana/rep/sim.js + merge.py.
- Export PDF de l'onglet (Stats ou Rapport) : html2canvas + jsPDF embarqués dans vendor/ (pas de CDN), repli sur la fenêtre d'impression.
- Filtre « Niveau des IA » par défaut sur « Tous » (les simulations Facile n'apparaissaient plus).
- Cartouches des cartes Vie et des nouveaux Personnages d'un seul tenant (rangée étirée, plus de rebord entre deux icônes).
- D1 du tableur = Ankh (Anubis ne fait plus partie du jeu, la légende « ANUBIS D1 » du tableur est un reste).

## Rééquilibrage Balance (10/12/2026) — appliqué
- Tables ⚖ (6 au plus) : écart 0 = 1/4/9/16/25/36, écart 1 = 1/3/6/10/15/21, écart 2 = 1/2/3/4/5/6.
- Gardiens : 10/5 → 5/2, 8/4 → 4/2, 6/3 → 3/1.
- Scorings des cartes 20–53 environ divisés par 2 (voir RAW_CARDS) ; plusieurs « X PV / symbole » deviennent « X PV / paire ». Cartes 1–19 (Balance) inchangées.
- Khéty : 2 PV / Connaissance ; Ouserhat : 3 PV / paire d'Ankh.
- IA : une ⚖ vaut le gain marginal de la table (balGain, BALW = 1,3) au lieu d'un poids fixe.
- Simulation (IA Facile, 16 000 parties) : score moyen 59 / gagnant 70 ; sd persos 0,075, sd cartes 0,17 ; taux de victoire plat selon le nombre de ⚖.
- Restent : cartes 1–3 trop fortes (1,4–1,6), 4/5/9/12 faibles (~0,8). Visuels (cartes, Gardiens, plateau) à mettre à jour par l'auteur.
- Stats : clé duat_stats_v8.

## 12 Personnages, 28 cartes Dévotion, Gardiens remontés (10/12/2026)
- Gardiens : 8/4, 6/3, 4/2 (l'auteur veut qu'on se batte pour eux).
- 12 Personnages (remplacent les 7) : Sennedjem 3 PV/paire d'Artisanat · Méryt 1 PV/Agriculture · Ouserhat 3 PV/paire d'Ankh · Khéty 2 PV/Connaissance · Nébet ⚖ · Isetnofret 6 PV/paire de cœurs blancs (cœur noir | Scarabée) · Amenemhat 3 PV/4 ressources (+2 Scarabées) · Nakht 6 PV/paire de cœurs noirs (Scarabée | cœur blanc), miroir d'Isetnofret : pas de PV fixes, et tout scoring en cœur blanc a son équivalent en cœur noir (cartes 52/53 alignées sur 50/51 : 4 et 7 PV) · Henouttaouy 2 PV/série · Rekhmirê 3 PV/Gardien · Néferet 1 PV/⚖ · Tiy 1 PV/Ankh (+2 Scarabées). Visuels provisoires (anciennes illustrations retouchées, tools : /home/claude/ana/chars/gen.py).
- 28 cartes Dévotion "gauche|centre|droite" : le centre est un scoring (ou une ⚖) qui compte à gauche/droite/en bas, comme une carte Vie. Visuels provisoires générés (/home/claude/ana/dev/gen.py). « ? » gris = n'importe quelle ressource.
- Simulation (IA Facile, 12 000 parties) : sd persos 0,05 (0,92–1,09) ; poses Dévotion L 31 % / R 24 % / haut 38 % / bas 7 %, chaque carte a au moins 2 poses fréquentes (sauf 1–6 : côté ou haut).
- Moteur : icône GUARD (Gardiens revendiqués) utilisable dans les scorings ; halfCounts compte GUARD.
- Google Sheet des données du jeu (Vie, Dévotion, Personnages, Gardiens, Balance) : https://docs.google.com/spreadsheets/d/1eOYpk2vKfcOk8CMg1I21EQ8ZiTEGzQifGEVsCq5wpus (dossier Drive 1Ajw25NNrRBy1_u7v2ztNNypZV9-bPn5C), écrit à partir du moteur le 10/12, avec colonnes de puissance (taux de victoire relatif, niveau, PV moyens, poses) issues de 20 000 parties simulées.

## Passe d'équilibrage du 10/12 après-midi — appliquée
- Règles de construction (auteur) : cœur noir toujours à gauche, cœur blanc toujours à droite ; autant de cœurs noirs que blancs ; pour chaque autre icône (Agriculture, Artisanat, Connaissance, Scarabée, Ankh) autant à gauche qu'à droite — vérifié pour les cartes Vie (R1 14/14, R2 10/10, R3 9/9, SC 16/16, AK 10/10, CN 24 / CB 24) et Dévotion (5/5/5, SC 3/3, CN 10 / CB 10).
- Tableur de l'auteur « DUAT V7 / Cartes Vie - V3 » (Google Sheet 1bwZZ4DopQmu6mNKt2AA6a0jRMo6avaCnBKlung0XBv0) : carte 25 corrigée (cœur noir + Ankh à gauche) ; carte 6 gardée comme le visuel (1 seule Connaissance).
- Personnages : Amenemhat 1 PV / ressource et 1 Scarabée ; Ouserhat 4 PV / paire d'Ankh ; Isetnofret et Nakht 5 PV / paire ; Nébet +1 Scarabée ; Méryt un Scarabée au lieu de l'Artisanat.
- Cartes Vie modifiées : 1, 2, 3 (sans Ankh), 4, 5, 6 (⚖ seule), 8, 9 (6 PV), 12 (9 PV), 14 (6 PV), 25, 26, 27, 28, 29 et 33 (3 PV), 31, 34, 35/38, 37/40, 43, 45, 50/52 (5 PV).
- Dévotion : 8–17 et 24–25 respectent cœur noir à gauche / blanc à droite ; 13/17 2 PV par Gardien ; 24/25 3 PV ; 27 1 PV / série ; 28 « / | 1 PV / ⚖ | Scarabée ».
- Simulation (20 000 parties, IA Facile) : sd persos 0,04 (0,95–1,08), sd cartes Vie 0,13 (0,78–1,40), stats duat_stats_v9.
- Volumes de ressources des cartes Vie : Agriculture > Artisanat > Connaissance, comme le veut l'auteur (cible du tableur 29/24/19) → 28 (14/14), 24 (12/12), 20 (10/10) ; Ankh 20 (10/10). Ajouts sur 26, 34, 43, 45, 46, 53. sd cartes Vie 0,115.

## Print & Play et visuels mis à jour (10/12/2026)
- PDF Print & Play sans dos de cartes : print/duat-print-and-play.pdf (tools/pnp_build.py) — couverture, 2 plateaux de 60 × 12 cm en 3 parties de 20 cm (2 par page), Gardiens 4 × 10 cm avec leur dos tourné à 180° (7 par page A4 paysage, à plier), Gardiens recto + dos, 12 Personnages, 53 Vie, 28 Dévotion (63 × 63 mm, traits de coupe), marqueurs et Scarabées, feuilles de score (print/feuilles-de-score.pdf, barème à 6 ⚖), règles FR. Bouton « Print & Play » dans l'app.
- Cartes Vie : visuels provisoires régénérés depuis les originaux de l'auteur (cartouches et scoring redessinés d'après le moteur ; générateur /home/claude/ana/life/gen.py ; originaux dans l'historique git).
- Plateaux et Gardiens : tools/patch_values.py réécrit le barème Balance et les PV des Gardiens sur les images d'origine (tts/*_orig.jpg), puis met à jour assets/ (board45, board23, g1a…g9a).

## Tests (scripts recréables)

Tests Playwright sur `http://localhost:8765/index.html` :
- partie complète ;
- 300 simulations dans les stats ;
- parcours en italien ;
- onglet d'entraînement ;
- tutoriel dans chaque langue.

Vérifier chaque fois qu'il n'y a aucune erreur JavaScript (`pageerror`).

## Tabletop Simulator (09/12)
- Dossier `tts/` (servi par GitHub Pages) : images des decks/plateaux/Gardiens, `Duat.json` (sauvegarde à copier dans `~/Library/Tabletop Simulator/Saves`), `objects.json` + `dev.lua` (rechargement de développement).
- Générés par `tools/tts_build.py <version>` à partir de `tools/tts_global.lua` (script Global : boutons 2-5 joueurs → mise en place automatique : plateau, 7 Gardiens face cachée, offre de cartes Vie, ordre du tour aléatoire, personnages, Scarabées 1/2/2/3/3, 4 marqueurs Gardien).
- Cartes : CustomDeck Type 0, cartes carrées (scaleZ = scaleX × 2.17/3.08). Plateaux Custom_Tile scale 3.
- Validé en jeu à 4 joueurs (09/12, v5). Pièges TTS : GUID uniques obligatoires (cartes incluses), cartes carrées = taille du grand côté (3,08 u à l'échelle 1), Custom_Token tombent sur la tranche → marqueurs et Scarabées en Custom_Tile ronds (Type 2).
