// BISCUIT art: every scene painted with canvas shapes, no image files.
// The sky itself tells the story: each festival stamp brings the dawn closer.
import { W, SCENE_H, FLOOR_Y, PAL } from './config.js';

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function tri(g, x1, y1, x2, y2, x3, y3) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); }
function line(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

// Deterministic pseudo-random from a seed, so stars never flicker between frames.
function rnd(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function dawnAmount(st) {
  return Math.min(1, ((st.stampHoot ? 1 : 0) + (st.stampMayor ? 1 : 0) + (st.stampMole ? 1 : 0)) / 3);
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

export function paintSky(g, st, t, horizon) {
  const d = dawnAmount(st);
  const grad = g.createLinearGradient(0, 0, 0, horizon || SCENE_H);
  grad.addColorStop(0, mix('#141033', '#5a4a8a', d));
  grad.addColorStop(0.55, mix('#2a2060', '#c97a7a', d));
  grad.addColorStop(1, mix('#3a2a5e', '#ffb36b', d));
  g.fillStyle = grad;
  g.fillRect(0, 0, W, horizon || SCENE_H);
  // stars fade as dawn comes
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    const x = rnd(i) * W, y = rnd(i + 100) * 200;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i));
    g.globalAlpha = (1 - d) * 0.8 * tw;
    g.fillRect(x, y, 2, 2);
  }
  g.globalAlpha = 1;
  // moon slides down as the sun prepares its entrance
  const mx = 820, my = 62 + d * 46;
  g.fillStyle = '#f7ecd4';
  circ(g, mx, my, 24); g.fill();
  g.fillStyle = mix('#2a2060', '#c97a7a', d);
  circ(g, mx + 10, my - 5, 20); g.fill();
  if (d > 0.4) { // first blush of sun on the horizon
    g.globalAlpha = (d - 0.4) * 1.2;
    g.fillStyle = '#ffd98a';
    circ(g, 480, (horizon || SCENE_H) + 30, 60); g.fill();
    g.globalAlpha = 1;
  }
}

export function sparkle(g, x, y, t, seed) {
  const s = 5 + 3 * Math.sin(t * 3 + (seed || 0));
  g.save();
  g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2.4 + (seed || 0));
  g.fillStyle = '#ffe9a8';
  tri(g, x, y - s * 1.6, x + s * 0.4, y, x, y + s * 1.6); g.fill();
  tri(g, x - s * 1.6, y, x, y + s * 0.4, x + s * 1.6, y); g.fill();
  circ(g, x, y, 2.2); g.fill();
  g.restore();
}

function ground(g, y, c1, c2) {
  const grad = g.createLinearGradient(0, y, 0, SCENE_H);
  grad.addColorStop(0, c1); grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.fillRect(0, y, W, SCENE_H - y);
}

function signPost(g, x, y, label, dir) {
  g.fillStyle = PAL.woodDark;
  g.fillRect(x - 3, y, 6, 52);
  g.fillStyle = PAL.wood;
  rr(g, x - 44, y - 16, 88, 26, 5); g.fill();
  g.strokeStyle = PAL.woodDark; g.lineWidth = 2; g.stroke();
  g.fillStyle = PAL.cream;
  g.font = 'bold 11px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText((dir < 0 ? '\u25C0 ' : '') + label + (dir > 0 ? ' \u25B6' : ''), x, y - 2);
}

// ---- Biscuit and friends -------------------------------------------------

export function drawCat(g, x, y, dir, walkPhase, t, carry) {
  const bob = walkPhase ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(t * 2) * 0.8;
  const yy = y - bob;
  g.save();
  g.translate(x, yy);
  g.scale(dir, 1);
  // tail
  g.strokeStyle = PAL.catDark; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-16, -18);
  g.quadraticCurveTo(-30, -26, -26 + Math.sin(t * 3) * 3, -40);
  g.stroke();
  // body
  g.fillStyle = PAL.cat;
  ell(g, 0, -20, 20, 15); g.fill();
  g.fillStyle = '#ffe3c2';
  ell(g, 3, -16, 11, 9); g.fill();
  // legs
  g.fillStyle = PAL.catDark;
  const lp = walkPhase ? Math.sin(walkPhase) * 6 : 0;
  rr(g, -12 + lp, -8, 7, 9, 3); g.fill();
  rr(g, 6 - lp, -8, 7, 9, 3); g.fill();
  // head
  g.fillStyle = PAL.cat;
  circ(g, 12, -38, 13); g.fill();
  tri(g, 2, -47, 6, -58, 11, -48); g.fill();
  tri(g, 16, -48, 22, -58, 24, -46); g.fill();
  g.fillStyle = PAL.pink;
  tri(g, 5, -49, 7, -55, 9, -49); g.fill();
  // baker hat
  g.fillStyle = '#fff7e8';
  rr(g, 2, -56, 20, 7, 3); g.fill();
  circ(g, 7, -58, 6); g.fill(); circ(g, 14, -60, 7); g.fill(); circ(g, 20, -58, 6); g.fill();
  // face
  const blink = (t % 3.7) > 3.55;
  g.fillStyle = PAL.ink;
  if (blink) { g.fillRect(16, -39, 6, 2); } else { circ(g, 19, -38, 2.2); g.fill(); }
  g.fillStyle = PAL.pink;
  tri(g, 23, -34, 27, -33, 23, -31); g.fill();
  g.strokeStyle = PAL.ink; g.lineWidth = 1.4;
  line(g, 24, -30, 20, -28);
  // scarf
  g.fillStyle = PAL.red;
  rr(g, 0, -28, 18, 6, 3); g.fill();
  rr(g, -2, -24, 6, 12 + Math.sin(t * 4) * 1.5, 3); g.fill();
  if (carry) { // something held in front paws
    g.fillStyle = PAL.catDark;
    rr(g, 14, -22, 12, 5, 2); g.fill();
  }
  g.restore();
}

export function drawPigeon(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#8d99c9';
  ell(g, 0, -12, 16, 12); g.fill();
  g.fillStyle = '#6f7fb8';
  ell(g, -4, -14, 10, 7); g.fill();
  g.fillStyle = '#aeb9e2';
  circ(g, 13, -24, 8); g.fill();
  g.fillStyle = '#ffb36b';
  tri(g, 20, -24, 27, -22, 20, -20); g.fill();
  g.fillStyle = PAL.ink; circ(g, 15, -25, 1.8); g.fill();
  g.fillStyle = '#5db06e'; // postman's cap
  rr(g, 6, -33, 15, 5, 2); g.fill();
  rr(g, 16, -30, 9, 3, 1); g.fill();
  g.strokeStyle = '#e4572e'; g.lineWidth = 2;
  line(g, -2, -3, -2, 2); line(g, 5, -3, 5, 2);
  g.restore();
}

