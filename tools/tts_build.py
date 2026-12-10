# Génère la sauvegarde Tabletop Simulator de Duat (tts/Duat.json). Images servies par GitHub Pages.
import json, sys
BASE = "https://stfrantic82.github.io/Duat/tts/"
V = sys.argv[1] if len(sys.argv) > 1 else "1"
U = lambda f: BASE + f + "?v=" + V
CHAR_NAMES = ["Sennedjem, the Craftsman", "Meryt, the Peasant", "Ouserhat, the Priest", "Khety, the Scribe", "Nebet, the Judge", "Isetnofret, the Embalmer", "Amenemhat, the Steward", "Nakht, the Boatman", "Henouttaouy, the Merchant", "Rekhmire, the Vizier", "Neferet, the Weaver", "Tiy, the Amulet Maker"]
GNAMES = ["Sobek", "Ouadjet", "Taouret", "Horus", "Sekhmet", "Khnoum", "Thot", "Anubis", "Heqet"]
COLORS = [("Blue", "blue", [0.12, 0.34, 0.75]), ("Yellow", "gold", [0.9, 0.7, 0.1]), ("Purple", "purple", [0.5, 0.25, 0.7]), ("Red", "red", [0.8, 0.15, 0.15]), ("Teal", "teal", [0.1, 0.6, 0.6])]
def T(x, y, z, ry=180, rz=0, s=1.0, sy=None):
    return {"posX": x, "posY": y, "posZ": z, "rotX": 0, "rotY": ry, "rotZ": rz, "scaleX": s, "scaleY": sy if sy is not None else s, "scaleZ": s}
def base(guid, name, tr, nick="", desc="", locked=False):
    return {"GUID": guid, "Name": name, "Transform": tr, "Nickname": nick, "Description": desc, "Locked": locked, "Grid": True, "Snap": True, "Autoraise": True, "Sticky": True, "Tooltip": True}
def tile(guid, nick, front, back, tr, thick=0.1, locked=False, shape=0):
    o = base(guid, "Custom_Tile", tr, nick, locked=locked)
    o["CustomImage"] = {"ImageURL": front, "ImageSecondaryURL": back, "ImageScalar": 1.0, "WidthScale": 0.0,
                        "CustomTile": {"Type": shape, "Thickness": thick, "Stackable": False, "Stretch": True}}
    return o
def token(guid, nick, url, tr, thick=0.2, stack=True):
    o = base(guid, "Custom_Token", tr, nick)
    o["CustomImage"] = {"ImageURL": url, "ImageSecondaryURL": "", "ImageScalar": 1.0, "WidthScale": 0.0,
                        "CustomToken": {"Thickness": thick, "MergeDistancePixels": 15.0, "StandUp": False, "Stackable": stack}}
    return o
def deck(guid, nick, did, face, back, cols, rows, names, tr):
    cd = {str(did): {"FaceURL": face, "BackURL": back, "NumWidth": cols, "NumHeight": rows, "BackIsHidden": True, "UniqueBack": False, "Type": 0}}
    cards = []
    for i, n in enumerate(names):
        c = base("f%d%04x" % (did, i), "Card", dict(T(0, 0, 0, 180, 180, tr["scaleX"]), scaleZ=tr["scaleZ"]), n)
        c["CardID"] = did * 100 + i; c["CustomDeck"] = cd; c["SidewaysCard"] = False
        cards.append(c)
    d = base(guid, "Deck", tr, nick)
    d["DeckIDs"] = [c["CardID"] for c in cards]; d["CustomDeck"] = cd; d["ContainedObjects"] = cards; d["SidewaysCard"] = False
    return d
O = []
CS = 1.0  # carte carrée : TTS prend le grand côté (3,08 unités à l'échelle 1)
def TC(x, y, z, s=CS): return T(x, y, z, 180, 180, s)
O.append(tile("b45001", "Board (4-5 players)", U("board45.jpg"), U("board45.jpg"), T(0, 3.8, 4, 180, 0, 3.0, 1.0), 0.2))
O.append(tile("b23001", "Board (2-3 players)", U("board23.jpg"), U("board23.jpg"), T(0, 3.8, 12, 180, 0, 3.0, 1.0), 0.2))
for i in range(9):
    O.append(tile("cc00%02x" % (i + 1), "Guardian", U("guardian%d.jpg" % (i + 1)), U("guardian_back%d.jpg" % (i // 3 + 1)),
                  T(18 + i * 1.2, 3.9, 19, 180, 180, 0.8), 0.06, locked=True))
O.append(deck("aaa001", "Life cards", 1, U("life.jpg"), U("life_back.jpg"), 10, 6, ["Life %d" % (i + 1) for i in range(53)], TC(17.5, 4.5, -0.5)))
O.append(deck("aaa002", "Devotion cards", 2, U("devotion.jpg"), U("devotion_back.jpg"), 6, 5, ["Devotion %d" % (i + 1) for i in range(28)], TC(21, 4.5, -0.5)))
O.append(deck("aaa003", "Characters", 3, U("characters.jpg"), U("characters_back.jpg"), 4, 3, CHAR_NAMES, TC(26, 4.5, -0.5, 1.25)))
bag = base("aaa004", "Infinite_Bag", T(-18, 4.5, -0.5, 180, 0, 1.5), "Scarabs", "Scarab supply")
bag["ColorDiffuse"] = {"r": 0.1, "g": 0.55, "b": 0.5}
bag["ContainedObjects"] = [tile("aab001", "Scarab", U("scarab_disc.jpg"), U("scarab_disc.jpg"), T(0, 0, 0, 180, 0, 0.45), 0.15, shape=2)]
O.append(bag)
for k, (col, img, rgb) in enumerate(COLORS):
    x = -28 + k * 2.2
    O.append(tile("dd%02x01" % (k + 1), "Ba marker (%s)" % col, U("ba_%s.png" % img), U("ba_%s.png" % img), T(x, 3.9, 14, 180, 0, 0.32), 0.2, locked=True, shape=2))
    for j in range(4):
        O.append(tile("de%02x%02x" % (k + 1, j + 1), "Guardian marker (%s)" % col, U("ba_%s.png" % img), U("ba_%s.png" % img), T(x, 3.9, 12 - 1.6 * j, 180, 0, 0.4), 0.15, locked=True, shape=2))
st = tile("aaa005", "Setup", U("scarab_disc.jpg"), U("scarab_disc.jpg"), T(0, 3.9, 16.5, 180, 0, 1.2), 0.2, locked=True, shape=2)
st["Description"] = "Choose the number of players"
O.append(st)
note = base("aaa006", "Notecard", T(28.5, 3.9, 7, 0, 0, 1.0), "Duat — setup", "")
note["Description"] = ("1. Click “2 / 3 / 4 / 5 players” (Scarab token at the top of the table).\n"
    "2. The script picks the board, places 7 face-down Guardians and the Life card offer, deals the Characters, "
    "draws the turn order (Ba markers on the left pillar, first player on top) and gives Scarabs: 1, 2, 2, 3, 3 by turn order "
    "(+ the scarabs drawn on the Character).\n3. Each player gets 4 Guardian markers. A marker may be spent as a Scarab (it is lost).\n"
    "4. At the end of each round, click “End of round”: the Guardian of that round is revealed, the remaining card slides to the left with +1 Scarab and the offer is refilled. Then place the Ba markers for the new turn order.\n"
    "To restart: reload the save. To keep a game in progress, use “Save As” with another name (do not overwrite Duat).")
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
  Wait.time(function() onLoad() print('Duat reloaded: ' .. #list .. ' objects') end, 3)
end)
""")
print("objets", len(O))
