-- Duat · mise en place automatique (Tabletop Simulator)
DEV_BASE = DEV_BASE or 'https://stfrantic82.github.io/Duat/tts/'
local BOARD45, BOARD23 = 'b45001', 'b23001'
local LIFE, DEV, CHAR, SCBAG, SETUP = 'aaa001', 'aaa002', 'aaa003', 'aaa004', 'aaa005'
local GUARDS = {'cc0001','cc0002','cc0003','cc0004','cc0005','cc0006','cc0007','cc0008','cc0009'}
local COLORS = {'Blue','Yellow','Purple','Red','Teal'}
local CNAMES = {Blue='Blue', Yellow='Yellow', Purple='Purple', Red='Red', Teal='Teal'}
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
EXTRA_SC = {Isetnofret = 1, Amenemhat = 1, Nakht = 1, Henouttaouy = 1, Tiy = 2, ["Nébet"] = 1}
done = false
STATE = {}   -- n, big, board, gates (GUID des Gardiens, porte 1 à 7), round

function onSave() return JSON.encode({done = done, st = STATE}) end

function onLoad(saved)
  if saved and saved ~= '' then
    local st = JSON.decode(saved)
    if st and st.done then done = true end
    if st and st.st then STATE = st.st end
  end
  local s = getObjectFromGUID(SETUP)
  if not s then return end
  if done then if STATE.round then addRoundButton() end return end
  -- une partie déjà mise en place (sauvegarde écrasée) : pas de boutons
  if not (getObjectFromGUID(BOARD45) and getObjectFromGUID(BOARD23)) then
    done = true
    broadcastToAll('Duat: this save already contains a game in progress. Load the original Duat.json to start a new game.', {1, 0.6, 0.4})
    return
  end
  for _, g in ipairs(GUARDS) do if not getObjectFromGUID(g) then done = true end end
  if done then broadcastToAll('Duat: some Guardians are missing from this save. Load the original Duat.json.', {1, 0.6, 0.4}) return end
  for n = 2, 5 do
    s.createButton({click_function = 'setup' .. n, function_owner = Global, label = n .. ' players',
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
  STATE = {n = n, big = big, round = 1}
  local board = getObjectFromGUID(big and BOARD45 or BOARD23)
  local other = getObjectFromGUID(big and BOARD23 or BOARD45)
  if other then other.destruct() end
  -- le plateau tombe sur la table, puis on le verrouille (sinon il flotte)
  board.setLock(false); board.setRotation({0, 180, 0}); board.setPosition({0, 3, 4})
  local function go() board.setLock(true); STATE.board = board.getGUID(); place(n, board, big) end
  Wait.time(function() Wait.condition(go, function() return board.resting end, 6, go) end, 0.6)
end

function place(n, board, big)
  local b = board.getBounds()
  local W, H, cx, cz, top = b.size.x, b.size.z, b.center.x, b.center.z, b.center.y + b.size.y / 2
  local function P(fx, fy, dy) return {cx + (fx - 0.5) * W, top + (dy or 0.2), cz + (0.5 - fy) * H} end
  -- Gardiens : 7 au hasard, face cachée sur les portes
  local gs = shuffled(GUARDS)
  STATE.gates = {gs[1], gs[2], gs[3], gs[4], gs[5], gs[6], gs[7]}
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
    if not ok then print('Duat: error for colour ' .. c .. ' : ' .. tostring(err)) end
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
          local extra = 0
          for key, v in pairs(EXTRA_SC) do if string.find(nm, key) then extra = v end end
          local bag = getObjectFromGUID(SCBAG)
          for j = 1, nsc + extra do bag.takeObject({position = area(a, 4.6, 2.2 - 1.45 * j, 4.6), smooth = false}) end
        end})
      table.insert(names, k .. '. ' .. CNAMES[COLORS[c]])
    end
end

function finishSetup(n, rx, top, oz, names)
  local s = getObjectFromGUID(CHAR); if s then s.setPosition({rx + 10.4, top + 0.5, oz}) end
  table.sort(names)
  addRoundButton()
  broadcastToAll('Duat · ' .. n .. ' players. Turn order: ' .. table.concat(names, ', '), {0.95, 0.8, 0.4})
  broadcastToAll('Starting Scarabs: 1, 2, 2, 3, 3 by turn order (+ the scarabs drawn on your Character).', {0.8, 0.8, 0.8})
end

-- ===== Fin de manche =====
local busy = false

