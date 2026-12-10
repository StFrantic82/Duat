-- Duat · mise en place automatique (Tabletop Simulator)
DEV_BASE = DEV_BASE or 'https://stfrantic82.github.io/Duat/tts/'
local BOARD45, BOARD23 = 'b45001', 'b23001'
local LIFE, DEV, CHAR, SCBAG, SETUP = 'aaa001', 'aaa002', 'aaa003', 'aaa004', 'aaa005'
local GUARDS = {'cc0001','cc0002','cc0003','cc0004','cc0005','cc0006','cc0007','cc0008','cc0009'}
local COLORS = {'Blue','Yellow','Purple','Red','Teal'}
local CNAMES = {Blue='Bleu', Yellow='Jaune', Purple='Violet', Red='Rouge', Teal='Turquoise'}
local START_SC = {1, 2, 2, 3, 3}
local BW = 7087
local OFFER45 = {906, 1786, 2666, 3546, 4426, 5306}
local OFFER23 = {1786, 2666, 3546, 4426}
-- zones des joueurs : x, z, rotation Y (180 = joueurs du bas)
local AREAS = {
  [2] = {{-11,-12,180},{11,-12,180}},
  [3] = {{-21,-12,180},{0,-12,180},{21,-12,180}},
  [4] = {{-11,-12,180},{11,-12,180},{-19,14,0},{19,14,0}},
  [5] = {{-21,-12,180},{0,-12,180},{21,-12,180},{-19,14,0},{19,14,0}},
}
done = false

function onSave() return JSON.encode({done = done}) end

function onLoad(saved)
  if saved and saved ~= '' then
    local st = JSON.decode(saved); if st and st.done then done = true end
  end
  local s = getObjectFromGUID(SETUP)
  if not s or done then return end
  -- une partie déjà mise en place (sauvegarde écrasée) : pas de boutons
  if not (getObjectFromGUID(BOARD45) and getObjectFromGUID(BOARD23)) then
    done = true
    broadcastToAll('Duat : cette sauvegarde contient une partie déjà mise en place. Rechargez le fichier Duat.json d\'origine pour recommencer.', {1, 0.6, 0.4})
    return
  end
  for _, g in ipairs(GUARDS) do if not getObjectFromGUID(g) then done = true end end
  if done then broadcastToAll('Duat : il manque des Gardiens dans cette sauvegarde. Rechargez le fichier Duat.json d\'origine.', {1, 0.6, 0.4}) return end
  for n = 2, 5 do
    s.createButton({click_function = 'setup' .. n, function_owner = Global, label = n .. ' joueurs',
      position = {(n - 3.5) * 4.4, 0.3, 2.6}, rotation = {0, 0, 0}, width = 1800, height = 700, font_size = 360,
      color = {0.95, 0.88, 0.7}, font_color = {0.3, 0.18, 0.05}})
  end
end
function setup2() doSetup(2) end
function setup3() doSetup(3) end
function setup4() doSetup(4) end
function setup5() doSetup(5) end

local function shuffled(t) local r = {} for i, v in ipairs(t) do r[i] = v end
  for i = #r, 2, -1 do local j = math.random(i); r[i], r[j] = r[j], r[i] end return r end
local function area(a, dx, dz, y)
  if a[3] == 180 then return {a[1] + dx, y or 4.5, a[2] + dz} end
  return {a[1] - dx, y or 4.5, a[2] - dz}
end

function doSetup(n)
  if done then return end
  done = true
  local s = getObjectFromGUID(SETUP); if s then s.clearButtons() end
  math.randomseed(os.time())
  local big = n >= 4
  local board = getObjectFromGUID(big and BOARD45 or BOARD23)
  local other = getObjectFromGUID(big and BOARD23 or BOARD45)
  if other then other.destruct() end
  -- le plateau tombe sur la table, puis on le verrouille (sinon il flotte)
  board.setLock(false); board.setRotation({0, 180, 0}); board.setPosition({0, 3, 4})
  local function go() board.setLock(true); place(n, board, big) end
  Wait.time(function() Wait.condition(go, function() return board.resting end, 6, go) end, 0.6)
end

