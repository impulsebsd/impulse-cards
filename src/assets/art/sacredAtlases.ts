// ============================================================================
// Impulse Cards — High-resolution sacred-geometry atlases
// Sri Yantra and Flower of Life, drawn with canvas vectors at the largest
// cell size that stays inside a 4096 texture. Indigo, gold leaf, ivory.
// Browser-only: callers must already be in a DOM environment.
// ============================================================================

import { ATLAS_KEYS, ATLAS_SPECS, RANKS, type AtlasKey, type Rank, type Suit } from '../../contracts/index.ts';

/** Desktop stays sharp. Phones and low-memory devices stay inside a 2048 texture. */
function textureBudget(): number {
  if (typeof window === 'undefined') return 2048;
  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  const mem = (navigator as { deviceMemory?: number }).deviceMemory;
  if (shortSide < 900 || (typeof mem === 'number' && mem > 0 && mem <= 4)) return 2048;
  return 4096;
}

const INDIGO = '#140c2e';
const INDIGO_DEEP = '#07040f';
const INDIGO_MID = '#2a1d52';
const GOLD = '#e4c36a';
const GOLD_DEEP = '#a8843a';
const GOLD_BRIGHT = '#f8e7b0';
const IVORY = '#f7f1e4';
const IVORY_SHADE = '#e6d8bf';
const INK = '#1a1030';
const GARNET = '#8c3a3a';

type G = CanvasRenderingContext2D;

function fitCell(cols: number, rows: number, aspect: number): { w: number; h: number } {
  const maxTex = textureBudget();
  let h = Math.floor(maxTex / rows);
  let w = Math.max(8, Math.round(h * aspect));
  if (w * cols > maxTex) {
    w = Math.floor(maxTex / cols);
    h = Math.max(8, Math.round(w / aspect));
  }
  return { w, h };
}

function canvasFor(key: AtlasKey): { canvas: HTMLCanvasElement; ctx: G; cw: number; ch: number } {
  const spec = ATLAS_SPECS[key];
  const { w, h } = fitCell(spec.cols, spec.rows, spec.cellW / spec.cellH);
  const canvas = document.createElement('canvas');
  canvas.width = w * spec.cols;
  canvas.height = h * spec.rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(`Impulse Cards could not create a 2D context for ${key}`);
  ctx.imageSmoothingEnabled = true;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx, cw: w, ch: h };
}

function cell(ctx: G, cw: number, ch: number, col: number, row: number): G {
  ctx.save();
  ctx.translate(col * cw, row * ch);
  ctx.beginPath();
  ctx.rect(0, 0, cw, ch);
  ctx.clip();
  return ctx;
}

function roundRect(ctx: G, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circlePath(ctx: G, x: number, y: number, r: number): void {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function flowerOfLife(ctx: G, cx: number, cy: number, r: number, rings: number): void {
  ctx.beginPath();
  circlePath(ctx, cx, cy, r);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    circlePath(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, r);
  }
  if (rings > 1) {
    const d = r * Math.sqrt(3);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      circlePath(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      circlePath(ctx, cx + Math.cos(a) * r * 2, cy + Math.sin(a) * r * 2, r);
    }
  }
  ctx.stroke();
}

function strokeTri(ctx: G, a: [number, number], b: [number, number], c: [number, number]): void {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.stroke();
}

/** Interlocking triangles, lotus petals, bindu, and a gated square. */
function sriYantra(ctx: G, cx: number, cy: number, s: number, spin = 0): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const lw = Math.max(1, s * 0.018);
  ctx.lineWidth = lw;
  ctx.strokeRect(-s, -s * 0.92, s * 2, s * 1.84);
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.62, s * 0.11, s * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  strokeTri(ctx, [0, -s * 0.58], [-s * 0.5, s * 0.4], [s * 0.5, s * 0.4]);
  strokeTri(ctx, [0, s * 0.58], [-s * 0.5, -s * 0.34], [s * 0.5, -s * 0.34]);
  strokeTri(ctx, [0, -s * 0.36], [-s * 0.3, s * 0.22], [s * 0.3, s * 0.22]);
  strokeTri(ctx, [0, s * 0.32], [-s * 0.26, -s * 0.16], [s * 0.26, -s * 0.16]);
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.5, s * 0.035), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function goldFrame(ctx: G, w: number, h: number, inset = 0): void {
  const m = Math.max(4, Math.round(Math.min(w, h) * 0.045)) + inset;
  const r = Math.min(w, h) * 0.06;
  ctx.lineWidth = Math.max(2, w * 0.012);
  ctx.strokeStyle = GOLD_DEEP;
  roundRect(ctx, m, m, w - m * 2, h - m * 2, r);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, w * 0.006);
  ctx.strokeStyle = GOLD_BRIGHT;
  roundRect(ctx, m + ctx.lineWidth * 2, m + ctx.lineWidth * 2, w - (m + ctx.lineWidth * 2) * 2, h - (m + ctx.lineWidth * 2) * 2, r * 0.8);
  ctx.stroke();
}

