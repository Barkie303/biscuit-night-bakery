// BISCUIT engine: canvas, clicks, walks, talk, pockets, journal, hints, saves.
// The village itself lives in world.js; the painting lives in art.js.
import { W, H, SCENE_H, PANEL_Y, INV_Y, FLOOR_Y, PAL, SPEAKERS, ITEMS, SAVE_KEY } from './config.js';
import { PAINTERS, paintTitle, paintEnding, drawCat, drawItemIcon, rr } from './art.js';
import { createState, ROOMS, INTRO, COMBOS, combineFail, objectiveFor, journalFor, stamps, ceremonyReady, ENDINGS } from './world.js';
import { sfx, setMuted, isMuted, startAmbient } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const FAST = params.get('fast') === '1';
const SHOT = params.get('shot') || '';

let st = createState();
let mode = 'title'; // title | play | ceremony | ending
let overlay = null; // null | journal | help
let cat = { x: 480, dir: 1, target: null, pending: null, walking: false, phase: 0 };
let hover = null;
let hoverInv = null;
let mouse = { x: -99, y: -99 };
let dlg = { queue: [], current: null, shown: 0, timer: 0 };
let hintTier = 0;
let hintObjectiveId = null;
let toast = null; // {text, until}
let pendingEnding = null;
let focusIdx = -1;
let view = { scale: 1, ox: 0, oy: 0 };
let saveExists = false;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

// ---- save / load ---------------------------------------------------------------

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(st));
    saveExists = true;
  } catch (e) { /* private mode: the night goes unsaved, but goes on */ }
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    st = Object.assign(createState(), parsed);
    return true;
  } catch (e) { return false; }
}
function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nothing to clear */ }
  saveExists = false;
}
try { saveExists = !!localStorage.getItem(SAVE_KEY); } catch (e) { saveExists = false; }

function newGame() {
  st = createState();
  st.startedAt = performance.now();
  cat = { x: 480, dir: 1, target: null, pending: null, walking: false, phase: 0 };
  dlg = { queue: [], current: null, shown: 0, timer: 0 };
  hintTier = 0; hintObjectiveId = null; pendingEnding = null; overlay = null;
  mode = 'play';
  sayLines(INTRO);
  statusEl.textContent = 'The Bakery. Three festival orders to deliver before dawn.';
  save();
}
function continueGame() {
  if (!loadSave()) { newGame(); return; }
  cat = { x: 480, dir: 1, target: null, pending: null, walking: false, phase: 0 };
  dlg = { queue: [], current: null, shown: 0, timer: 0 };
  mode = st.ended ? 'ending' : 'play';
  statusEl.textContent = ROOMS[st.room].name;
}

// ---- dialogue -------------------------------------------------------------------

function sayLines(lines) {
  if (!lines || !lines.length) return;
  dlg.queue.push(...lines);
  if (!dlg.current) nextLine();
}
function nextLine() {
  dlg.current = dlg.queue.shift() || null;
  dlg.shown = 0;
  if (dlg.current) statusEl.textContent = dlg.current.text;
  else if (pendingEnding) finishEnding();
}
function advanceDialogue() {
  if (!dlg.current) return false;
  if (dlg.shown < dlg.current.text.length) dlg.shown = dlg.current.text.length;
  else nextLine();
  return true;
}
function showToast(text) {
  toast = { text, until: performance.now() + 2600 };
}

// ---- results ----------------------------------------------------------------------

function applyResult(res) {
  if (!res) return;
  const stampsBefore = stamps(st);
  if (res.set) Object.assign(st, res.set);
  if (res.take) {
    const takes = Array.isArray(res.take) ? res.take : [res.take];
    st.inv = st.inv.filter((i) => !takes.includes(i));
    if (st.selected && takes.includes(st.selected)) st.selected = null; // never leave a ghost selected
  }
  if (res.give && !st.inv.includes(res.give)) st.inv.push(res.give);
  if (res.petal) {
    st.petals = Math.min(3, st.petals + 1);
    if (!st.inv.includes('petal')) st.inv.push('petal');
  }
  if (res.sfx && sfx[res.sfx]) sfx[res.sfx]();
  if (res.goto) gotoRoom(res.goto, res.spawnX);
  if (res.say) sayLines(res.say);
  if (res.journal) overlay = 'journal';
  if (res.ceremony) mode = 'ceremony';
  if (stamps(st) > stampsBefore) {
    showToast('ORDER COMPLETE! Stamp ' + stamps(st) + ' of 3 — the sky brightens.');
    if (ceremonyReady(st)) setTimeout(() => showToast('All three orders done! The ceremony awaits on the Festival Green.'), 2700);
  }
  save();
}