export function drawGoat(g, x, y, t, hasSpecs) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#e8e2d4';
  ell(g, 0, -34, 26, 18); g.fill();
  g.fillRect(-18, -22, 6, 22); g.fillRect(12, -22, 6, 22);
  circ(g, 24, -52, 13); g.fill();
  g.strokeStyle = '#c9bfa8'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(18, -62, 8, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
  g.beginPath(); g.arc(30, -62, 8, Math.PI * 1.1, Math.PI * 2.1); g.stroke();
  g.fillStyle = '#d8cdb4'; // beard
  tri(g, 28, -44, 36, -44, 32, -30); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, 28, -54, 2); g.fill();
  g.fillStyle = PAL.pink;
  ell(g, 36, -48, 3, 2); g.fill();
  if (hasSpecs) {
    g.strokeStyle = '#8a6d3b'; g.lineWidth = 2;
    circ(g, 28, -54, 5); g.stroke();
    circ(g, 36, -53, 4); g.stroke();
    line(g, 33, -54, 32, -53);
  } else {
    g.strokeStyle = '#8a6d3b'; g.lineWidth = 2; // squint lines
    line(g, 24, -56, 32, -55); line(g, 24, -52, 32, -53);
  }
  g.restore();
}

export function drawHedgehog(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#6b4a2f';
  ell(g, 0, -14, 20, 14); g.fill();
  g.strokeStyle = '#4e3319'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.15 + i * 0.09);
    line(g, Math.cos(a) * 16, -14 - Math.sin(a) * 10, Math.cos(a) * 23, -14 - Math.sin(a) * 17);
  }
  g.fillStyle = '#f2d5b8';
  circ(g, 15, -16, 9); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, 18, -18, 1.8); g.fill();
  circ(g, 23, -14, 2.2); g.fill();
  g.fillStyle = PAL.pink; // flower in spines
  circ(g, -6, -27, 3); g.fill(); circ(g, -11, -24, 3); g.fill(); circ(g, -1, -24, 3); g.fill();
  g.fillStyle = PAL.gold; circ(g, -6, -24, 2); g.fill();
  g.restore();
}

export function drawFrog(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#57b06a';
  ell(g, 0, -12, 16, 12); g.fill();
  circ(g, -8, -26, 6); g.fill(); circ(g, 8, -26, 6); g.fill();
  g.fillStyle = '#fff';
  circ(g, -8, -27, 4); g.fill(); circ(g, 8, -27, 4); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, -7, -26, 2); g.fill(); circ(g, 9, -26, 2); g.fill();
  g.strokeStyle = '#2f7a45'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, -16, 8, 0.3, Math.PI - 0.3); g.stroke();
  g.fillStyle = '#f2c14e'; // fishing hat
  ell(g, 0, -30, 16, 4); g.fill();
  rr(g, -8, -38, 16, 8, 3); g.fill();
  g.restore();
}

export function drawOwl(g, x, y, t, awake) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#8a6d4f';
  ell(g, 0, -20, 17, 20); g.fill();
  g.fillStyle = '#e8d9b8';
  ell(g, 0, -14, 11, 13); g.fill();
  g.fillStyle = '#8a6d4f';
  tri(g, -14, -36, -8, -46, -4, -36); g.fill();
  tri(g, 14, -36, 8, -46, 4, -36); g.fill();
  g.fillStyle = '#fff';
  circ(g, -6, -30, 6); g.fill(); circ(g, 6, -30, 6); g.fill();
  g.fillStyle = PAL.ink;
  if (awake) { circ(g, -6, -30, 2.6); g.fill(); circ(g, 6, -30, 2.6); g.fill(); }
  else {
    g.strokeStyle = PAL.ink; g.lineWidth = 2;
    line(g, -10, -30, -2, -30); line(g, 2, -30, 10, -30);
    g.fillStyle = '#cfd8ff'; g.font = 'bold 13px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('z', 20, -40 + Math.sin(t * 2) * 2);
    g.fillText('Z', 28, -50 + Math.sin(t * 2 + 1) * 2);
  }
  g.fillStyle = '#ffb36b';
  tri(g, -3, -24, 3, -24, 0, -19); g.fill();
  g.strokeStyle = '#6e5636'; g.lineWidth = 3;
  line(g, -6, -2, -6, 2); line(g, 6, -2, 6, 2);
  g.restore();
}

export function drawMole(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#5a4a63';
  ell(g, 0, -14, 17, 14); g.fill();
  g.fillStyle = '#e8c8d8';
  ell(g, 14, -12, 7, 5); g.fill();
  g.fillStyle = PAL.pink;
  circ(g, 20, -13, 3); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, 8, -18, 1.8); g.fill();
  g.strokeStyle = '#3d3247'; g.lineWidth = 2; // spectacles
  circ(g, 8, -18, 5); g.stroke();
  line(g, 3, -18, -6, -20);
  g.fillStyle = '#f2c14e'; // reading lamp glow dot on headband
  circ(g, 2, -28, 3); g.fill();
  g.restore();
}

export function drawMice(g, x, y, t) {
  // Two mayors, one coat. Pip stands on Squeak's shoulders, as is tradition.
  g.save(); g.translate(x, y);
  g.fillStyle = '#7a3b5e'; // the mayoral coat
  rr(g, -13, -46, 26, 46, 6); g.fill();
  g.fillStyle = PAL.gold;
  circ(g, 0, -30, 2); g.fill(); circ(g, 0, -20, 2); g.fill();
  // Squeak (bottom)
  g.fillStyle = '#c9c2d4';
  circ(g, 0, -52, 9); g.fill();
  circ(g, -8, -59, 4); g.fill(); circ(g, 8, -59, 4); g.fill();
  g.fillStyle = PAL.pink;
  circ(g, -8, -59, 2); g.fill(); circ(g, 8, -59, 2); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, -3, -52, 1.6); g.fill(); circ(g, 3, -52, 1.6); g.fill();
  circ(g, 0, -48, 1.8); g.fill();
  // Pip (top, wearing the hat)
  g.fillStyle = '#d8d2e4';
  circ(g, 0, -72, 8); g.fill();
  circ(g, -7, -78, 3.5); g.fill(); circ(g, 7, -78, 3.5); g.fill();
  g.fillStyle = PAL.ink;
  circ(g, -3, -72, 1.5); g.fill(); circ(g, 3, -72, 1.5); g.fill();
  circ(g, 0, -68, 1.6); g.fill();
  g.fillStyle = '#3a2a5e';
  rr(g, -9, -86, 18, 4, 2); g.fill();
  rr(g, -6, -94, 12, 9, 2); g.fill();
  g.restore();
}

export function drawBees(g, x, y, t, calm) {
  for (let i = 0; i < 5; i++) {
    const a = t * (calm ? 0.7 : 2.2) + i * 1.26;
    const r = calm ? 40 : 30;
    const bx = x + Math.cos(a) * r, by = y + Math.sin(a * 1.3) * 10;
    g.fillStyle = '#f2c14e';
    ell(g, bx, by, 5, 4); g.fill();
    g.fillStyle = PAL.ink;
    g.fillRect(bx - 1, by - 4, 2, 8);
    g.globalAlpha = 0.6;
    g.fillStyle = '#ffffff';
    ell(g, bx, by - 5, 4, 2); g.fill();
    g.globalAlpha = 1;
  }
}