function cornerKnots(ctx: G, w: number, h: number): void {
  const s = Math.min(w, h) * 0.07;
  const m = s * 1.15;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = Math.max(1, s * 0.12);
  const spots: Array<[number, number, number]> = [
    [m, m, 0],
    [w - m, m, Math.PI / 2],
    [w - m, h - m, Math.PI],
    [m, h - m, -Math.PI / 2],
  ];
  for (const [x, y, rot] of spots) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }
}

function ivoryFace(ctx: G, w: number, h: number, wash = IVORY): void {
  const g = ctx.createLinearGradient(0, 0, w * 0.2, h);
  g.addColorStop(0, '#fffdf8');
  g.addColorStop(0.55, wash);
  g.addColorStop(1, IVORY_SHADE);
  roundRect(ctx, w * 0.02, h * 0.015, w * 0.96, h * 0.97, Math.min(w, h) * 0.07);
  ctx.fillStyle = g;
  ctx.fill();
  // Soft top light
  const shine = ctx.createRadialGradient(w * 0.35, h * 0.18, 4, w * 0.4, h * 0.3, w * 0.7);
  shine.addColorStop(0, 'rgba(255,255,255,0.55)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = GOLD_DEEP;
  ctx.lineWidth = Math.max(1.25, w * 0.012);
  flowerOfLife(ctx, w / 2, h / 2, w * 0.16, 2);
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  goldFrame(ctx, w, h);
  cornerKnots(ctx, w, h);
}

function indigoBack(ctx: G, w: number, h: number, variant: number): void {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, h * 0.72);
  g.addColorStop(0, '#3a2870');
  g.addColorStop(0.45, INDIGO);
  g.addColorStop(1, INDIGO_DEEP);
  roundRect(ctx, w * 0.02, h * 0.015, w * 0.96, h * 0.97, Math.min(w, h) * 0.07);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.28 + (variant % 3) * 0.04;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = Math.max(1, w * 0.007);
  flowerOfLife(ctx, w / 2, h / 2, w * (0.11 + (variant % 4) * 0.008), variant % 2 === 0 ? 2 : 1);
  ctx.restore();
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.lineWidth = Math.max(1.5, w * 0.016);
  sriYantra(ctx, w / 2, h * 0.5, Math.min(w, h) * 0.4, (variant % 7) * 0.03);
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  goldFrame(ctx, w, h);
  cornerKnots(ctx, w, h);
}

function suitColor(suit: Suit, highContrast: boolean): string {
  if (suit === 'Hearts') return highContrast ? '#ffb4a8' : GARNET;
  if (suit === 'Diamonds') return highContrast ? GOLD_BRIGHT : GOLD_DEEP;
  return highContrast ? '#120a22' : INK;
}