function addRoundButton()
  local s = getObjectFromGUID(SETUP); if not s then return end
  s.clearButtons()
  local r = STATE.round or 1
  if r > 8 then return end
  s.createButton({click_function = 'endRound', function_owner = Global,
    label = 'End of round ' .. r .. '/8', tooltip = 'Reveal the Guardian, slide the remaining card left with +1 Scarab, refill the offer',
    position = {0, 0.3, 2.6}, rotation = {0, 0, 0}, width = 3200, height = 700, font_size = 340,
    color = {0.95, 0.88, 0.7}, font_color = {0.3, 0.18, 0.05}})
end

local function offerGeom()
  local board = getObjectFromGUID(STATE.board or '')
  if not board then return nil end
  local b = board.getBounds()
  local W, H, cx, cz, top = b.size.x, b.size.z, b.center.x, b.center.z, b.center.y + b.size.y / 2
  local slots = STATE.big and OFFER45 or OFFER23
  local ns = (STATE.n == 4) and 5 or #slots
  local xs = {}
  for k = 1, ns do xs[k] = cx + (slots[k] / BW - 0.5) * W end
  return {xs = xs, oz = cz - H / 2 - 1.62, top = top}
end

local function findLife()
  local d = getObjectFromGUID(LIFE)
  if d then return d end
  for _, o in ipairs(getObjects()) do if o.getName() == 'Life cards' then return o end end
  return nil
end

function endRound(obj, color)
  if busy then return end
  local r = STATE.round or 1
  if r > 8 then return end
  -- 1. révéler le Gardien de la manche qui se termine
  if r <= 7 and STATE.gates then
    local g = getObjectFromGUID(STATE.gates[r])
    if g then local rot = g.getRotation(); g.setRotation({0, rot.y, 0}) end
  end
  if r == 8 then
    STATE.round = 9; addRoundButton()
    broadcastToAll('Duat · End of the game: final scoring!', {0.95, 0.8, 0.4})
    return
  end
  local G = offerGeom()
  if not G then broadcastToAll('Duat: board not found.', {1, 0.6, 0.4}) return end
  busy = true
  -- 2. cartes restantes de l'offre, de gauche à droite
  local cards, scarabs = {}, {}
  for _, o in ipairs(getObjects()) do
    local p = o.getPosition()
    if o.type == 'Card' and math.abs(p.z - G.oz) < 1.6 and p.x > G.xs[1] - 2 and p.x < G.xs[#G.xs] + 2 then
      table.insert(cards, o)
    elseif o.getName() == 'Scarab' then
      table.insert(scarabs, o)
    end
  end
  table.sort(cards, function(a, b) return a.getPosition().x < b.getPosition().x end)
  -- 3. elles glissent vers la gauche, avec leurs Scarabées
  for i, c in ipairs(cards) do
    if i > #G.xs then break end
    local p = c.getPosition(); local dx = G.xs[i] - p.x; local dz = G.oz - p.z
    for _, sc in ipairs(scarabs) do
      local q = sc.getPosition()
      if math.abs(q.x - p.x) < 1.55 and math.abs(q.z - p.z) < 1.55 then
        sc.setPositionSmooth({q.x + dx, q.y + 0.15, q.z + dz}, false, true)
      end
    end
    c.setPositionSmooth({G.xs[i], p.y + 0.05, G.oz}, false, true)
  end
  -- 4. +1 Scarabée sur la carte restante la plus à gauche
  if cards[1] then
    Wait.time(function()
      local bag = getObjectFromGUID(SCBAG)
      if bag then bag.takeObject({position = {G.xs[1] + 0.6, G.top + 2, G.oz + 0.6}, smooth = false}) end
    end, 0.9)
  end
  -- 5. compléter l'offre depuis la pioche Vie
  Wait.time(function()
    local life = findLife()
    for k = #cards + 1, #G.xs do
      if life == nil then break end
      local pos = {G.xs[k], G.top + 0.6, G.oz}
      if life.type == 'Deck' then
        life.takeObject({position = pos, rotation = {0, 180, 0}, smooth = true})
        if life.remainder then life = life.remainder end
      else
        life.setPositionSmooth(pos, false, true); life.setRotation({0, 180, 0}); life = nil
      end
    end
    STATE.round = r + 1
    addRoundButton()
    broadcastToAll('Duat · Round ' .. STATE.round .. ' begins.', {0.95, 0.8, 0.4})
    busy = false
  end, 1.2)
end

-- rechargement depuis GitHub
for _, o in ipairs(getObjects()) do o.destruct() end
done = false
WebRequest.get(DEV_BASE .. 'objects.json', function(r)
  local list = JSON.decode(r.text)
  for _, o in ipairs(list) do spawnObjectJSON({json = JSON.encode(o)}) end
  Wait.time(function() onLoad() print('Duat reloaded: ' .. #list .. ' objects') end, 3)
end)