function gotoRoom(room, spawnX) {
  st.room = room;
  cat.x = typeof spawnX === 'number' ? spawnX : 480;
  cat.target = null; cat.pending = null; cat.walking = false;
  focusIdx = -1;
  statusEl.textContent = ROOMS[room].name;
  save();
}

function chooseEnding(kind) {
  mode = 'play';
  pendingEnding = kind;
  sayLines(ENDINGS[kind]);
  if (!dlg.current) finishEnding();
}
function finishEnding() {
  const kind = pendingEnding || 'cozy';
  pendingEnding = null;
  st.ended = true;
  st.endingKind = kind;
  st.finishedIn = Math.max(1, Math.round((performance.now() - st.startedAt) / 1000));
  mode = 'ending';
  sfx.fanfare();
  statusEl.textContent = kind === 'golden' ? 'The Golden Dawn. Festival saved.' : 'A Cozy Dawn. Festival saved.';
  save();
}

// ---- interaction ---------------------------------------------------------------------

const NPC_IDS = new Set(['pigeon', 'herbStall', 'goat', 'frog', 'hoot', 'mole', 'mayor', 'hive']);

function visibleHotspots() {
  return ROOMS[st.room].hotspots.filter((h) => !h.visible || h.visible(st));
}
function hotspotAt(x, y) {
  const list = visibleHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i].rect;
    if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return list[i];
  }
  return null;
}
function verbFor(h) {
  if (!h) return '';
  if (st.selected) return 'Use ' + ITEMS[st.selected].label + ' on ' + h.label;
  if (h.door) return 'Go: ' + h.label;
  if (NPC_IDS.has(h.id)) return 'Talk to ' + h.label;
  return 'Look at ' + h.label;
}

function interact(h) {
  if (h.door) { gotoRoom(h.door, h.spawnX); return; }
  if (st.selected) {
    const item = st.selected;
    const res = h.use ? h.use(st, item) : null;
    // A use attempt always puts the item back in the pocket: leaving it selected
    // after a successful use makes the next click repeat the same use by accident.
    st.selected = null;
    if (res) { applyResult(res); return; }
    sfx.fail();
    sayLines([{ who: 'BISCUIT', text: 'The ' + ITEMS[item].label + ' and the ' + h.label + ' refuse to collaborate.' }]);
    return;
  }
  if (h.click) applyResult(h.click(st));
}

function walkTo(h) {
  const tx = h.walkX != null ? h.walkX : h.rect[0] + h.rect[2] / 2;
  if (FAST || Math.abs(tx - cat.x) < 6) {
    cat.x = tx;
    interact(h);
    return;
  }
  cat.target = tx;
  cat.pending = h;
  cat.walking = true;
  cat.dir = tx >= cat.x ? 1 : -1;
}