function drawSuit(ctx: G, suit: Suit, x: number, y: number, s: number, fill: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = Math.max(1, s * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1, s * 0.06);
  ctx.beginPath();
  if (suit === 'Hearts') {
    ctx.moveTo(0, s * 0.32);
    ctx.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.42, -s * 0.55, 0, -s * 0.18);
    ctx.bezierCurveTo(s * 0.42, -s * 0.55, s * 0.55, -s * 0.15, 0, s * 0.32);
  } else if (suit === 'Diamonds') {
    ctx.moveTo(0, -s * 0.48);
    ctx.lineTo(s * 0.36, 0);
    ctx.lineTo(0, s * 0.48);
    ctx.lineTo(-s * 0.36, 0);
  } else if (suit === 'Spades') {
    ctx.moveTo(0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.55, -s * 0.05, s * 0.38, s * 0.22, 0, s * 0.08);
    ctx.bezierCurveTo(-s * 0.38, s * 0.22, -s * 0.55, -s * 0.05, 0, -s * 0.5);
    ctx.moveTo(-s * 0.1, s * 0.08);
    ctx.lineTo(0, s * 0.48);
    ctx.lineTo(s * 0.1, s * 0.08);
  } else {
    circlePath(ctx, 0, -s * 0.16, s * 0.2);
    circlePath(ctx, -s * 0.2, s * 0.08, s * 0.2);
    circlePath(ctx, s * 0.2, s * 0.08, s * 0.2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, s * 0.12);
    ctx.lineTo(0, s * 0.48);
    ctx.lineTo(s * 0.08, s * 0.12);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawArcaneFigure(ctx: G, w: number, h: number, rank: Rank, suit: Suit, col: string, label: string): void {
  const cx = w / 2;
  const cy = h * 0.54;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = col;
  ctx.lineWidth = Math.max(1.25, w * 0.014);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.14, w * 0.2, 0, Math.PI * 2);
  ctx.stroke();
  flowerOfLife(ctx, cx, cy - h * 0.14, w * 0.07, 1);
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.05, w * 0.075, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - w * 0.24, cy + h * 0.24);
  ctx.lineTo(cx + w * 0.24, cy + h * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.stroke();
  const points = rank === 'Jack' ? 3 : rank === 'Queen' ? 5 : 7;
  ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const a = -Math.PI / 2 + (i / points) * Math.PI;
    const px = cx + Math.cos(a) * w * 0.16;
    const py = cy - h * 0.16 + Math.sin(a) * w * 0.08;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  drawSuit(ctx, suit, cx, cy + h * 0.08, h * 0.045, GOLD_BRIGHT);
  ctx.fillStyle = INK;
  ctx.font = `700 ${Math.round(h * 0.07)}px Palatino, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + h * 0.2);
  ctx.restore();
}

function rankLabel(rank: Rank): string {
  if (rank === '10') return '10';
  if (rank === 'Jack') return 'J';
  if (rank === 'Queen') return 'Q';
  if (rank === 'King') return 'K';
  if (rank === 'Ace') return 'A';
  return rank;
}

const PIP_LAYOUT: Record<string, Array<[number, number, boolean]>> = {
  '2': [
    [0.5, 0.34, false],
    [0.5, 0.66, true],
  ],
  '3': [
    [0.5, 0.3, false],
    [0.5, 0.5, false],
    [0.5, 0.7, true],
  ],
  '4': [
    [0.34, 0.32, false],
    [0.66, 0.32, false],
    [0.34, 0.68, true],
    [0.66, 0.68, true],
  ],
  '5': [
    [0.34, 0.3, false],
    [0.66, 0.3, false],
    [0.5, 0.5, false],
    [0.34, 0.7, true],
    [0.66, 0.7, true],
  ],
  '6': [
    [0.34, 0.28, false],
    [0.66, 0.28, false],
    [0.34, 0.5, false],
    [0.66, 0.5, false],
    [0.34, 0.72, true],
    [0.66, 0.72, true],
  ],
  '7': [
    [0.34, 0.26, false],
    [0.66, 0.26, false],
    [0.5, 0.38, false],
    [0.34, 0.5, false],
    [0.66, 0.5, false],
    [0.34, 0.74, true],
    [0.66, 0.74, true],
  ],
  '8': [
    [0.34, 0.24, false],
    [0.66, 0.24, false],
    [0.34, 0.4, false],
    [0.66, 0.4, false],
    [0.34, 0.6, true],
    [0.66, 0.6, true],
    [0.34, 0.76, true],
    [0.66, 0.76, true],
  ],
  '9': [
    [0.34, 0.24, false],
    [0.66, 0.24, false],
    [0.34, 0.4, false],
    [0.66, 0.4, false],
    [0.5, 0.5, false],
    [0.34, 0.6, true],
    [0.66, 0.6, true],
    [0.34, 0.76, true],
    [0.66, 0.76, true],
  ],
  '10': [
    [0.34, 0.22, false],
    [0.66, 0.22, false],
    [0.34, 0.38, false],
    [0.66, 0.38, false],
    [0.5, 0.3, false],
    [0.5, 0.7, true],
    [0.34, 0.62, true],
    [0.66, 0.62, true],
    [0.34, 0.78, true],
    [0.66, 0.78, true],
  ],
};

const ROW_SUITS: readonly Suit[] = ['Hearts', 'Clubs', 'Diamonds', 'Spades'];

function drawPlayingCard(ctx: G, w: number, h: number, rank: Rank, suit: Suit, highContrast: boolean): void {
  const col = suitColor(suit, highContrast);
  const fontSize = Math.round(h * 0.13);
  ctx.fillStyle = col;
  ctx.font = `600 ${fontSize}px Palatino, "Palatino Linotype", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = rankLabel(rank);
  ctx.fillText(label, w * 0.16, h * 0.1);
  drawSuit(ctx, suit, w * 0.16, h * 0.2, h * 0.055, col);

  ctx.save();
  ctx.translate(w * 0.84, h * 0.9);
  ctx.rotate(Math.PI);
  ctx.fillStyle = col;
  ctx.fillText(label, 0, 0);
  ctx.restore();
  drawSuit(ctx, suit, w * 0.84, h * 0.78, h * 0.055, col);

  if (rank === 'Ace') {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1, w * 0.008);
    flowerOfLife(ctx, w / 2, h / 2, w * 0.16, 1);
    ctx.restore();
    drawSuit(ctx, suit, w / 2, h / 2, h * 0.22, col);
    return;
  }

  if (rank === 'Jack' || rank === 'Queen' || rank === 'King') {
    drawArcaneFigure(ctx, w, h, rank, suit, col, label);
    return;
  }

  ctx.save();
  ctx.strokeStyle = GOLD_DEEP;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = Math.max(1, w * 0.012);
  flowerOfLife(ctx, w * 0.8, h * 0.22, w * 0.07, 1);
  flowerOfLife(ctx, w * 0.2, h * 0.78, w * 0.07, 1);
  ctx.restore();

  const pips = PIP_LAYOUT[rank] ?? [];
  for (const [px, py, inv] of pips) {
    ctx.save();
    ctx.translate(w * px, h * py);
    if (inv) ctx.rotate(Math.PI);
    drawSuit(ctx, suit, 0, 0, h * 0.075, col);
    ctx.restore();
  }
}