// ---- inventory icons (drawn in a ~34px box centred on x,y) ---------------

export function drawItemIcon(g, id, x, y, t) {
  g.save(); g.translate(x, y);
  g.lineWidth = 2;
  switch (id) {
    case 'spoon':
      g.strokeStyle = '#c98d54'; g.lineCap = 'round';
      line(g, -8, 12, 4, -2);
      g.fillStyle = '#e0aa6e'; ell(g, 8, -8, 6, 8); g.fill();
      break;
    case 'worm':
      g.strokeStyle = '#e88ca0'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-10, 6); g.quadraticCurveTo(-3, -6, 3, 2); g.quadraticCurveTo(8, 8, 11, 0); g.stroke();
      g.fillStyle = PAL.ink; circ(g, 11, -1, 1.4); g.fill();
      break;
    case 'cap':
      g.fillStyle = '#cfd8e6'; circ(g, 0, 0, 10); g.fill();
      g.strokeStyle = '#8d99c9'; circ(g, 0, 0, 10); g.stroke();
      g.fillStyle = '#8d99c9'; circ(g, 0, 0, 5); g.fill();
      break;
    case 'coin':
      g.fillStyle = PAL.gold; circ(g, 0, 0, 10); g.fill();
      g.strokeStyle = '#b8860b'; circ(g, 0, 0, 10); g.stroke(); circ(g, 0, 0, 6); g.stroke();
      g.fillStyle = '#b8860b'; g.font = 'bold 10px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('1', 0, 1);
      break;
    case 'smudge':
      g.strokeStyle = '#7a8a5a'; g.lineWidth = 3; g.lineCap = 'round';
      line(g, -6, 12, 2, -4); line(g, 0, 12, 6, -6); line(g, 6, 12, 10, -2);
      g.strokeStyle = '#cfd8ff'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(4, -8); g.quadraticCurveTo(0, -13, 5, -16); g.stroke();
      break;
    case 'honey': case 'jamJar': case 'glowJar':
      g.fillStyle = id === 'honey' ? '#f2b64e' : (id === 'glowJar' ? '#dff5b0' : 'rgba(200,220,255,0.35)');
      rr(g, -8, -8, 16, 20, 4); g.fill();
      g.fillStyle = '#a5503c'; rr(g, -9, -13, 18, 6, 2); g.fill();
      if (id === 'glowJar') { g.fillStyle = PAL.glow; circ(g, -3, 0, 2); g.fill(); circ(g, 3, 4, 2); g.fill(); circ(g, 1, -4, 1.6); g.fill(); }
      break;
    case 'tea':
      g.fillStyle = '#5db06e';
      ell(g, -4, 2, 6, 10); g.fill(); ell(g, 5, 0, 6, 10); g.fill();
      g.strokeStyle = '#2f7a45'; line(g, 0, 10, 0, -10);
      break;
    case 'flour':
      g.fillStyle = '#e8dcc0'; rr(g, -10, -10, 20, 22, 5); g.fill();
      g.strokeStyle = '#b8a67e'; rr(g, -10, -10, 20, 22, 5); g.stroke();
      g.fillStyle = '#b8a67e'; g.font = 'bold 8px system-ui'; g.textAlign = 'center';
      g.fillText('FLOUR', 0, 2);
      break;
    case 'specs':
      g.strokeStyle = '#8a6d3b'; g.lineWidth = 2;
      circ(g, -6, 0, 5); g.stroke(); circ(g, 6, 0, 5); g.stroke();
      line(g, -1, 0, 1, 0);
      break;
    case 'sweetDough': case 'teaBatter': case 'berryDough': case 'goldenDough':
      g.fillStyle = id === 'berryDough' ? '#cfe8a8' : (id === 'goldenDough' ? '#ffd98a' : '#f2ddae');
      ell(g, 0, 4, 12, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)'; ell(g, -4, 0, 5, 3); g.fill();
      if (id === 'teaBatter') { g.fillStyle = '#5db06e'; circ(g, 3, 2, 2); g.fill(); circ(g, -5, 5, 1.6); g.fill(); }
      break;
    case 'teaCake':
      g.fillStyle = '#e8a84e'; rr(g, -12, -2, 24, 12, 4); g.fill();
      g.fillStyle = '#fff3d8'; rr(g, -12, -8, 24, 7, 3); g.fill();
      g.fillStyle = '#5db06e'; circ(g, 0, -9, 2.4); g.fill();
      break;
    case 'berryTart':
      g.fillStyle = '#c98d54'; ell(g, 0, 4, 13, 7); g.fill();
      g.fillStyle = '#dff5b0'; ell(g, 0, 0, 11, 5); g.fill();
      g.fillStyle = PAL.glow; circ(g, -5, -1, 2.4); g.fill(); circ(g, 4, -2, 2.4); g.fill(); circ(g, 0, 2, 2); g.fill();
      break;
    case 'clapper':
      g.fillStyle = '#8d99c9'; circ(g, 0, 6, 7); g.fill();
      g.strokeStyle = '#5a6a9e'; line(g, 0, -1, 0, -12);
      break;
    case 'lemon':
      g.fillStyle = '#f7e14e'; ell(g, 0, 0, 11, 8); g.fill();
      g.fillStyle = '#5db06e'; ell(g, 7, -7, 4, 2); g.fill();
      break;
    case 'berries':
      g.fillStyle = PAL.glow;
      circ(g, -5, 2, 4.5); g.fill(); circ(g, 4, 4, 4.5); g.fill(); circ(g, 0, -4, 4.5); g.fill();
      g.fillStyle = '#2f7a45'; ell(g, 0, -9, 4, 2); g.fill();
      break;
    case 'petal':
      g.fillStyle = '#ffb36b';
      g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(9, 0, 0, 12); g.quadraticCurveTo(-9, 0, 0, -12); g.fill();
      g.strokeStyle = '#e4572e'; line(g, 0, -10, 0, 10);
      break;
    case 'croissant':
      g.fillStyle = '#f2b64e';
      ell(g, 0, 0, 13, 8); g.fill();
      g.strokeStyle = '#c97b3d';
      g.beginPath(); g.arc(-6, 0, 5, -1.2, 1.2); g.stroke();
      g.beginPath(); g.arc(6, 0, 5, Math.PI - 1.2, Math.PI + 1.2); g.stroke();
      sparkle(g, 8, -9, t || 0, 2);
      break;
    case 'poem':
      g.fillStyle = PAL.paper; rr(g, -8, -12, 16, 24, 2); g.fill();
      g.strokeStyle = '#b8a67e'; line(g, -5, -6, 5, -6); line(g, -5, -1, 5, -1); line(g, -5, 4, 3, 4);
      break;
    case 'ribbon':
      g.fillStyle = PAL.gold;
      tri(g, 0, 0, -12, -7, -12, 7); g.fill();
      tri(g, 0, 0, 12, -7, 12, 7); g.fill();
      circ(g, 0, 0, 4); g.fill();
      break;
    case 'lantern':
      g.fillStyle = '#ffdf8a'; rr(g, -7, -9, 14, 18, 5); g.fill();
      g.strokeStyle = '#8a6d3b'; rr(g, -7, -9, 14, 18, 5); g.stroke();
      line(g, 0, -9, 0, -13);
      g.fillStyle = '#ffb36b'; circ(g, 0, 0, 3.5); g.fill();
      break;
    default:
      g.fillStyle = '#cfd8ff'; circ(g, 0, 0, 8); g.fill();
  }
  g.restore();
}