function place(n, board, big)
  local b = board.getBounds()
  local W, H, cx, cz, top = b.size.x, b.size.z, b.center.x, b.center.z, b.center.y + b.size.y / 2
  local function P(fx, fy, dy) return {cx + (fx - 0.5) * W, top + (dy or 0.2), cz + (0.5 - fy) * H} end
  -- Gardiens : 7 au hasard, face cachée sur les portes
  local gs = shuffled(GUARDS)
  for i = 1, 9 do
    local g = getObjectFromGUID(gs[i])
    if i <= 7 then
      local s = g.getScale(); local bx = g.getBoundsNormalized().size.x
      local target = 165 / 2600 * W * 0.96
      if bx > 0 then g.setScale({s.x * target / bx, s.y, s.z * target / bx}) end
      g.setRotation({0, 180, 180}); g.setPosition(P((167.5 + 320 * (i - 1)) / 2600, 252.5 / 520, 0.07)); g.setLock(true)
    else g.destruct() end
  end
  -- Offre de cartes Vie
  local life = getObjectFromGUID(LIFE); life.shuffle()
  local slots = big and OFFER45 or OFFER23
  local ns = (n == 4) and 5 or #slots
  local oz = cz - H / 2 - 1.62  -- cartes juste sous les emplacements du plateau
  for k = 1, ns do
    life.takeObject({position = {cx + (slots[k] / BW - 0.5) * W, top + 0.5, oz}, rotation = {0, 180, 0}, smooth = false})
  end
  local rx = cx + W / 2
  life.setPosition({rx + 2.6, top + 0.5, oz})
  local dev = getObjectFromGUID(DEV); dev.shuffle(); dev.setPosition({rx + 6.2, top + 0.5, oz})
  getObjectFromGUID(SCBAG).setPosition({cx - W / 2 - 3, top + 0.5, oz})
  -- Joueurs : couleurs, personnages, ordre du tour, Scarabées, marqueurs
  local chars = getObjectFromGUID(CHAR); chars.shuffle()
  local order = shuffled({1, 2, 3, 4, 5})
  local used = {}
  for i = 1, n do used[order[i]] = i end
  local names = {}
  for c = 1, 5 do
    local ok, err = pcall(function() setupColor(c, used[c], n, P, chars, names) end)
    if not ok then print('Duat : erreur couleur ' .. c .. ' : ' .. tostring(err)) end
  end
  finishSetup(n, rx, top, oz, names)
end

function setupColor(c, k, n, P, chars, names)
    local soul = getObjectFromGUID(string.format('dd%02x01', c))
    if not k then
      soul.destruct()
      for j = 1, 4 do local m = getObjectFromGUID(string.format('de%02x%02x', c, j)); if m then m.destruct() end end
    else
      local a = AREAS[n][k]
      -- marqueur Âme sur le pilier S : 1er joueur en haut de la pile
      soul.setRotation({0, 180, 0}); soul.setPosition(P(100 / BW, 0.80, 0.4 + 0.3 * (n - k))); soul.setLock(false)
      for j = 1, 4 do
        local m = getObjectFromGUID(string.format('de%02x%02x', c, j))
        m.setLock(false); m.setRotation({0, a[3], 0}); m.setPosition(area(a, -4.6, 3.6 - 1.45 * j, 4.5))
      end
      local nsc = START_SC[k]
      chars.takeObject({position = area(a, 0, 0, 4.6), rotation = {0, a[3], 0}, smooth = false,
        callback_function = function(card)
          local nm = card.getName()
          local extra = (string.find(nm, 'Isetnofret') or string.find(nm, 'Amenemhat')) and 1 or 0
          local bag = getObjectFromGUID(SCBAG)
          for j = 1, nsc + extra do bag.takeObject({position = area(a, 4.6, 2.2 - 1.45 * j, 4.6), smooth = false}) end
        end})
      table.insert(names, k .. '. ' .. CNAMES[COLORS[c]])
    end
end

function finishSetup(n, rx, top, oz, names)
  local s = getObjectFromGUID(CHAR); if s then s.setPosition({rx + 10.4, top + 0.5, oz}) end
  table.sort(names)
  broadcastToAll('Duat · ' .. n .. ' joueurs. Ordre du tour : ' .. table.concat(names, ', '), {0.95, 0.8, 0.4})
  broadcastToAll('Scarabées de départ : 1, 2, 2, 3, 3 selon la place (+1 pour Isetnofret et Amenemhat).', {0.8, 0.8, 0.8})
end

-- rechargement depuis GitHub
for _, o in ipairs(getObjects()) do o.destruct() end
done = false
WebRequest.get(DEV_BASE .. 'objects.json', function(r)
  local list = JSON.decode(r.text)
  for _, o in ipairs(list) do spawnObjectJSON({json = JSON.encode(o)}) end
  Wait.time(function() onLoad() print('Duat rechargé : ' .. #list .. ' objets') end, 3)
end)