// inventory geometry: slots along the bottom strip
function invSlot(i) { return { x: 14 + i * 48, y: INV_Y + 4, w: 44, h: 44 }; }
function invAt(x, y) {
  for (let i = 0; i < st.inv.length; i++) {
    const s = invSlot(i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return st.inv[i];
  }
  return null;
}
function clickInventory(item) {
  if (!st.selected) {
    st.selected = item;
    sfx.click();
    statusEl.textContent = ITEMS[item].label + ' selected. ' + ITEMS[item].blurb;
    return;
  }
  if (st.selected === item) { st.selected = null; sfx.click(); return; }
  const key = [st.selected, item].sort().join('+');
  const combo = COMBOS[key];
  const a = st.selected;
  st.selected = null; // selection always clears after a combine attempt
  if (combo) applyResult(combo(st));
  else { sfx.fail(); applyResult(combineFail(a, item)); }
}

// panel buttons
const BUTTONS = [
  { id: 'journal', label: 'Journal', x: 612, y: INV_Y + 6, w: 78, h: 40 },
  { id: 'hint', label: 'Hint', x: 696, y: INV_Y + 6, w: 62, h: 40 },
  { id: 'sound', label: 'Sound', x: 764, y: INV_Y + 6, w: 68, h: 40 },
  { id: 'menu', label: 'Menu', x: 838, y: INV_Y + 6, w: 62, h: 40 },
];
function buttonAt(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function useHint() {
  const obj = objectiveFor(st);
  if (obj.id !== hintObjectiveId) { hintObjectiveId = obj.id; hintTier = 0; }
  const tier = Math.min(hintTier, obj.tiers.length - 1);
  st.hintsUsed++;
  sayLines([{ who: 'BISCUIT', text: obj.tiers[tier] }]);
  hintTier = Math.min(hintTier + 1, obj.tiers.length - 1);
  sfx.pop();
  save();
}

// ---- input -----------------------------------------------------------------------------

const TITLE_BUTTONS = [
  { id: 'new', label: 'New Game', x: 380, y: 372, w: 200, h: 44 },
  { id: 'continue', label: 'Continue', x: 380, y: 424, w: 200, h: 44 },
  { id: 'help', label: 'How to Play', x: 380, y: 476, w: 200, h: 44 },
];
const CEREMONY_BUTTONS = [
  { id: 'golden', label: 'Present the Golden Croissant', x: 280, y: 264, w: 400, h: 46 },
  { id: 'cozy', label: 'Ring the Festival Bell', x: 280, y: 318, w: 400, h: 46 },
  { id: 'back', label: 'Not yet', x: 280, y: 372, w: 400, h: 40 },
];
const ENDING_BUTTONS = [
  { id: 'again', label: 'Play Again', x: 380, y: 492, w: 200, h: 40 },
];
function rectHit(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

function handleClick(p) {
  startAmbient();
  if (mode === 'title') {
    if (overlay === 'help') { overlay = null; return; }
    const b = TITLE_BUTTONS.find((bb) => rectHit(bb, p.x, p.y));
    if (!b) return;
    if (b.id === 'new') { clearSave(); newGame(); }
    else if (b.id === 'continue') { if (saveExists) continueGame(); }
    else if (b.id === 'help') overlay = 'help';
    sfx.click();
    return;
  }
  if (mode === 'ending') {
    const b = ENDING_BUTTONS.find((bb) => rectHit(bb, p.x, p.y));
    if (b && b.id === 'again') { clearSave(); mode = 'title'; }
    return;
  }
  if (mode === 'ceremony') {
    const b = CEREMONY_BUTTONS.find((bb) => rectHit(bb, p.x, p.y));
    if (!b) return;
    if (b.id === 'golden' && st.croissantBaked) chooseEnding('golden');
    else if (b.id === 'cozy') chooseEnding('cozy');
    else if (b.id === 'back') mode = 'play';
    return;
  }
  // play mode
  if (overlay) { overlay = null; return; }
  st.clicks++;
  if (advanceDialogue()) return;
  const btn = buttonAt(p.x, p.y);
  if (btn) {
    if (btn.id === 'journal') overlay = 'journal';
    else if (btn.id === 'hint') useHint();
    else if (btn.id === 'sound') { setMuted(!isMuted()); showToast(isMuted() ? 'Sound off' : 'Sound on'); }
    else if (btn.id === 'menu') { save(); mode = 'title'; }
    return;
  }
  const item = invAt(p.x, p.y);
  if (item) { clickInventory(item); return; }
  if (p.y < SCENE_H) {
    const h = hotspotAt(p.x, p.y);
    if (h) { walkTo(h); return; }
    // walk to the clicked spot
    cat.target = Math.max(30, Math.min(930, p.x));
    cat.pending = null;
    cat.walking = true;
    cat.dir = cat.target >= cat.x ? 1 : -1;
    if (FAST) { cat.x = cat.target; cat.walking = false; cat.target = null; }
  }
}

canvas.addEventListener('pointerdown', (ev) => {
  ev.preventDefault();
  handleClick(toGame(ev));
});
canvas.addEventListener('pointermove', (ev) => {
  mouse = toGame(ev);
});
addEventListener('keydown', (ev) => {
  if (mode !== 'play') {
    if (ev.key === 'Escape') overlay = null;
    return;
  }
  if (ev.key === 'Escape') { overlay = null; st.selected = null; return; }
  if (overlay) { overlay = null; return; }
  const k = ev.key.toLowerCase();
  if (k === 'j') overlay = 'journal';
  else if (k === 'h') useHint();
  else if (k === 'm') { setMuted(!isMuted()); showToast(isMuted() ? 'Sound off' : 'Sound on'); }
  else if (ev.key === ' ' || ev.key === 'Enter') {
    if (advanceDialogue()) { ev.preventDefault(); return; }
    if (ev.key === 'Enter') {
      const list = visibleHotspots();
      if (focusIdx >= 0 && list[focusIdx]) walkTo(list[focusIdx]);
    }
  } else if (ev.key === 'Tab') {
    ev.preventDefault();
    const list = visibleHotspots();
    focusIdx = (focusIdx + 1) % Math.max(1, list.length);
    if (list[focusIdx]) statusEl.textContent = verbFor(list[focusIdx]);
  }
});

// ---- rendering ----------------------------------------------------------------------------

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawPanel(t) {
  g.fillStyle = '#171126';
  g.fillRect(0, PANEL_Y, W, H - PANEL_Y);
  g.strokeStyle = 'rgba(242,193,78,0.35)'; g.lineWidth = 2;
  line2(0, PANEL_Y, W, PANEL_Y);
  // room name + stamps (top-left of panel)
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#8b93c9';
  g.font = 'bold 12px system-ui, sans-serif';
  g.fillText(ROOMS[st.room].name.toUpperCase(), 14, PANEL_Y + 17);
  for (let i = 0; i < 3; i++) {
    const sx = 856 + i * 34;
    g.fillStyle = i < stamps(st) ? PAL.gold : 'rgba(255,255,255,0.14)';
    circ2(sx, PANEL_Y + 13, 11); g.fill();
    g.fillStyle = i < stamps(st) ? '#171126' : '#8b93c9';
    g.font = 'bold 11px system-ui'; g.textAlign = 'center';
    g.fillText('\u2605', sx, PANEL_Y + 17);
  }
  g.textAlign = 'left';
  // dialogue or verb line
  if (dlg.current) {
    const sp = SPEAKERS[dlg.current.who] || SPEAKERS.NARR;
    const shown = FAST ? dlg.current.text : dlg.current.text.slice(0, Math.floor(dlg.shown));
    if (sp.name) {
      g.fillStyle = sp.color;
      g.font = 'bold 13px system-ui, sans-serif';
      g.fillText(sp.name, 14, PANEL_Y + 36);
    }
    g.fillStyle = PAL.cream;
    g.font = '16px system-ui, sans-serif';
    const lines = wrapText(shown, 880);
    lines.slice(0, 2).forEach((ln, i) => g.fillText(ln, 14, PANEL_Y + 54 + i * 19));
    if (dlg.shown >= dlg.current.text.length) {
      g.fillStyle = PAL.gold;
      g.font = '12px system-ui';
      g.fillText('\u25BC click', 880, PANEL_Y + 58);
    }
  } else {
    g.font = '15px system-ui, sans-serif';
    if (hoverInv) {
      g.fillStyle = PAL.goldSoft;
      g.fillText(ITEMS[hoverInv].label + ' — ' + ITEMS[hoverInv].blurb, 14, PANEL_Y + 44);
    } else if (hover) {
      g.fillStyle = PAL.cream;
      g.fillText(verbFor(hover), 14, PANEL_Y + 44);
    } else if (st.selected) {
      g.fillStyle = PAL.goldSoft;
      g.fillText(ITEMS[st.selected].label + ' selected — click a thing to use it on, or another item to combine.', 14, PANEL_Y + 44);
    } else {
      g.fillStyle = '#8b93c9';
      const obj = objectiveFor(st);
      g.fillText('Next: ' + obj.title + '   (H for a hint, J for the journal)', 14, PANEL_Y + 44);
    }
  }
  // inventory
  g.strokeStyle = 'rgba(242,193,78,0.2)';
  line2(0, INV_Y, W, INV_Y);
  st.inv.forEach((item, i) => {
    const s = invSlot(i);
    g.fillStyle = st.selected === item ? 'rgba(242,193,78,0.3)' : 'rgba(255,255,255,0.06)';
    rr(g, s.x, s.y, s.w, s.h, 8); g.fill();
    if (st.selected === item) { g.strokeStyle = PAL.gold; g.lineWidth = 2; rr(g, s.x, s.y, s.w, s.h, 8); g.stroke(); }
    drawItemIcon(g, item, s.x + s.w / 2, s.y + s.h / 2, t);
    if (item === 'petal') {
      g.fillStyle = PAL.ink; circ2(s.x + s.w - 8, s.y + 8, 8); g.fill();
      g.fillStyle = PAL.goldSoft; g.font = 'bold 11px system-ui'; g.textAlign = 'center';
      g.fillText(String(st.petals), s.x + s.w - 8, s.y + 12);
      g.textAlign = 'left';
    }
  });
  if (!st.inv.length) {
    g.fillStyle = '#5a6285'; g.font = '13px system-ui';
    g.fillText('Pockets: empty. Click things to pick them up.', 14, INV_Y + 28);
  }
  // buttons
  BUTTONS.forEach((b) => {
    const hot = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    g.fillStyle = hot ? 'rgba(242,193,78,0.35)' : 'rgba(255,255,255,0.08)';
    rr(g, b.x, b.y, b.w, b.h, 8); g.fill();
    g.strokeStyle = 'rgba(242,193,78,0.4)'; g.lineWidth = 1.5; rr(g, b.x, b.y, b.w, b.h, 8); g.stroke();
    g.fillStyle = PAL.cream; g.font = 'bold 13px system-ui'; g.textAlign = 'center';
    g.fillText(b.id === 'sound' && isMuted() ? 'Muted' : b.label, b.x + b.w / 2, b.y + 25);
    g.textAlign = 'left';
  });
}
function line2(x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function circ2(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }

function drawButton(b, enabled) {
  const hot = enabled && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
  g.fillStyle = !enabled ? 'rgba(90,98,133,0.4)' : hot ? 'rgba(242,193,78,0.5)' : 'rgba(23,17,38,0.75)';
  rr(g, b.x, b.y, b.w, b.h, 10); g.fill();
  g.strokeStyle = enabled ? PAL.gold : '#5a6285'; g.lineWidth = 2; rr(g, b.x, b.y, b.w, b.h, 10); g.stroke();
  g.fillStyle = enabled ? PAL.cream : '#8b93c9';
  g.font = 'bold 16px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6);
  g.textAlign = 'left';
}

function drawJournal() {
  g.fillStyle = 'rgba(10,7,24,0.72)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = PAL.paper;
  rr(g, 190, 60, 580, 420, 14); g.fill();
  g.strokeStyle = '#b8a67e'; g.lineWidth = 3; rr(g, 190, 60, 580, 420, 14); g.stroke();
  g.fillStyle = PAL.ink;
  g.font = '900 24px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Biscuit\u2019s Order Journal', 480, 100);
  g.font = '14px system-ui, sans-serif'; g.textAlign = 'left';
  let y = 132;
  journalFor(st).forEach((row) => {
    g.fillStyle = row.done ? '#2f7a45' : PAL.ink;
    g.fillText((row.done ? '\u2713 ' : '\u00B7 ') + row.text, 222, y);
    y += 22;
  });
  g.fillStyle = '#7a3b5e';
  g.font = 'bold 14px system-ui';
  g.fillText('Next: ' + objectiveFor(st).title, 222, y + 8);
  g.fillStyle = '#8a6d3b'; g.font = '12px system-ui'; g.textAlign = 'center';
  g.fillText('click anywhere to close', 480, 462);
  g.textAlign = 'left';
}

function drawHelp() {
  g.fillStyle = 'rgba(10,7,24,0.78)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = PAL.paper;
  rr(g, 170, 70, 620, 400, 14); g.fill();
  g.strokeStyle = '#b8a67e'; g.lineWidth = 3; rr(g, 170, 70, 620, 400, 14); g.stroke();
  g.fillStyle = PAL.ink;
  g.font = '900 24px Georgia, serif'; g.textAlign = 'center';
  g.fillText('How to Play', 480, 110);
  g.font = '15px system-ui, sans-serif'; g.textAlign = 'left';
  const lines = [
    'You are Biscuit, baker cat of Bramble Village.',
    'Three festival orders must be finished before dawn.',
    '',
    '\u2022 Click a thing to look at it, talk, or pick it up.',
    '\u2022 Click an item in your pockets to select it, then',
    '   click a thing to use it — or another item to combine.',
    '\u2022 Combine flour with honey, tea, berries, and petals.',
    '\u2022 The Journal (J) tracks every order. Hints (H) grow',
    '   more specific each time you ask.',
    '\u2022 Your progress saves automatically.',
    '\u2022 Three sun petals hide in the village. Find them,',
    '   bake the Golden Croissant, and earn the golden dawn.',
    '',
    'Click anywhere to close.',
  ];
  lines.forEach((ln, i) => g.fillText(ln, 215, 146 + i * 21));
  g.textAlign = 'left';
}

function drawScene(t) {
  PAINTERS[st.room](g, st, t);
  // hotspot highlight
  const focusList = visibleHotspots();
  const focused = focusIdx >= 0 ? focusList[focusIdx] : null;
  const hl = hover || focused;
  if (hl && mode === 'play') {
    const r = hl.rect;
    g.strokeStyle = 'rgba(255,217,138,0.9)';
    g.lineWidth = 2.5;
    rr(g, r[0], r[1], r[2], r[3], 8); g.stroke();
    g.fillStyle = 'rgba(23,17,38,0.85)';
    const label = verbFor(hl);
    g.font = 'bold 13px system-ui, sans-serif';
    const wdt = g.measureText(label).width + 16;
    const lx = Math.max(4, Math.min(W - wdt - 4, r[0] + r[2] / 2 - wdt / 2));
    const ly = Math.max(4, r[1] - 30);
    rr(g, lx, ly, wdt, 22, 6); g.fill();
    g.fillStyle = PAL.goldSoft;
    g.textAlign = 'center';
    g.fillText(label, lx + wdt / 2, ly + 15);
    g.textAlign = 'left';
  }
  // Biscuit (not drawn in the cave mouth shadows — actually yes, always drawn)
  const carrying = st.inv.includes('croissant') || st.inv.includes('teaCake') || st.inv.includes('berryTart');
  drawCat(g, cat.x, FLOOR_Y, cat.dir, cat.walking ? cat.phase : 0, t, carrying);
  drawPanel(t);
  if (toast && performance.now() < toast.until) {
    g.fillStyle = 'rgba(23,17,38,0.88)';
    g.font = 'bold 15px system-ui, sans-serif';
    const wdt = g.measureText(toast.text).width + 28;
    rr(g, 480 - wdt / 2, 16, wdt, 34, 9); g.fill();
    g.strokeStyle = PAL.gold; g.lineWidth = 2; rr(g, 480 - wdt / 2, 16, wdt, 34, 9); g.stroke();
    g.fillStyle = PAL.goldSoft; g.textAlign = 'center';
    g.fillText(toast.text, 480, 38);
    g.textAlign = 'left';
  }
}

function drawTitle(t) {
  paintTitle(g, st, t);
  TITLE_BUTTONS.forEach((b) => drawButton(b, b.id !== 'continue' || saveExists));
  if (overlay === 'help') drawHelp();
}

function drawCeremony(t) {
  PAINTERS.green(g, st, t);
  drawCat(g, 500, FLOOR_Y, 1, 0, t, st.croissantBaked);
  g.fillStyle = 'rgba(10,7,24,0.55)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = PAL.goldSoft;
  g.font = '900 30px Georgia, serif'; g.textAlign = 'center';
  g.fillText('The Dawn Ceremony', 480, 120);
  g.fillStyle = PAL.cream;
  g.font = '16px system-ui, sans-serif';
  g.fillText('The village gathers. The sky holds its breath. How shall Biscuit greet the dawn?', 480, 152);
  if (!st.croissantBaked) {
    g.font = 'italic 14px system-ui';
    g.fillStyle = '#cfd8ff';
    g.fillText('(The Golden Croissant needs 3 sun petals, flour, and the oven. The bell is always an option.)', 480, 182);
  }
  g.textAlign = 'left';
  CEREMONY_BUTTONS.forEach((b) => drawButton(b, b.id !== 'golden' || st.croissantBaked));
  drawPanel(t);
}

function drawEnding(t) {
  paintEnding(g, st, t, st.endingKind || 'cozy');
  const mins = Math.floor(st.finishedIn / 60);
  const secs = st.finishedIn % 60;
  g.fillStyle = 'rgba(23,17,38,0.8)';
  rr(g, 280, 434, 400, 52, 10); g.fill();
  g.strokeStyle = PAL.gold; g.lineWidth = 2; rr(g, 280, 434, 400, 52, 10); g.stroke();
  g.fillStyle = PAL.cream; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText('Time: ' + mins + 'm ' + secs + 's   \u00B7   Hints used: ' + st.hintsUsed + '   \u00B7   Clicks: ' + st.clicks, 480, 456);
  g.fillText(st.endingKind === 'golden' ? 'Ending: The Golden Dawn (legendary)' : 'Ending: A Cozy Dawn (find 3 sun petals for the golden one)', 480, 478);
  g.textAlign = 'left';
  ENDING_BUTTONS.forEach((b) => drawButton(b, true));
}

// ---- main loop ------------------------------------------------------------------------------

let lastT = performance.now();
function frame(now) {
  const t = now / 1000;
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  // walking
  if (cat.walking && cat.target != null) {
    const speed = 280;
    const dx = cat.target - cat.x;
    cat.phase += dt * 14;
    if (Math.abs(dx) <= speed * dt) {
      cat.x = cat.target;
      cat.walking = false;
      const pending = cat.pending;
      cat.target = null; cat.pending = null;
      if (pending) interact(pending);
    } else {
      cat.x += Math.sign(dx) * speed * dt;
      cat.dir = dx >= 0 ? 1 : -1;
    }
  }
  // typewriter
  if (dlg.current && !FAST) {
    dlg.timer += dt;
    dlg.shown = Math.min(dlg.current.text.length, dlg.timer * 55);
    if (dlg.shown >= dlg.current.text.length) dlg.timer = 0;
  }
  // hover
  hover = null; hoverInv = null;
  if (mode === 'play' && !overlay) {
    hoverInv = invAt(mouse.x, mouse.y);
    if (!hoverInv && mouse.y < SCENE_H) hover = hotspotAt(mouse.x, mouse.y);
  }
  // paint
  g.fillStyle = '#0b0e1a';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.save();
  g.translate(view.ox, view.oy);
  g.scale(view.scale, view.scale);
  if (mode === 'title') drawTitle(t);
  else if (mode === 'ending') drawEnding(t);
  else if (mode === 'ceremony') drawCeremony(t);
  else {
    drawScene(t);
    if (overlay === 'journal') drawJournal();
    else if (overlay === 'help') drawHelp();
  }
  g.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- screenshot presets + test hooks ------------------------------------------------------------

function applyShot(name) {
  if (name === 'cover') { mode = 'title'; return; }
  if (name === 'bakery') {
    st = createState();
    Object.assign(st, { talkedPigeon: true, pigeonGone: true, spoonTaken: true, flourGot: true, goatSpecs: true, honeyGot: true, inv: ['spoon', 'flour', 'honey'], startedAt: performance.now() });
    mode = 'play';
    cat.x = 480;
    sayLines([{ who: 'BISCUIT', text: 'Flour and honey in paw. Time to mix the tea cake batter.' }]);
    return;
  }
  if (name === 'pond') {
    st = createState();
    Object.assign(st, { talkedPigeon: true, pigeonGone: true, jamTaken: true, room: 'pond', inv: ['jamJar'], startedAt: performance.now() });
    mode = 'play';
    cat.x = 640;
    sayLines([{ who: 'FROG', text: 'Evening, Biscuit. Fine night for fireflies and trades.' }]);
    return;
  }
  if (name === 'ending') {
    st = createState();
    Object.assign(st, { stampHoot: true, stampMayor: true, stampMole: true, croissantBaked: true, ended: true, endingKind: 'golden', finishedIn: 754, hintsUsed: 3, clicks: 148, inv: ['poem', 'ribbon', 'lantern'] });
    mode = 'ending';
    return;
  }
}
if (SHOT) applyShot(SHOT);

window.__test = {
  st: () => st,
  mode: () => mode,
  room: () => st.room,
  inv: () => [...st.inv],
  stamps: () => stamps(st),
  dlgText: () => (dlg.current ? dlg.current.text : ''),
  click: (x, y) => handleClick({ x, y }),
  advance: () => advanceDialogue(),
  hotspot: (id) => visibleHotspots().find((h) => h.id === id) || null,
  clickHotspot: (id) => {
    const h = visibleHotspots().find((hh) => hh.id === id);
    if (!h) return false;
    handleClick({ x: h.rect[0] + h.rect[2] / 2, y: h.rect[1] + h.rect[3] / 2 });
    return true;
  },
  clickItem: (id) => {
    const i = st.inv.indexOf(id);
    if (i < 0) return false;
    const s = invSlot(i);
    handleClick({ x: s.x + s.w / 2, y: s.y + s.h / 2 });
    return true;
  },
  choose: (kind) => chooseEnding(kind),
  objective: () => objectiveFor(st).id,
};
