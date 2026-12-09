# Génère la sauvegarde Tabletop Simulator de Duat (tts/Duat.json). Images servies par GitHub Pages.
import json, sys
BASE = "https://stfrantic82.github.io/Duat/tts/"
V = sys.argv[1] if len(sys.argv) > 1 else "1"
U = lambda f: BASE + f + "?v=" + V
CHAR_NAMES = ["Sennedjem, l'Artisan", "Méryt, la Paysanne", "Ouserhat, le Prêtre", "Khéty, le Scribe", "Nébet, la Juge", "Isetnofret, l'Embaumeuse", "Amenemhat, l'Intendant"]
GNAMES = ["Sobek", "Ouadjet", "Taouret", "Horus", "Sekhmet", "Khnoum", "Thot", "Anubis", "Heqet"]
COLORS = [("Blue", "blue", [0.12, 0.34, 0.75]), ("Yellow", "gold", [0.9, 0.7, 0.1]), ("Purple", "purple", [0.5, 0.25, 0.7]), ("Red", "red", [0.8, 0.15, 0.15]), ("Teal", "teal", [0.1, 0.6, 0.6])]
def T(x, y, z, ry=180, rz=0, s=1.0, sy=None):
    return {"posX": x, "posY": y, "posZ": z, "rotX": 0, "rotY": ry, "rotZ": rz, "scaleX": s, "scaleY": sy if sy is not None else s, "scaleZ": s}
def base(guid, name, tr, nick="", desc="", locked=False):
    return {"GUID": guid, "Name": name, "Transform": tr, "Nickname": nick, "Description": desc, "Locked": locked, "Grid": True, "Snap": True, "Autoraise": True, "Sticky": True, "Tooltip": True}
def tile(guid, nick, front, back, tr, thick=0.1, locked=False):
    o = base(guid, "Custom_Tile", tr, nick, locked=locked)
    o["CustomImage"] = {"ImageURL": front, "ImageSecondaryURL": back, "ImageScalar": 1.0, "WidthScale": 0.0,
                        "CustomTile": {"Type": 0, "Thickness": thick, "Stackable": False, "Stretch": True}}
    return o
def token(guid, nick, url, tr, thick=0.2):
    o = base(guid, "Custom_Token", tr, nick)
    o["CustomImage"] = {"ImageURL": url, "ImageSecondaryURL": "", "ImageScalar": 1.0, "WidthScale": 0.0,
                        "CustomToken": {"Thickness": thick, "MergeDistancePixels": 15.0, "StandUp": False, "Stackable": True}}
    return o
def deck(guid, nick, did, face, back, cols, rows, names, tr):
    cd = {str(did): {"FaceURL": face, "BackURL": back, "NumWidth": cols, "NumHeight": rows, "BackIsHidden": True, "UniqueBack": False, "Type": 0}}
    cards = []
    for i, n in enumerate(names):
        c = base("%s%02x" % (guid[:4], i), "Card", dict(T(0, 0, 0, 180, 180, tr["scaleX"]), scaleZ=tr["scaleZ"]), n)
        c["CardID"] = did * 100 + i; c["CustomDeck"] = cd; c["SidewaysCard"] = False
        cards.append(c)
    d = base(guid, "Deck", tr, nick)
    d["DeckIDs"] = [c["CardID"] for c in cards]; d["CustomDeck"] = cd; d["ContainedObjects"] = cards; d["SidewaysCard"] = False
    return d