function sealEmblem(ctx: G, w: number, h: number, fill: string, ring: string): void {
  const cx = w * 0.78;
  const cy = h * 0.2;
  const r = Math.min(w, h) * 0.11;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = ring;
  ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = ring === GOLD_BRIGHT ? INDIGO : GOLD_BRIGHT;
  ctx.fillStyle = ring === GOLD_BRIGHT ? INDIGO : GOLD_BRIGHT;
  ctx.lineWidth = Math.max(1, r * 0.08);
  sriYantra(ctx, cx, cy, r * 0.62, 0);
  ctx.restore();
}

const DECK_CELLS = new Set([
  '0,0',
  '0,2',
  '1,2',
  '2,2',
  '3,2',
  '0,3',
  '3,0',
  '6,2',
  '3,3',
  '1,3',
  '3,4',
  '4,3',
  '2,4',
  '4,2',
  '2,3',
]);

function drawCentersCell(ctx: G, w: number, h: number, col: number, row: number): void {
  const key = `${col},${row}`;
  if (key === '2,0') {
    sealEmblem(ctx, w, h, GOLD, INDIGO);
    return;
  }
  if (row === 4 && col >= 4) {
    const fill = col === 4 ? '#6e4d86' : col === 5 ? GARNET : '#3d4f86';
    sealEmblem(ctx, w, h, fill, GOLD_BRIGHT);
    return;
  }
  if (key === '5,0') {
    ivoryFace(ctx, w, h, '#d9d3c8');
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = INDIGO_MID;
    ctx.fillStyle = INDIGO_MID;
    ctx.lineWidth = Math.max(1, w * 0.01);
    sriYantra(ctx, w / 2, h / 2, Math.min(w, h) * 0.22, 0.2);
    ctx.restore();
    return;
  }
  if (key === '6,0') {
    ivoryFace(ctx, w, h, '#f3e2b0');
    ctx.save();
    ctx.strokeStyle = GOLD_DEEP;
    ctx.fillStyle = GOLD_DEEP;
    ctx.lineWidth = Math.max(1, w * 0.012);
    sriYantra(ctx, w / 2, h / 2, Math.min(w, h) * 0.24, 0);
    ctx.restore();
    return;
  }
  if (DECK_CELLS.has(key)) {
    indigoBack(ctx, w, h, col * 5 + row * 3);
    return;
  }
  if (row === 1) {
    const washes = ['#f4efe4', '#f6e4ea', '#efe8ff', '#f7f0d8', '#e7f2f4', '#e4e7ef', '#f3eee6'];
    ivoryFace(ctx, w, h, washes[col] ?? IVORY);
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = GOLD_DEEP;
    ctx.fillStyle = GOLD_DEEP;
    ctx.lineWidth = Math.max(1, w * 0.008);
    if (col % 2 === 0) flowerOfLife(ctx, w / 2, h * 0.55, w * 0.12, 1);
    else sriYantra(ctx, w / 2, h * 0.55, Math.min(w, h) * 0.18, col * 0.1);
    ctx.restore();
    return;
  }
  ivoryFace(ctx, w, h);
}

