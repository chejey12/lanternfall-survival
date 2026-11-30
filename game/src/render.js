// One frame of the Hollow Vale: ground, stream, ruin, resources, walls and fire, the survivor,
// the night veil cut open around each fire, then the brass HUD, the day dial and the prompt.
// Flat fills only; the one gradient in the game is the light pool the veil leaves.

import {
  PALETTE, WORLD_W, WORLD_H, FIRE_R, TICKS_DAWN,
} from './config.js';

const FONT = '15px ui-monospace, Menlo, Consolas, monospace';
const SMALL = '12px ui-monospace, Menlo, Consolas, monospace';

let veil = null;

function veilCanvas() {
  if (veil === null && typeof document !== 'undefined') {
    veil = document.createElement('canvas');
    veil.width = WORLD_W;
    veil.height = WORLD_H;
  }
  return veil;
}

function text(ctx, body, x, y, colour, size = FONT, align = 'left') {
  ctx.font = size;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  ctx.fillText(body, x, y);
}

function drawGround(ctx, world) {
  ctx.fillStyle = PALETTE.skyDay;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  if (world.phase >= 1380 && world.phase < 1750) {
    const t = Math.min(1, (world.phase - 1380) / 370);
    ctx.globalAlpha = t * 0.5;
    ctx.fillStyle = PALETTE.skyDusk;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.globalAlpha = 1;
  }
  // Meadow patches: small and low, so the field reads as ground rather than plates.
  for (let i = 0; i < 7; i++) {
    const x = (i * 233 + 140) % WORLD_W;
    const y = (i * 191 + 180) % WORLD_H;
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = PALETTE.leaf;
    ctx.beginPath();
    ctx.ellipse(x, y, 58, 34, i * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const tuft of world.grass) {
    ctx.strokeStyle = PALETTE.leaf;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x + tuft.lean, tuft.y - tuft.h);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = PALETTE.stone;
  for (const speck of world.speckles) {
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const mushroom of world.mushrooms) {
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(mushroom.x - 1, mushroom.y, 2, 4);
    ctx.fillStyle = PALETTE.berry;
    ctx.beginPath();
    ctx.arc(mushroom.x, mushroom.y - 1, mushroom.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The stream: a bank, the water, and a pale centre line so it reads as a direction.
  const pts = world.stream;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.stone;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.water;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.strokeStyle = '#9dc0cf';
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // The ruined watch: three walls and a gap.
  const ruin = world.ruin;
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(ruin.x, ruin.y, ruin.w, 12);
  ctx.fillRect(ruin.x, ruin.y, 12, ruin.h);
  ctx.fillRect(ruin.x + ruin.w - 12, ruin.y + 18, 12, ruin.h - 18);
  ctx.fillRect(ruin.x + 34, ruin.y + ruin.h - 12, ruin.w - 34, 12);
  ctx.fillStyle = PALETTE.ink;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(ruin.x + 14, ruin.y + 14, ruin.w - 40, ruin.h - 30);
  ctx.globalAlpha = 1;
}

function drawNode(ctx, node, world) {
  const sway = Math.sin((world.tick + node.sway * 40) / 90) * 1.2;
  if (node.kind === 'wood') {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(node.x - 3, node.y - 4, 6, 16);
    ctx.fillStyle = PALETTE.leaf;
    ctx.beginPath();
    ctx.arc(node.x + sway, node.y - 16, 15, 0, Math.PI * 2);
    ctx.arc(node.x - 11 + sway, node.y - 6, 10, 0, Math.PI * 2);
    ctx.arc(node.x + 11 + sway, node.y - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.ellipse(node.x, node.y + 14, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  if (node.kind === 'stone') {
    ctx.fillStyle = PALETTE.stone;
    ctx.beginPath();
    ctx.moveTo(node.x - 14, node.y + 8);
    ctx.lineTo(node.x - 7, node.y - 9);
    ctx.lineTo(node.x + 6, node.y - 5);
    ctx.lineTo(node.x + 14, node.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#a9a69f';
    ctx.beginPath();
    ctx.moveTo(node.x - 3, node.y + 5);
    ctx.lineTo(node.x, node.y - 6);
    ctx.lineTo(node.x + 5, node.y + 4);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.arc(node.x, node.y - 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.berry;
  const dots = [[-6, -5], [4, -7], [-1, 3], [7, 2], [-8, 3]];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(node.x + dx, node.y + dy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWall(ctx, wall) {
  const posts = 5;
  const step = 13;
  for (let i = 0; i < posts; i++) {
    const off = (i - (posts - 1) / 2) * step;
    const x = wall.vertical ? wall.x : wall.x + off;
    const y = wall.vertical ? wall.y + off : wall.y;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x - 2, y - 13, 4, 26);
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 13);
    ctx.lineTo(x, y - 18);
    ctx.lineTo(x + 2, y - 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (wall.vertical) {
    ctx.moveTo(wall.x - 2, wall.y - 22);
    ctx.lineTo(wall.x + 2, wall.y + 22);
  } else {
    ctx.moveTo(wall.x - 22, wall.y - 2);
    ctx.lineTo(wall.x + 22, wall.y - 2);
  }
  ctx.stroke();
}

function drawFire(ctx, fire) {
  const flicker = Math.sin(fire.age / 7) * 1.8;
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = PALETTE.fire;
  ctx.beginPath();
  ctx.arc(fire.x, fire.y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fire.x - 9, fire.y + 6);
  ctx.lineTo(fire.x + 9, fire.y - 2);
  ctx.moveTo(fire.x - 9, fire.y - 2);
  ctx.lineTo(fire.x + 9, fire.y + 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.arc(fire.x, fire.y - 4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fire;
  ctx.beginPath();
  ctx.ellipse(fire.x, fire.y - 8 + flicker * 0.4, 5, 9 + flicker, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawShade(ctx, shade) {
  if (shade.alpha <= 0.01) return;
  ctx.globalAlpha = shade.alpha;
  ctx.fillStyle = PALETTE.shade;
  ctx.beginPath();
  ctx.arc(shade.x, shade.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.shade;
  ctx.beginPath();
  ctx.moveTo(shade.x - 9, shade.y + 6);
  ctx.lineTo(shade.x - 4, shade.y + 18);
  ctx.lineTo(shade.x + 1, shade.y + 8);
  ctx.lineTo(shade.x + 6, shade.y + 18);
  ctx.lineTo(shade.x + 9, shade.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(shade.x - 5, shade.y - 3, 3, 4);
  ctx.fillRect(shade.x + 2, shade.y - 3, 3, 4);
  ctx.globalAlpha = 1;
}

function drawPlayer(ctx, player, world) {
  ctx.fillStyle = PALETTE.ink;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 13, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(player.x - 7, player.y - 3, 14, 16);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(player.x - 7, player.y - 3, 14, 16);
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(player.x, player.y - 9, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  const tickY = player.facing === 'up' ? -16 : player.facing === 'down' ? 14 : 4;
  const tickX = player.facing === 'left' ? -10 : player.facing === 'right' ? 10 : 0;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(player.x + tickX * 0.6, player.y + tickY * 0.4);
  ctx.lineTo(player.x + tickX, player.y + tickY);
  ctx.stroke();
  if (world.nightness > 0.15) {
    ctx.fillStyle = PALETTE.fire;
    ctx.fillRect(player.x + (player.facing === 'left' ? -12 : 8), player.y - 2, 3, 5);
  }
}

function drawVeil(ctx, world) {
  if (world.nightness <= 0.01) return;
  const canvas = veilCanvas();
  if (canvas === null) return;
  const v = canvas.getContext('2d');
  v.globalCompositeOperation = 'source-over';
  v.clearRect(0, 0, WORLD_W, WORLD_H);
  v.fillStyle = PALETTE.skyNight;
  v.fillRect(0, 0, WORLD_W, WORLD_H);
  v.globalCompositeOperation = 'destination-out';
  for (const fire of world.fires) {
    const gradient = v.createRadialGradient(fire.x, fire.y, 0, fire.x, fire.y, FIRE_R);
    gradient.addColorStop(0, 'rgba(0,0,0,1)');
    gradient.addColorStop(0.72, 'rgba(0,0,0,1)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    v.fillStyle = gradient;
    v.beginPath();
    v.arc(fire.x, fire.y, FIRE_R, 0, Math.PI * 2);
    v.fill();
  }
  ctx.globalAlpha = world.nightness;
  ctx.drawImage(canvas, 0, 0);
  ctx.globalAlpha = 1;
}

function drawBar(ctx, x, y, w, value, colour) {
  ctx.fillStyle = PALETTE.ink;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(x, y, w, 10);
  ctx.globalAlpha = 1;
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, (w * Math.max(0, Math.min(100, value))) / 100, 10);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 9);
}

function packIcon(ctx, kind, x, y) {
  if (kind === 'wood') {
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 4);
    ctx.lineTo(x + 5, y - 4);
    ctx.stroke();
    return;
  }
  if (kind === 'stone') {
    ctx.fillStyle = PALETTE.stone;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 4);
    ctx.lineTo(x, y - 5);
    ctx.lineTo(x + 6, y + 4);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.fillStyle = PALETTE.berry;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHud(ctx, world, player, ui) {
  const px = 24;
  const py = 604;
  const pw = 300;
  const ph = 82;
  ctx.fillStyle = PALETTE.paper;
  ctx.globalAlpha = 0.92;
  ctx.fillRect(px, py, pw, ph);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);
  const slots = [
    ['wood', player.wood, 44],
    ['stone', player.stone, 138],
    ['berries', player.berries, 232],
  ];
  for (const [kind, count, x] of slots) {
    packIcon(ctx, kind, x, py + 20);
    text(ctx, String(count), x + 14, py + 25, PALETTE.ink, FONT);
  }
  text(ctx, 'HP', px + 12, py + 44, PALETTE.ink, SMALL);
  drawBar(ctx, px + 40, py + 36, pw - 58, player.health, PALETTE.blood);
  text(ctx, 'FOOD', px + 12, py + 64, PALETTE.ink, SMALL);
  drawBar(ctx, px + 52, py + 56, pw - 70, player.hunger, PALETTE.amber);
  // The prompt line: cream over a dark strip so it reads by day and by night.
  ctx.fillStyle = PALETTE.ink;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(392, 688, 496, 24);
  ctx.globalAlpha = 1;
  text(ctx, ui.prompt, 640, 705, PALETTE.cream, FONT, 'center');
  if (ui.msgTicks > 0 && ui.message !== '') {
    ctx.fillStyle = PALETTE.ink;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(392, 660, 496, 20);
    ctx.globalAlpha = 1;
    text(ctx, ui.message, 640, 675, PALETTE.cream, SMALL, 'center');
  }
}

function drawDial(ctx, world) {
  const cx = 1206;
  const cy = 88;
  const r = 64;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (r - 12), cy + Math.sin(angle) * (r - 12));
    ctx.lineTo(cx + Math.cos(angle) * (r - 5), cy + Math.sin(angle) * (r - 5));
    ctx.stroke();
  }
  const needle = (world.phase / TICKS_DAWN) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needle) * (r - 16), cy + Math.sin(needle) * (r - 16));
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 48, cy + 70, 96, 22);
  text(ctx, world.watch, cx, cy + 86, PALETTE.ink, SMALL, 'center');
}

export function drawFrame(ctx, world, player, shades, ui) {
  drawGround(ctx, world);
  for (const node of world.nodes) drawNode(ctx, node, world);
  for (const wall of world.walls) drawWall(ctx, wall);
  for (const fire of world.fires) {
    fire.age += 1;
    drawFire(ctx, fire);
  }
  for (const shade of shades.list) drawShade(ctx, shade);
  if (player.alive) drawPlayer(ctx, player, world);
  drawVeil(ctx, world);
  drawHud(ctx, world, player, ui);
  drawDial(ctx, world);
  if (!player.alive) {
    ctx.fillStyle = PALETTE.ink;
    ctx.globalAlpha = 0.62;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.globalAlpha = 1;
    text(ctx, 'The vale went dark.', 640, 330, PALETTE.cream, '34px ui-monospace, Menlo, Consolas, monospace', 'center');
    text(ctx, 'press R to take up the lantern again', 640, 372, PALETTE.brass, FONT, 'center');
  }
}
