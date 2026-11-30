// The four hand-in scenes. Each one mutates the real world and player to a state the game can
// reach, then returns the HUD lines that frame it. ?shot=<name>&seed=1 selects one.

import { tick } from './world.js';

function setClock(world, value) {
  world.tick = value - 1;
  tick(world);
}

function clearScene(world) {
  world.nodes = [];
  world.fires = [];
  world.walls = [];
}

function node(kind, x, y) {
  return { kind, x, y, r: kind === 'wood' ? 16 : kind === 'stone' ? 13 : 11, sway: (x + y) % 7 };
}

export function stageShot(world, player, shades, ui, name) {
  clearScene(world);
  for (const shade of shades.list) shade.alpha = 0;
  player.x = 640;
  player.y = 430;
  player.facing = 'right';
  player.alive = true;
  ui.message = '';
  ui.msgTicks = 0;

  if (name === 'cover') {
    setClock(world, 620);
    player.wood = 7;
    player.stone = 4;
    player.berries = 5;
    player.hunger = 78;
    player.health = 100;
    world.fires.push({ x: 690, y: 470, age: 12 });
    world.walls.push({ x: 600, y: 470, vertical: false });
    world.walls.push({ x: 600, y: 540, vertical: false });
    world.nodes.push(node('wood', 470, 300));
    world.nodes.push(node('wood', 980, 300));
    world.nodes.push(node('stone', 810, 350));
    world.nodes.push(node('berries', 470, 560));
    world.nodes.push(node('berries', 900, 590));
    const threat = shades.list[0];
    if (threat) {
      threat.x = 790;
      threat.y = 520;
      threat.alpha = 0.9;
      threat.turned = 0;
    }
    ui.prompt = 'B raise campfire (3 wood 2 stone)';
    return ui;
  }

  if (name === 'gather') {
    setClock(world, 700);
    player.x = 540;
    player.y = 420;
    player.wood = 2;
    player.stone = 1;
    player.berries = 9;
    player.hunger = 83;
    player.health = 100;
    world.nodes.push(node('berries', 574, 432));
    world.nodes.push(node('wood', 622, 372));
    world.nodes.push(node('stone', 470, 500));
    world.nodes.push(node('wood', 330, 260));
    world.nodes.push(node('berries', 300, 520));
    ui.prompt = 'E gather berries';
    return ui;
  }

  if (name === 'build') {
    setClock(world, 1520);
    player.x = 620;
    player.y = 470;
    player.wood = 1;
    player.stone = 0;
    player.berries = 3;
    player.hunger = 66;
    player.health = 92;
    world.fires.push({ x: 700, y: 470, age: 40 });
    world.walls.push({ x: 610, y: 470, vertical: false });
    world.walls.push({ x: 610, y: 530, vertical: false });
    world.walls.push({ x: 780, y: 530, vertical: false });
    world.nodes.push(node('wood', 400, 320));
    world.nodes.push(node('stone', 900, 330));
    world.nodes.push(node('berries', 380, 580));
    for (let i = 0; i < 3; i++) {
      const shade = shades.list[i];
      if (!shade) continue;
      shade.x = 900 + i * 60;
      shade.y = 300 + i * 50;
      shade.alpha = 0.55;
      shade.turned = 20;
    }
    ui.message = 'campfire lit — the shade keeps its distance';
    ui.msgTicks = 90;
    ui.prompt = 'V raise palisade (2 wood)';
    return ui;
  }

  setClock(world, 1900);
  player.wood = 1;
  player.stone = 0;
  player.berries = 2;
  player.hunger = 41;
  player.health = 64;
  world.fires.push({ x: 690, y: 470, age: 70 });
  world.walls.push({ x: 600, y: 500, vertical: false });
  world.nodes.push(node('wood', 420, 300));
  world.nodes.push(node('stone', 980, 360));
  const wisps = [[810, 520], [560, 560], [690, 330]];
  for (let i = 0; i < wisps.length; i++) {
    const shade = shades.list[i];
    if (!shade) continue;
    shade.x = wisps[i][0];
    shade.y = wisps[i][1];
    shade.alpha = 0.9;
    shade.turned = 30;
  }
  ui.prompt = 'the shade turns back at the firelight';
  return ui;
}