function arcaneCard(ctx: G, w: number, h: number, seed: number, kind: 'joker' | 'tarot' | 'voucher' | 'booster'): void {
  const indigoField = kind === 'booster' || seed % 5 === 0;
  if (indigoField) indigoBack(ctx, w, h, seed);
  else ivoryFace(ctx, w, h, kind === 'voucher' ? '#f3ead4' : kind === 'tarot' ? '#f8f1e6' : IVORY);
  ctx.save();
  ctx.strokeStyle = indigoField ? GOLD_BRIGHT : GOLD_DEEP;
  ctx.fillStyle = indigoField ? GOLD_BRIGHT : GOLD_DEEP;
  ctx.lineWidth = Math.max(1, w * 0.012);
  const spin = ((seed % 12) / 12) * 0.4;
  const scale = 0.22 + (seed % 5) * 0.012;
  sriYantra(ctx, w / 2, h * 0.48, Math.min(w, h) * scale, spin);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = Math.max(1, w * 0.006);
  flowerOfLife(ctx, w / 2, h * 0.48, w * (0.1 + (seed % 3) * 0.015), seed % 2);
  ctx.restore();
  if (kind !== 'joker') {
    ctx.fillStyle = indigoField ? GOLD_BRIGHT : INK;
    ctx.font = `600 ${Math.round(h * 0.07)}px Palatino, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const word = kind === 'tarot' ? 'ARCANA' : kind === 'voucher' ? 'SEAL' : 'PACK';
    ctx.fillText(word, w / 2, h * 0.84);
  }
}

function coin(ctx: G, w: number, h: number, seed: number, label?: string): void {
  const r = Math.min(w, h) * 0.42;
  const cx = w / 2;
  const cy = h / 2;
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, GOLD_BRIGHT);
  g.addColorStop(0.55, GOLD);
  g.addColorStop(1, GOLD_DEEP);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.08);
  ctx.strokeStyle = INDIGO;
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = INDIGO;
  ctx.fillStyle = INDIGO;
  ctx.lineWidth = Math.max(1, r * 0.06);
  if (seed % 2 === 0) sriYantra(ctx, cx, cy, r * 0.62, seed * 0.02);
  else flowerOfLife(ctx, cx, cy, r * 0.22, 1);
  ctx.restore();
  if (label) {
    ctx.fillStyle = INDIGO_DEEP;
    ctx.font = `700 ${Math.round(r * 0.45)}px Palatino, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy);
  }
}

function forEachCell(key: AtlasKey, draw: (ctx: G, w: number, h: number, col: number, row: number) => void): HTMLCanvasElement {
  const spec = ATLAS_SPECS[key];
  const { canvas, ctx, cw, ch } = canvasFor(key);
  for (let row = 0; row < spec.rows; row++) {
    for (let col = 0; col < spec.cols; col++) {
      cell(ctx, cw, ch, col, row);
      draw(ctx, cw, ch, col, row);
      ctx.restore();
    }
  }
  return canvas;
}