// ---- scenes ---------------------------------------------------------------

export function paintBakery(g, st, t) {
  // warm interior walls
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#4a2f3f'); grad.addColorStop(1, '#5e3a2e');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  // window with the night outside
  g.save();
  rr(g, 640, 84, 150, 130, 10); g.clip();
  paintSky(g, st, t, 214);
  g.restore();
  g.strokeStyle = PAL.woodDark; g.lineWidth = 6; rr(g, 640, 84, 150, 130, 10); g.stroke();
  g.lineWidth = 3; line(g, 715, 84, 715, 214); line(g, 640, 149, 790, 149);
  // floorboards
  ground(g, 360, '#7a5230', '#4e3319');
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) line(g, i * 120, 360, i * 120 - 30, SCENE_H);
  // brick oven
  g.fillStyle = PAL.brickDark; rr(g, 52, 140, 190, 224, 14); g.fill();
  g.fillStyle = PAL.brick;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
    rr(g, 62 + c * 45 + (r % 2) * 12, 152 + r * 34, 36, 22, 4); g.fill();
  }
  const flick = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
  g.fillStyle = '#2a1408'; ell(g, 147, 268, 52, 44); g.fill();
  g.globalAlpha = flick;
  g.fillStyle = '#ff8c42'; ell(g, 147, 282, 38, 26); g.fill();
  g.fillStyle = '#ffd98a'; ell(g, 147, 290, 24, 15); g.fill();
  g.globalAlpha = 1;
  g.fillStyle = PAL.woodDark; rr(g, 88, 316, 118, 12, 4); g.fill();
  g.fillStyle = PAL.cream; g.font = 'bold 12px system-ui'; g.textAlign = 'center';
  g.fillText('OVEN', 147, 168);
  // shelf with jars
  g.fillStyle = PAL.wood; g.fillRect(278, 168, 200, 10);
  g.fillStyle = PAL.woodDark; g.fillRect(290, 178, 8, 16); g.fillRect(458, 178, 8, 16);
  const jarCols = ['#e4572e', '#f2c14e', '#5db06e', '#ff9ec7'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = jarCols[i]; rr(g, 292 + i * 34, 138, 24, 30, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(296 + i * 34, 142, 5, 20);
  }
  if (!st.jamTaken) { // the empty jam jar Biscuit can take
    g.fillStyle = 'rgba(200,220,255,0.4)'; rr(g, 436, 136, 26, 32, 5); g.fill();
    g.strokeStyle = '#cfd8ff'; g.lineWidth = 2; rr(g, 436, 136, 26, 32, 5); g.stroke();
    g.fillStyle = '#a5503c'; g.fillRect(434, 131, 30, 7);
  }
  // counter + drawer
  g.fillStyle = PAL.wood; rr(g, 278, 252, 210, 112, 8); g.fill();
  g.fillStyle = '#8a5f36'; rr(g, 270, 240, 226, 16, 6); g.fill();
  g.fillStyle = PAL.woodDark; rr(g, 300, 272, 80, 34, 5); g.fill();
  g.fillStyle = PAL.gold; circ(g, 340, 289, 5); g.fill();
  g.fillStyle = '#f7ecd4'; // a loaf cooling on the counter
  ell(g, 440, 232, 26, 12); g.fill();
  g.strokeStyle = '#c97b3d'; g.lineWidth = 2;
  line(g, 428, 226, 436, 234); line(g, 440, 225, 448, 233);
  // order card pinned to the wall
  g.fillStyle = PAL.paper; rr(g, 522, 120, 92, 116, 4); g.fill();
  g.fillStyle = PAL.red; circ(g, 568, 128, 5); g.fill();
  g.fillStyle = PAL.ink; g.font = 'bold 12px system-ui'; g.textAlign = 'center';
  g.fillText('ORDERS', 568, 146);
  g.font = '11px system-ui';
  const rows = [['Tea Cake', st.stampHoot], ['Bell', st.stampMayor], ['Tart', st.stampMole]];
  rows.forEach((r, i) => {
    g.fillStyle = PAL.ink; g.textAlign = 'left';
    g.fillText(r[0], 534, 168 + i * 22);
    g.fillStyle = r[1] ? '#2f7a45' : '#b8a67e';
    g.fillText(r[1] ? '\u2713' : '\u00B7', 596, 168 + i * 22);
  });
  // pigeon perch + pigeon (until the orders are explained)
  g.strokeStyle = PAL.woodDark; g.lineWidth = 5;
  line(g, 806, 220, 856, 220);
  if (!st.pigeonGone) drawPigeon(g, 831, 220, t);
  // garden soil patch by the door
  g.fillStyle = '#4e3319'; ell(g, 822, 384, 62, 16); g.fill();
  g.fillStyle = '#6b4a2f'; ell(g, 822, 378, 52, 13); g.fill();
  g.fillStyle = PAL.leaf;
  for (let i = 0; i < 5; i++) { const gx = 788 + i * 17; tri(g, gx, 378, gx + 4, 364, gx + 8, 378); g.fill(); }
  if (st.wormDug && !st.wormTaken) { g.strokeStyle = '#e88ca0'; g.lineWidth = 3; g.beginPath(); g.moveTo(812, 374); g.quadraticCurveTo(820, 366, 828, 373); g.stroke(); }
  // exit door to the market
  g.fillStyle = PAL.woodDark; rr(g, 898, 196, 54, 168, 8); g.fill();
  g.fillStyle = PAL.wood; rr(g, 904, 204, 42, 152, 6); g.fill();
  g.fillStyle = PAL.gold; circ(g, 938, 282, 4); g.fill();
  signPost(g, 910, 150, 'MARKET', 1);
}