O = []
CS = 0.92  # cartes rectangulaires TTS (2,17 × 3,08 à l'échelle 1) écrasées en carrés de ~2 unités
def TC(x, y, z): return dict(T(x, y, z, 180, 180, CS), scaleZ=CS * 2.17 / 3.08)
O.append(tile("b45001", "Plateau 4-5 joueurs", U("board45.jpg"), U("board45.jpg"), T(0, 3.8, 4, 180, 0, 3.0, 1.0), 0.2))
O.append(tile("b23001", "Plateau 2-3 joueurs", U("board23.jpg"), U("board23.jpg"), T(0, 3.8, 12, 180, 0, 3.0, 1.0), 0.2))
for i in range(9):
    O.append(tile("cc00%02x" % (i + 1), "Gardien %d · %s" % (i + 1, GNAMES[i]), U("guardian%d.jpg" % (i + 1)), U("guardian_back%d.jpg" % (i // 3 + 1)),
                  T(-26 + (i % 3) * 1.6, 4 + 0.2 * (i // 3), 17, 180, 180, 0.8), 0.06))
O.append(deck("aaa001", "Cartes Vie", 1, U("life.jpg"), U("life_back.jpg"), 10, 6, ["Vie %d" % (i + 1) for i in range(53)], TC(17.5, 4.5, -0.5)))
O.append(deck("aaa002", "Cartes Dévotion", 2, U("devotion.jpg"), U("devotion_back.jpg"), 6, 5, ["Dévotion %d" % (i + 1) for i in range(29)], TC(21, 4.5, -0.5)))
O.append(deck("aaa003", "Personnages", 3, U("characters.jpg"), U("characters_back.jpg"), 4, 2, CHAR_NAMES, TC(24.5, 4.5, -0.5)))
bag = base("aaa004", "Infinite_Bag", T(-18, 4.5, -0.5, 180, 0, 0.8), "Scarabées", "Réserve de Scarabées")
bag["ColorDiffuse"] = {"r": 0.1, "g": 0.55, "b": 0.5}
bag["ContainedObjects"] = [token("aab001", "Scarabée", U("scarab.png"), T(0, 0, 0, 180, 0, 0.22))]
O.append(bag)
for k, (col, img, rgb) in enumerate(COLORS):
    x = -27 + k * 1.3
    O.append(token("dd%02x01" % (k + 1), "Marqueur Âme (%s)" % col, U("ba_%s.png" % img), T(x, 4.2, 13, 180, 0, 0.3), 0.2))
    for j in range(4):
        O.append(token("de%02x%02x" % (k + 1, j + 1), "Marqueur Gardien (%s)" % col, U("ba_%s.png" % img), T(x, 4.2 + 0.3 * j, 11, 180, 0, 0.22), 0.12))
st = base("aaa005", "Custom_Token", T(0, 3.9, 17, 180, 0, 0.6), "Mise en place", "Choisissez le nombre de joueurs", locked=True)
st["CustomImage"] = {"ImageURL": U("scarab.png"), "ImageSecondaryURL": "", "ImageScalar": 1.0, "WidthScale": 0.0, "CustomToken": {"Thickness": 0.2, "MergeDistancePixels": 15.0, "StandUp": False, "Stackable": False}}
O.append(st)
note = base("aaa006", "Notecard", T(26, 3.9, 17, 180, 0, 1.0), "Duat — mise en place", "")
note["Description"] = ("1. Cliquez sur « 2 / 3 / 4 / 5 joueurs » (jeton Scarabée en bas).\n"
    "2. Le script choisit le plateau, place 7 Gardiens face cachée, l'offre de cartes Vie, distribue les Personnages, "
    "tire l'ordre du tour (marqueurs Âme sur le pilier S, 1er joueur en haut) et donne les Scarabées : 1, 2, 2, 3, 3 selon la place "
    "(+1 pour Isetnofret et Amenemhat).\n3. Chaque joueur reçoit 4 marqueurs Gardien. Un marqueur peut être dépensé comme un Scarabée (perdu).\n"
    "Pour recommencer : rechargez la sauvegarde.")
O.append(note)
lua = open(sys.argv[2] if len(sys.argv) > 2 else "/home/claude/duat/tools/tts_global.lua", encoding="utf8").read()
save = {"SaveName": "Duat", "EpochTime": 0, "Date": "", "VersionNumber": "v13.2.2", "GameMode": "Duat", "GameType": "", "GameComplexity": "",
        "Tags": [], "Gravity": 0.5, "PlayArea": 0.5, "Table": "Table_RPG", "Sky": "Sky_Museum", "Note": "", "TabStates": {},
        "LuaScript": lua, "LuaScriptState": "", "XmlUI": "", "ObjectStates": O}
json.dump(save, open("/home/claude/duat/tts/Duat.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
# Rechargement en cours de partie (développement) : /execute WebRequest.get(<url de dev.lua>, function(r) load(r.text)() end)
json.dump(O, open("/home/claude/duat/tts/objects.json", "w", encoding="utf8"), ensure_ascii=False)
open("/home/claude/duat/tts/dev.lua", "w", encoding="utf8").write(lua + """
-- rechargement depuis GitHub
for _, o in ipairs(getObjects()) do o.destruct() end
done = false
WebRequest.get(DEV_BASE .. 'objects.json', function(r)
  local list = JSON.decode(r.text)
  for _, o in ipairs(list) do spawnObjectJSON({json = JSON.encode(o)}) end
  Wait.time(function() onLoad() print('Duat rechargé : ' .. #list .. ' objets') end, 3)
end)
""")
print("objets", len(O))