function buildOne(key: AtlasKey): HTMLCanvasElement {
  if (key === 'cards_1' || key === 'cards_2') {
    const high = key === 'cards_2';
    return forEachCell(key, (ctx, w, h, col, row) => {
      const rank = RANKS[col];
      const suit = ROW_SUITS[row];
      if (!rank || !suit) return;
      drawPlayingCard(ctx, w, h, rank, suit, high);
    });
  }
  if (key === 'centers') {
    return forEachCell(key, (ctx, w, h, col, row) => drawCentersCell(ctx, w, h, col, row));
  }
  if (key === 'Joker') {
    return forEachCell(key, (ctx, w, h, col, row) => {
      const soul = row === 9 && col >= 2 && col <= 7;
      if (soul) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = GOLD_BRIGHT;
        ctx.fillStyle = GOLD_BRIGHT;
        ctx.shadowColor = 'rgba(248, 231, 176, 0.85)';
        ctx.shadowBlur = Math.min(w, h) * 0.08;
        ctx.lineWidth = Math.max(1, w * 0.012);
        sriYantra(ctx, w / 2, h * 0.48, Math.min(w, h) * 0.28, col * 0.15);
        ctx.restore();
        return;
      }
      arcaneCard(ctx, w, h, col * 17 + row * 13 + 3, 'joker');
    });
  }
  if (key === 'Tarot') {
    return forEachCell(key, (ctx, w, h, col, row) => arcaneCard(ctx, w, h, col * 9 + row * 5, 'tarot'));
  }
  if (key === 'Voucher') {
    return forEachCell(key, (ctx, w, h, col, row) => arcaneCard(ctx, w, h, col * 11 + row * 7, 'voucher'));
  }
  if (key === 'Booster') {
    return forEachCell(key, (ctx, w, h, col, row) => arcaneCard(ctx, w, h, col * 13 + row * 4, 'booster'));
  }
  if (key === 'BlindChips') {
    return forEachCell(key, (ctx, w, h, col, row) => {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((col / 21) * Math.PI * 2);
      ctx.translate(-w / 2, -h / 2);
      coin(ctx, w, h, row);
      ctx.restore();
    });
  }
  if (key === 'tags') {
    return forEachCell(key, (ctx, w, h, col, row) => {
      coin(ctx, w, h, col + row * 3);
    });
  }
  if (key === 'chips') {
    return forEachCell(key, (ctx, w, h, col, row) => coin(ctx, w, h, col + row * 5));
  }
  if (key === 'stickers') {
    return forEachCell(key, (ctx, w, h, col, row) => {
      const eternal = col === 0 && row === 0;
      const perish = col === 0 && row === 2;
      const rental = col === 1 && row === 2;
      if (!eternal && !perish && !rental) return;
      const word = eternal ? 'AEON' : perish ? 'WANE' : 'LENT';
      ctx.save();
      ctx.translate(w * 0.5, h * 0.16);
      roundRect(ctx, -w * 0.28, -h * 0.045, w * 0.56, h * 0.09, h * 0.03);
      ctx.fillStyle = eternal ? GOLD : perish ? '#6e4d86' : INDIGO_MID;
      ctx.fill();
      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.lineWidth = Math.max(1, w * 0.008);
      ctx.stroke();
      ctx.fillStyle = eternal ? INDIGO_DEEP : IVORY;
      ctx.font = `700 ${Math.round(h * 0.045)}px Palatino, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(word, 0, 0);
      ctx.restore();
    });
  }
  if (key === 'shop_sign') {
    return forEachCell(key, (ctx, w, h, col) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3a2870');
      g.addColorStop(1, INDIGO_DEEP);
      roundRect(ctx, 4, 4, w - 8, h - 8, 12);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3 + col;
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = 0.35 + col * 0.12;
      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.lineWidth = 1.5;
      flowerOfLife(ctx, w * 0.18, h / 2, h * 0.18, 1);
      ctx.restore();
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.font = `700 ${Math.round(h * 0.42)}px Palatino, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SANCTUM', w * 0.56, h * 0.5);
    });
  }
  if (key === 'ui_1' || key === 'ui_2') {
    const suits: Suit[] = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
    return forEachCell(key, (ctx, w, h, col, row) => {
      if (row === 1 && col < 4) {
        drawSuit(ctx, suits[col]!, w / 2, h / 2, h * 0.34, suitColor(suits[col]!, key === 'ui_2'));
        return;
      }
      ctx.strokeStyle = GOLD;
      ctx.fillStyle = GOLD;
      ctx.lineWidth = Math.max(1, w * 0.06);
      sriYantra(ctx, w / 2, h / 2, Math.min(w, h) * 0.36, col);
    });
  }
  return forEachCell(key, (ctx, w, h, col, row) => {
    ctx.strokeStyle = GOLD;
    ctx.fillStyle = GOLD;
    ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.04);
    sriYantra(ctx, w / 2, h / 2, Math.min(w, h) * 0.34, col + row);
  });
}

export function buildSacredAtlases(): Record<AtlasKey, HTMLCanvasElement> {
  const out = {} as Record<AtlasKey, HTMLCanvasElement>;
  for (const key of ATLAS_KEYS) {
    out[key] = buildOne(key);
  }
  return out;
}