export function paintMarket(g, st, t) {
  paintSky(g, st, t, 330);
  ground(g, 330, '#5a4a63', '#3d3247');
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2;
  for (let i = 0; i < 12; i++) { ell(g, 60 + i * 80, 366 + (i % 3) * 16, 30, 7); g.stroke(); }
  // bunting
  for (let s = 0; s < 2; s++) {
    const y0 = 30 + s * 26;
    g.strokeStyle = 'rgba(247,236,212,0.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(480, y0 + 44, 960, y0); g.stroke();
    const cols = ['#e4572e', '#f2c14e', '#5db06e', '#ff9ec7', '#7fc4de'];
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 66, y = y0 + Math.sin((x / 960) * Math.PI) * 30;
      g.fillStyle = cols[i % 5];
      tri(g, x - 9, y, x + 9, y, x, y + 16); g.fill();
    }
  }
  // herb stall (left)
  g.fillStyle = PAL.woodDark;
  g.fillRect(70, 200, 8, 140); g.fillRect(286, 200, 8, 140);
  g.fillStyle = '#2f7a45'; rr(g, 52, 168, 260, 34, 8); g.fill();
  g.fillStyle = '#f7ecd4';
  for (let i = 0; i < 6; i++) g.fillRect(58 + i * 43, 168, 20, 34);
  g.fillStyle = PAL.wood; rr(g, 60, 292, 244, 52, 6); g.fill();
  g.fillStyle = '#8a5f36'; g.fillRect(56, 284, 252, 12);
  // jars and smudge sticks on the counter
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#5db06e', '#f2c14e', '#ff9ec7'][i]; rr(g, 78 + i * 30, 258, 20, 26, 4); g.fill(); }
  g.strokeStyle = '#7a8a5a'; g.lineWidth = 3;
  for (let i = 0; i < 3; i++) line(g, 238 + i * 12, 284, 244 + i * 12, 262);
  g.fillStyle = PAL.cream; g.font = 'bold 13px system-ui'; g.textAlign = 'center';
  g.fillText('HERBS & TEAS', 182, 160);
  drawHedgehog(g, 182, 292, t);
  // fountain (centre)
  g.fillStyle = '#8d99c9'; ell(g, 480, 356, 96, 22); g.fill();
  g.fillStyle = PAL.water; ell(g, 480, 350, 84, 16); g.fill();
  g.fillStyle = PAL.waterHi; ell(g, 480, 347, 60, 10); g.fill();
  g.fillStyle = '#aeb9e2'; rr(g, 468, 272, 24, 72, 6); g.fill();
  ell(g, 480, 272, 34, 9); g.fill();
  g.strokeStyle = PAL.waterHi; g.lineWidth = 3;
  const ph = (t * 60) % 20;
  g.beginPath(); g.moveTo(480, 262); g.quadraticCurveTo(452, 300 + ph * 0.2, 446, 344); g.stroke();
  g.beginPath(); g.moveTo(480, 262); g.quadraticCurveTo(508, 300 + ph * 0.2, 514, 344); g.stroke();
  if (!st.coinTaken) sparkle(g, 452, 350, t, 1);
  if (!st.petalMarket) sparkle(g, 548, 342, t, 5);
  // bottle cap on the cobbles
  if (!st.capTaken) { g.fillStyle = '#cfd8e6'; circ(g, 648, 388, 6); g.fill(); sparkle(g, 648, 380, t, 3); }
  // signs
  signPost(g, 48, 330, 'BAKERY', -1);
  signPost(g, 912, 330, 'MILL', 1);
  signPost(g, 700, 352, 'POND', 1);
  signPost(g, 832, 300, 'FESTIVAL', 1);
}

export function paintMill(g, st, t) {
  paintSky(g, st, t, 330);
  ground(g, 330, '#4a5e3a', '#2f4423');
  // windmill tower
  g.fillStyle = '#e8dcc0';
  tri(g, 316, 356, 356, 150, 444, 150); g.fill();
  g.fillRect(356, 150, 88, 206);
  tri(g, 444, 356, 444, 150, 484, 356); g.fill();
  g.fillStyle = PAL.brickDark;
  tri(g, 340, 152, 400, 96, 460, 152); g.fill();
  if (!st.petalMill) sparkle(g, 452, 128, t, 7);
  // turning wheel
  g.save(); g.translate(400, 168); g.rotate(t * 0.35);
  g.strokeStyle = PAL.woodDark; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    g.save(); g.rotate(i * Math.PI / 2);
    line(g, 0, 0, 0, -86);
    g.fillStyle = '#f7ecd4'; rr(g, 2, -86, 30, 44, 4); g.fill();
    g.restore();
  }
  g.fillStyle = PAL.woodDark; circ(g, 0, 0, 10); g.fill();
  g.restore();
  // door + window
  g.fillStyle = PAL.woodDark; rr(g, 382, 286, 38, 70, 6); g.fill();
  g.fillStyle = '#ffd98a'; rr(g, 388, 196, 24, 24, 4); g.fill();
  g.strokeStyle = PAL.woodDark; g.lineWidth = 3; rr(g, 388, 196, 24, 24, 4); g.stroke();
  // flour sacks
  for (let i = 0; i < 3; i++) {
    g.fillStyle = '#e8dcc0'; rr(g, 478 + i * 30, 322 - (i === 1 ? 14 : 0), 28, 34, 7); g.fill();
    g.fillStyle = '#b8a67e'; g.font = 'bold 7px system-ui'; g.textAlign = 'center';
    g.fillText('FLOUR', 492 + i * 30, 342 - (i === 1 ? 14 : 0));
  }
  // fence
  g.strokeStyle = PAL.woodDark; g.lineWidth = 5;
  line(g, 560, 352, 900, 352); line(g, 560, 372, 900, 372);
  for (let i = 0; i < 6; i++) { g.fillStyle = PAL.wood; g.fillRect(568 + i * 64, 334, 8, 52); }
  // hay pile with the spectacles hiding inside
  g.fillStyle = '#e8c96a';
  ell(g, 700, 372, 74, 30); g.fill();
  ell(g, 676, 354, 44, 22); g.fill();
  g.strokeStyle = '#c9a83b'; g.lineWidth = 2;
  for (let i = 0; i < 8; i++) line(g, 648 + i * 14, 378, 656 + i * 14, 356);
  if (st.haySearched && !st.specsTaken) sparkle(g, 700, 350, t, 2);
  drawGoat(g, 580, FLOOR_Y, t, st.goatSpecs);
  signPost(g, 48, 330, 'MARKET', -1);
}

export function paintPond(g, st, t) {
  paintSky(g, st, t, 296);
  ground(g, 296, '#3d5e46', '#27402e');
  // tree with the beehive
  g.fillStyle = PAL.woodDark;
  rr(g, 128, 180, 26, 180, 8); g.fill();
  g.strokeStyle = PAL.woodDark; g.lineWidth = 10; g.lineCap = 'round';
  line(g, 140, 200, 220, 150);
  g.fillStyle = PAL.leafDark;
  circ(g, 120, 130, 62); g.fill(); circ(g, 190, 104, 54); g.fill(); circ(g, 70, 170, 44); g.fill();
  g.fillStyle = PAL.leaf;
  circ(g, 130, 120, 46); g.fill(); circ(g, 196, 96, 38); g.fill();
  // hive
  g.fillStyle = '#e8b64e';
  ell(g, 222, 196, 24, 30); g.fill();
  g.strokeStyle = '#b8860b'; g.lineWidth = 3;
  line(g, 200, 184, 244, 184); line(g, 198, 198, 246, 198); line(g, 202, 212, 242, 212);
  g.fillStyle = '#4e3319'; circ(g, 222, 206, 5); g.fill();
  drawBees(g, 222, 196, t, st.hiveCalm);
  // pond water
  const wg = g.createLinearGradient(0, 310, 0, SCENE_H);
  wg.addColorStop(0, PAL.water); wg.addColorStop(1, '#274b63');
  g.fillStyle = wg;
  g.beginPath(); g.moveTo(430, 316); g.quadraticCurveTo(700, 296, 960, 316); g.lineTo(960, 386); g.lineTo(430, 386); g.closePath(); g.fill();
  g.fillStyle = '#2c4d30'; g.fillRect(0, 386, W, SCENE_H - 386);
  g.fillStyle = '#3d6e46'; g.fillRect(0, 386, W, 5);
  g.strokeStyle = 'rgba(191,230,255,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 336 + i * 14, off = Math.sin(t * 1.6 + i) * 8;
    line(g, 500 + i * 60 + off, y, 540 + i * 60 + off, y);
  }
  // moon reflection
  g.globalAlpha = 0.35; g.fillStyle = '#f7ecd4';
  ell(g, 820, 356, 30, 6); g.fill(); ell(g, 826, 372, 20, 4); g.fill();
  g.globalAlpha = 1;
  // lily pads + petal
  g.fillStyle = PAL.leafDark;
  ell(g, 780, 344, 26, 8); g.fill(); ell(g, 700, 368, 20, 7); g.fill(); ell(g, 880, 372, 24, 8); g.fill();
  g.fillStyle = PAL.pink; circ(g, 780, 340, 5); g.fill();
  if (!st.petalPond) sparkle(g, 782, 332, t, 9);
  // dock
  g.fillStyle = PAL.wood;
  for (let i = 0; i < 5; i++) g.fillRect(520 + i * 34, 322, 30, 10);
  g.fillStyle = PAL.woodDark;
  g.fillRect(532, 332, 8, 30); g.fillRect(660, 332, 8, 30);
  drawFrog(g, 610, 322, t);
  // fishing rod + line
  g.strokeStyle = PAL.woodDark; g.lineWidth = 3;
  line(g, 622, 300, 676, 262);
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.4;
  line(g, 676, 262, 676, 330 + Math.sin(t * 2) * 3);
  g.fillStyle = PAL.red; circ(g, 676, 332 + Math.sin(t * 2) * 3, 3); g.fill();
  // fireflies (catchable with a jar)
  if (!st.firefliesCaught) {
    for (let i = 0; i < 9; i++) {
      const fx = 720 + rnd(i + 40) * 200 + Math.sin(t * 0.9 + i * 2) * 14;
      const fy = 210 + rnd(i + 60) * 80 + Math.cos(t * 1.3 + i) * 10;
      g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      g.fillStyle = PAL.glow; circ(g, fx, fy, 3); g.fill();
      g.globalAlpha = 0.18; circ(g, fx, fy, 8); g.fill();
      g.globalAlpha = 1;
    }
  }
  signPost(g, 48, 330, 'MARKET', -1);
  signPost(g, 912, 300, 'OLD OAK', 1);
}

export function paintOak(g, st, t) {
  paintSky(g, st, t, 330);
  ground(g, 330, '#3d5e46', '#22382a');
  // the great oak
  g.fillStyle = '#5e4028';
  g.beginPath();
  g.moveTo(440, 392); g.quadraticCurveTo(452, 240, 470, 170);
  g.lineTo(530, 170); g.quadraticCurveTo(548, 240, 560, 392); g.closePath(); g.fill();
  g.strokeStyle = '#5e4028'; g.lineWidth = 16; g.lineCap = 'round';
  line(g, 490, 190, 400, 130); line(g, 515, 185, 610, 120); line(g, 500, 170, 500, 96);
  g.fillStyle = PAL.leafDark;
  circ(g, 400, 110, 66); g.fill(); circ(g, 520, 70, 76); g.fill(); circ(g, 630, 110, 60); g.fill();
  g.fillStyle = PAL.leaf;
  circ(g, 420, 100, 48); g.fill(); circ(g, 540, 62, 54); g.fill(); circ(g, 620, 100, 42); g.fill();
  // Hoot's branch
  g.strokeStyle = '#5e4028'; g.lineWidth = 9;
  line(g, 520, 150, 640, 158);
  drawOwl(g, 596, 158, t, st.stampHoot);
  // knothole library window
  g.fillStyle = '#ffd98a'; circ(g, 500, 250, 13); g.fill();
  g.strokeStyle = '#3d2812'; g.lineWidth = 3; circ(g, 500, 250, 13); g.stroke();
  // cave mouth under the roots (left)
  g.fillStyle = '#171126';
  g.beginPath(); g.moveTo(170, 392); g.quadraticCurveTo(180, 296, 240, 292); g.quadraticCurveTo(300, 296, 310, 392); g.closePath(); g.fill();
  g.strokeStyle = '#5e4028'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(170, 392); g.quadraticCurveTo(180, 296, 240, 292); g.quadraticCurveTo(300, 296, 310, 392); g.stroke();
  if (st.inv.includes('glowJar')) { g.globalAlpha = 0.25; g.fillStyle = PAL.glow; ell(g, 240, 360, 40, 24); g.fill(); g.globalAlpha = 1; }
  // Madame Mole's burrow door (right)
  g.fillStyle = '#4e3319'; rr(g, 700, 312, 64, 80, 26); g.fill();
  g.fillStyle = PAL.wood; rr(g, 706, 318, 52, 74, 22); g.fill();
  g.fillStyle = PAL.gold; circ(g, 750, 356, 4); g.fill();
  g.fillStyle = '#ffd98a'; circ(g, 732, 336, 7); g.fill();
  drawMole(g, 676, FLOOR_Y, t);
  // little book stack by the door
  g.fillStyle = '#a5503c'; g.fillRect(780, 380, 26, 8);
  g.fillStyle = '#3d7ea6'; g.fillRect(783, 372, 22, 8);
  g.fillStyle = '#5db06e'; g.fillRect(786, 365, 18, 7);
  signPost(g, 48, 330, 'POND', -1);
}

export function paintCave(g, st, t) {
  g.fillStyle = '#0d0a1c'; g.fillRect(0, 0, W, SCENE_H);
  // rocky walls
  g.fillStyle = '#241d3d';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 120);
  g.quadraticCurveTo(700, 60, 480, 84); g.quadraticCurveTo(240, 60, 0, 130); g.closePath(); g.fill();
  g.fillStyle = '#1a1430';
  for (let i = 0; i < 7; i++) { const x = 80 + i * 130; tri(g, x, 84, x + 26, 84, x + 13, 130 + (i % 3) * 16); g.fill(); }
  ground(g, 356, '#241d3d', '#120d24');
  // firefly-jar light pool around Biscuit's side
  const lg = g.createRadialGradient(300, 330, 30, 300, 330, 340);
  lg.addColorStop(0, 'rgba(184,242,109,0.20)'); lg.addColorStop(1, 'rgba(184,242,109,0)');
  g.fillStyle = lg; g.fillRect(0, 0, W, SCENE_H);
  // crystals
  const cry = [[120, 380], [830, 386], [770, 368]];
  cry.forEach((c, i) => {
    g.fillStyle = i % 2 ? '#7fc4de' : '#b8a8ff';
    tri(g, c[0], c[1], c[0] + 12, c[1] - 34, c[0] + 24, c[1]); g.fill();
    g.globalAlpha = 0.25; circ(g, c[0] + 12, c[1] - 16, 20); g.fill(); g.globalAlpha = 1;
  });
  // glowberry bush
  g.fillStyle = '#1e4630';
  circ(g, 480, 300, 62); g.fill(); circ(g, 424, 322, 42); g.fill(); circ(g, 538, 322, 42); g.fill();
  g.fillStyle = '#2a5e40';
  circ(g, 470, 288, 44); g.fill(); circ(g, 522, 306, 32); g.fill();
  const berries = st.berriesPicked ? 3 : 11;
  for (let i = 0; i < berries; i++) {
    const bx = 436 + rnd(i + 7) * 96, by = 262 + rnd(i + 21) * 66;
    g.globalAlpha = 0.25; g.fillStyle = PAL.glow; circ(g, bx, by, 9); g.fill();
    g.globalAlpha = 1; circ(g, bx, by, 4); g.fill();
  }
  g.fillStyle = '#cfd8ff'; g.font = 'italic 12px system-ui'; g.textAlign = 'center';
  g.fillText('the berries hum a very small tune', 480, 414);
  // exit light shaft (right)
  g.globalAlpha = 0.16; g.fillStyle = '#ffd98a';
  tri(g, 880, 120, 960, 90, 960, 392); g.fill();
  g.globalAlpha = 1;
  signPost(g, 912, 330, 'OUT', 1);
}

export function paintTower(g, st, t) {
  // stone interior
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#3d3654'); grad.addColorStop(1, '#2a2440');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) g.strokeRect(c * 122 + (r % 2) * 40, r * 46, 118, 42);
  ground(g, 364, '#4a4266', '#2a2440');
  // window with the coming dawn
  g.save(); rr(g, 742, 70, 130, 170, 60); g.clip();
  paintSky(g, st, t, 240);
  g.restore();
  g.strokeStyle = '#171126'; g.lineWidth = 6; rr(g, 742, 70, 130, 170, 60); g.stroke();
  // bell beam + bell
  g.fillStyle = PAL.woodDark; g.fillRect(300, 58, 360, 18);
  const sway = st.bellReady ? Math.sin(t * 1.4) * 0.02 : 0;
  g.save(); g.translate(480, 76); g.rotate(sway);
  g.fillStyle = st.bellPolished ? '#f2c14e' : '#8d8d99';
  g.beginPath();
  g.moveTo(-52, 96); g.quadraticCurveTo(-58, 30, -26, 8); g.lineTo(26, 8);
  g.quadraticCurveTo(58, 30, 52, 96); g.closePath(); g.fill();
  g.fillStyle = st.bellPolished ? '#ffd98a' : '#a8a8b4';
  g.fillRect(-56, 92, 112, 12);
  if (st.bellPolished) { g.globalAlpha = 0.5; g.fillStyle = '#fff3d8'; ell(g, -22, 44, 10, 26); g.fill(); g.globalAlpha = 1; }
  if (st.clapperIn) { g.fillStyle = '#5a6a9e'; circ(g, 0, 112, 9); g.fill(); }
  g.restore();
  // rope
  g.strokeStyle = '#c9bfa8'; g.lineWidth = 4;
  line(g, 556, 76, 556, 250 + Math.sin(t * 1.4) * 3);
  g.fillStyle = '#a5503c'; circ(g, 556, 256 + Math.sin(t * 1.4) * 3, 6); g.fill();
  // bench + mayoral paperwork
  g.fillStyle = PAL.wood; rr(g, 110, 330, 150, 14, 5); g.fill();
  g.fillStyle = PAL.woodDark; g.fillRect(124, 344, 10, 30); g.fillRect(236, 344, 10, 30);
  g.fillStyle = PAL.paper; rr(g, 150, 312, 34, 20, 2); g.fill();
  g.fillStyle = '#a5503c'; circ(g, 200, 322, 5); g.fill();
  drawMice(g, 356, FLOOR_Y, t);
  // stairs door down to the green
  g.fillStyle = '#171126'; rr(g, 848, 268, 66, 124, 8); g.fill();
  g.strokeStyle = PAL.woodDark; g.lineWidth = 4; rr(g, 848, 268, 66, 124, 8); g.stroke();
  signPost(g, 880, 220, 'GREEN', 1);
}

export function paintGreen(g, st, t) {
  paintSky(g, st, t, 320);
  ground(g, 320, '#3d6e46', '#24402c');
  // lemon tree (left)
  g.fillStyle = PAL.woodDark; rr(g, 158, 230, 20, 140, 7); g.fill();
  g.fillStyle = PAL.leafDark;
  circ(g, 168, 170, 74); g.fill(); circ(g, 110, 200, 48); g.fill(); circ(g, 226, 200, 48); g.fill();
  g.fillStyle = PAL.leaf; circ(g, 168, 158, 56); g.fill();
  g.fillStyle = '#f7e14e';
  const lemons = [[130, 150], [190, 130], [220, 180], [110, 200], [168, 196]];
  lemons.forEach((L, i) => { if (!(st.lemonFell && i === 4)) { circ(g, L[0], L[1], 8); g.fill(); } });
  if (st.lemonFell && !st.lemonTaken) { circ(g, 210, 382, 9); g.fill(); sparkle(g, 210, 372, t, 4); }
  // festival stage
  g.fillStyle = PAL.woodDark; rr(g, 360, 330, 280, 34, 6); g.fill();
  g.fillStyle = PAL.wood; rr(g, 352, 316, 296, 18, 6); g.fill();
  g.fillStyle = '#7a3b5e'; rr(g, 352, 196, 22, 122, 6); g.fill(); rr(g, 626, 196, 22, 122, 6); g.fill();
  g.fillStyle = '#93386e'; rr(g, 344, 182, 312, 22, 8); g.fill();
  g.fillStyle = PAL.cream; g.font = 'bold 15px system-ui'; g.textAlign = 'center';
  g.fillText('DAWN FESTIVAL', 500, 197);
  // lanterns on poles (lit once Madame Mole's gift arrives, or at the ceremony)
  const lit = st.stampMole || st.ceremonyReady;
  [300, 700].forEach((x) => {
    g.strokeStyle = PAL.woodDark; g.lineWidth = 5; line(g, x, 392, x, 268);
    g.fillStyle = lit ? '#ffdf8a' : '#8d8d99';
    rr(g, x - 12, 238, 24, 32, 7); g.fill();
    if (lit) { g.globalAlpha = 0.22; circ(g, x, 254, 30); g.fill(); g.globalAlpha = 1; }
  });
  // bunting between poles
  g.strokeStyle = 'rgba(247,236,212,0.55)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(300, 252); g.quadraticCurveTo(500, 300, 700, 252); g.stroke();
  const cols = ['#e4572e', '#f2c14e', '#5db06e', '#ff9ec7', '#7fc4de'];
  for (let i = 0; i < 10; i++) {
    const x = 330 + i * 38, y = 258 + Math.sin((x - 300) / 400 * Math.PI) * 22;
    g.fillStyle = cols[i % 5]; tri(g, x - 8, y, x + 8, y, x, y + 14); g.fill();
  }
  // bell tower silhouette (right)
  g.fillStyle = '#2a2440';
  g.fillRect(836, 150, 84, 242);
  tri(g, 826, 152, 878, 96, 930, 152); g.fill();
  g.fillStyle = '#ffd98a'; rr(g, 862, 176, 32, 44, 14); g.fill();
  g.fillStyle = '#171126'; rr(g, 860, 316, 36, 76, 6); g.fill();
  if (st.ceremonyReady) sparkle(g, 500, 300, t, 6);
  signPost(g, 48, 330, 'MARKET', -1);
  signPost(g, 878, 280, 'BELL TOWER', 1);
}

export function paintTitle(g, st, t) {
  paintSky(g, st, t, 424);
  // village silhouette
  g.fillStyle = '#241d3d';
  g.fillRect(0, 330, W, 94);
  const houses = [[60, 280, 90, 60], [180, 296, 70, 44], [660, 286, 84, 54], [770, 300, 64, 40], [560, 306, 56, 34]];
  houses.forEach((h) => {
    g.fillRect(h[0], h[1], h[2], h[3]);
    tri(g, h[0] - 8, h[1], h[0] + h[2] / 2, h[1] - 30, h[0] + h[2] + 8, h[1]); g.fill();
    g.fillStyle = '#ffd98a';
    g.fillRect(h[0] + 14, h[1] + 16, 12, 14);
    g.fillRect(h[0] + h[2] - 26, h[1] + 16, 12, 14);
    g.fillStyle = '#241d3d';
  });
  // the bakery, warm and awake
  g.fillStyle = '#3d2a4d';
  g.fillRect(400, 262, 160, 78);
  tri(g, 388, 264, 480, 214, 572, 264); g.fill();
  g.fillStyle = '#ffcf8a';
  rr(g, 430, 288, 34, 30, 4); g.fill();
  rr(g, 496, 288, 34, 30, 4); g.fill();
  g.fillStyle = '#ffd98a'; g.font = 'bold 15px system-ui'; g.textAlign = 'center';
  g.fillText('BAKERY', 480, 278);
  // chimney smoke curls
  g.strokeStyle = 'rgba(247,236,212,0.32)'; g.lineWidth = 2.4; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(528 + Math.sin(t * 1.5 + i) * 4, 208 - i * 16 - (t * 8 % 16), 6 + i * 3, 0, Math.PI * 2);
    g.stroke();
  }
  drawCat(g, 480, 354, 1, 0, t, false);
  // title
  g.textAlign = 'center';
  g.fillStyle = 'rgba(18,13,36,0.55)';
  rr(g, 230, 52, 500, 118, 18); g.fill();
  g.fillStyle = PAL.goldSoft;
  g.font = '900 54px Georgia, serif';
  g.fillText('BISCUIT', 480, 106);
  g.fillStyle = PAL.cream;
  g.font = 'italic 19px Georgia, serif';
  g.fillText('The Baker Cat of Bramble Village', 480, 138);
  g.font = '14px system-ui, sans-serif';
  g.fillStyle = '#cfd8ff';
  g.fillText('Three festival orders. One small cat. Dawn is coming.', 480, 160);
}

export function paintEnding(g, st, t, kind) {
  // full sunrise
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#7a6ab8'); grad.addColorStop(0.5, '#e88ca0'); grad.addColorStop(1, '#ffb36b');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  g.fillStyle = '#ffe9a8';
  circ(g, 480, 330, 56); g.fill();
  g.globalAlpha = 0.3; circ(g, 480, 330, 92); g.fill(); g.globalAlpha = 1;
  ground(g, 330, '#4a7a4e', '#2c4d30');
  // stage + banner
  g.fillStyle = PAL.woodDark; rr(g, 360, 330, 280, 34, 6); g.fill();
  g.fillStyle = PAL.wood; rr(g, 352, 316, 296, 18, 6); g.fill();
  g.fillStyle = '#93386e'; rr(g, 344, 182, 312, 22, 8); g.fill();
  g.fillStyle = PAL.cream; g.font = 'bold 15px system-ui'; g.textAlign = 'center';
  g.fillText('DAWN FESTIVAL', 500, 197);
  // falling petals
  for (let i = 0; i < 26; i++) {
    const px = (rnd(i + 3) * W + t * (14 + rnd(i) * 20)) % W;
    const py = (rnd(i + 30) * 300 + t * 26) % 340;
    g.save(); g.translate(px, py); g.rotate(t + i);
    g.fillStyle = i % 2 ? '#ffb36b' : '#ff9ec7';
    ell(g, 0, 0, 6, 3.4); g.fill();
    g.restore();
  }
  // the whole village, gathered
  drawCat(g, 500, 330, 1, 0, t, kind === 'golden');
  drawOwl(g, 420, 330, t, true);
  drawMice(g, 606, 330, t);
  drawGoat(g, 300, 392, t, true);
  drawHedgehog(g, 210, 392, t);
  drawFrog(g, 700, 392, t);
  drawMole(g, 640, 392, t);
  drawPigeon(g, 770, 392, t);
  if (kind === 'golden') {
    // the Golden Croissant on its pedestal
    g.fillStyle = '#4e3319'; rr(g, 540, 306, 10, 26, 3); g.fill();
    g.fillStyle = '#7a3b5e'; rr(g, 522, 296, 46, 12, 6); g.fill();
    g.save(); g.translate(545, 290); g.scale(1.5, 1.5);
    g.fillStyle = '#f2b64e'; ell(g, 0, 0, 13, 8); g.fill();
    g.strokeStyle = '#c97b3d'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(-6, 0, 5, -1.2, 1.2); g.stroke();
    g.beginPath(); g.arc(6, 0, 5, Math.PI - 1.2, Math.PI + 1.2); g.stroke();
    g.restore();
    sparkle(g, 545, 266, t, 1);
  }
  g.fillStyle = 'rgba(18,13,36,0.6)';
  rr(g, 180, 36, 600, 84, 16); g.fill();
  g.fillStyle = PAL.goldSoft; g.font = '900 34px Georgia, serif'; g.textAlign = 'center';
  g.fillText(kind === 'golden' ? 'THE GOLDEN DAWN' : 'A COZY DAWN', 480, 76);
  g.fillStyle = PAL.cream; g.font = 'italic 16px Georgia, serif';
  g.fillText(kind === 'golden'
    ? 'The croissant glowed. The village gasped. Biscuit napped like a legend.'
    : 'The bell rang, the tea was warm, and nobody minded the croissant that wasn\u2019t.', 480, 102);
}

export const PAINTERS = {
  bakery: paintBakery,
  market: paintMarket,
  mill: paintMill,
  pond: paintPond,
  oak: paintOak,
  cave: paintCave,
  tower: paintTower,
  green: paintGreen,
};
