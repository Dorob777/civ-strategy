import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { average, measure, relative } from '../tools/balance.ts';
import { CONTENT } from '../src/content/index.ts';
import { armyPower } from '../src/core/battle.ts';
import { LAYOUTS } from '../src/content/layouts.ts';
import { layout, VILLAGE } from '../src/content/village.ts';
import { stroll, strolls } from '../src/ui/folk.ts';
import { groves, riverLine, WILDS } from '../src/ui/ground.ts';
import { FLORA, grow, plant, rampart, STYLES } from '../src/ui/model.ts';
import { distance, flowMap, palette, pour, ripple, RIVER } from '../src/ui/flow.ts';
import { emissive, lit, mist, PIECES, relief, scatter, sow, terrain } from '../src/ui/scatter.ts';

const W = 96, H = 48, size = (id: string) => CONTENT.buildings.find(b => b.id === id)!.size;

test('종족마다 배치가 다르고, 자리의 수는 같으며, 건물끼리 겹치지 않고 같은 건물은 모여 있다', () => {
  assert.deepEqual(Object.keys(LAYOUTS).sort(), CONTENT.races.map(r => r.id).sort());
  assert.equal(new Set(Object.values(LAYOUTS).map(l => JSON.stringify(l))).size, CONTENT.races.length);
  for (const r of CONTENT.races) {
    const { spots } = layout(r.id, false, size), all = CONTENT.buildings.flatMap(b => { assert.equal(spots[b.id]?.length, b.plots.length, `${r.id} ${b.id}`); return spots[b.id]!.map(p => ({ ...p, s: b.size, id: b.id })); });
    all.forEach((a, i) => {
      assert(Number.isInteger(a.x) && Number.isInteger(a.y) && a.x >= 0 && a.y >= 0 && Math.max(a.x, a.y) + a.s <= VILLAGE, `${r.id} ${a.id}`);
      for (const b of all.slice(i + 1)) assert(a.x >= b.x + b.s || b.x >= a.x + a.s || a.y >= b.y + b.s || b.y >= a.y + a.s, `${r.id}: ${a.id}, ${b.id}`);
    });
    // 여러 채를 짓는 건물은 저마다 가장 가까운 같은 건물이 바로 옆에 있다
    for (const id of ['house', 'farm', 'lumber']) for (const p of spots[id]!) assert(Math.min(...spots[id]!.filter(q => q !== p).map(q => Math.hypot((p.x - q.x - p.y + q.y) * 24, (p.x + p.y - q.x - q.y) * 12))) < 200, `${r.id} ${id} ${p.x},${p.y}`);
  }
});

test('모든 종족과 시대에 성과 건물의 그림이 있다', () => {
  for (const r of CONTENT.races) for (const age of ['-primitive', '-bronze', '']) {
    assert(existsSync(new URL(`../public/c-${r.id}${age}.webp`, import.meta.url)));
    for (const id of [...CONTENT.buildings.filter(b => b.id !== 'town' && !(age === '-primitive' && b.levels[0]!.requires.some(q => q.type === 'age'))).map(b => b.id), 'build']) assert(existsSync(new URL(`../public/b-${r.id}-${id}${age}.webp`, import.meta.url)), `${r.id} ${id}${age}`);
  }
});

test('풍경 조각은 마을을 덮지 않고 도시마다 늘 같은 자리에 선다', () => {
  const side = VILLAGE / 2, plan = layout('elf', false, size), spots = CONTENT.buildings.flatMap(b => plan.spots[b.id]!.map(p => ({ x: p.x / 2, y: p.y / 2, s: b.size / 2 })));
  const boxes = spots.map(p => [(p.x - p.y) * W / 2, (p.x + p.y + 2 * p.s - side) * H / 2, p.s * W, p.s * W] as const);
  for (const seed of ['home', 'l1-r4', 'far']) {
    const go = () => scatter(seed, side, side * W / 2 + 180, side * H / 2 + 310, W, H, () => 1, { boxes, roads: plan.roads.map(r => r.map(n => n / 2)), walls: [], river: plan.river });
    const all = go();
    assert.deepEqual(all, go());
    assert(all.length >= 12, `마을 둘레가 비어 보인다: ${all.length}`);
    for (const o of all) {
      assert(!spots.some(p => o.x > p.x && o.x < p.x + p.s && o.y > p.y && o.y < p.y + p.s), '건물 자리에 서 있다');
      const px = Math.max(0, Math.abs(o.x - o.y) * W / 2 - o.w / 2), py = (o.x + o.y - side) * H / 2, edge = Math.min((side * W / 2 - px) / 2, (side - 2.3) * H / 2); // 네 모서리는 비어 있다
      const r = o.w / W * 0.42, mid = (o.x - o.y) * W / 2, inside = Math.min(o.x, o.y, side - o.x, side - o.y) > -r && Math.min(o.x, side - o.x) + Math.min(o.y, side - o.y) > 2.3 - r;
      if (inside) assert(!boxes.some(([bx, by, bw, bh]) => Math.abs(mid - bx) < (o.w + bw) / 2 && py + o.w * 0.17 > by - bh && py - o.w * 0.83 < by), '건물을 가린다');
      else if (py > 0 && edge > 0) assert(py + o.w * 0.17 - o.w >= edge - 20, '앞에 선 조각이 마을을 가린다');
    }
  }
});

test('노멀 맵 조명은 평평한 땅을 그대로 두고, 빛 쪽 비탈을 밝게 반대쪽을 어둡게 한다', () => {
  const flat = lit(new Float32Array(25), 5, 5, -0.55, -0.55, 9);
  assert(flat.every(n => Math.abs(n) < 1e-6));
  const hill = new Float32Array(25); hill[12] = 0.2; // 한가운데가 솟았다
  const s = lit(hill, 5, 5, -0.7, 0, 5);
  assert(s[11]! > 0 && s[13]! < 0);
  hill[12] = 0.05;
  const by = (r: number) => lit(hill, 5, 5, -0.7, 0, 5, new Float32Array(25).fill(r));
  assert(by(0.3)[11]! > by(1)[11]!, '매끈한 땅이 더 반짝인다');
  assert(Math.abs(by(0.3)[0]!) < 1e-6);
});

test('땅의 굴곡은 도시마다 다르고 늘 같으며, 볕과 그늘이 고르게 있다', () => {
  const a = relief('home', 240, 160), sunny = a.filter(n => n > 0).length / a.length;
  assert.deepEqual(a, relief('home', 240, 160));
  assert.notDeepEqual(a, relief('far', 240, 160));
  assert(a.every(n => n >= -1 && n <= 1) && sunny > 0.3 && sunny < 0.7, String(sunny));
});

test('모든 종족에 땅 그림과 풍경 조각이 있다', () => {
  for (const r of CONTENT.races) for (const f of [`vg-${r.id}.jpg`, ...PIECES.map(p => `v-${r.id}-${p.n}.webp`)]) assert(existsSync(new URL(`../public/${f}`, import.meta.url)), f);
});

test('모든 종족의 병종에 저마다의 이름과 그림이 있고, 대표 병종은 시대마다 하나씩이며 크기가 같다', () => {
  const names = new Set<string>();
  for (const r of CONTENT.races) {
    for (const u of CONTENT.units) { assert(r.troops[u.id], `${r.id} ${u.id}`); assert(existsSync(`public/u-${r.id}-${u.id}.webp`), `${r.id} ${u.id}`); names.add(r.troops[u.id]!); }
    const best = r.effects.filter(e => e.stat.startsWith('unit:'));
    assert.deepEqual(best.map(e => CONTENT.units.find(u => `unit:${u.id}` === e.stat)!.ageId), CONTENT.ages.map(a => a.id), r.id);
    assert(best.every(e => e.value === 10));
  }
  assert.equal(names.size, CONTENT.races.length * CONTENT.units.length);
});

test('대표 병종만 공격과 체력이 함께 세진다', () => {
  const side = (troops: Record<string, number>, units?: Record<string, number>) => armyPower(CONTENT.units, { troops, attack: 0, defense: 0, units });
  const plain = side({ clubman: 100 }), best = side({ clubman: 100 }, { clubman: 10 });
  assert.deepEqual([best.attack, best.defense], [Math.round(plain.attack * 1.1), Math.round(plain.defense * 1.1)]);
  assert.deepEqual(side({ slinger: 100 }, { clubman: 10 }), side({ slinger: 100 }));
});

test('자기 종족의 병종과 영웅을 함께 쓰면 어느 종족이든 전투력이 비슷하다', () => {
  const all = relative(measure(CONTENT));
  for (const r of CONTENT.races) {
    const mine = all.filter(f => f.race === r.id), attack = average(mine, 'attack'), castle = average(mine, 'castle');
    assert(Math.abs(attack - 100) < 3 && Math.abs(castle - 100) < 7 && Math.abs((attack + castle) / 2 - 100) < 4, `${r.id} ${attack} ${castle}`);
    for (const id of r.classes) assert(Math.abs(average(mine.filter(f => f.classId === id), 'attack') - 100) < 7, `${r.id} ${id}`);
  }
});

test('노이즈 지형은 마을 안이 평평하고 둘레에만 언덕이 있으며, 같은 도시는 늘 같다', () => {
  const side = 20, W = 96, H = 48, cell = 8, w = 290, h = 200, a = terrain('home', w, h, cell, side, W, H);
  assert.deepEqual(a, terrain('home', w, h, cell, side, W, H));
  assert.notDeepEqual(a, terrain('far', w, h, cell, side, W, H));
  assert(a.every(n => n >= 0 && n <= 1) && Math.max(...a) > 0.5);
  assert(a.slice(-w).every(n => n === 0));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (x - w / 2) * cell * 2 / W, q = (y - h / 2) * cell * 2 / H + side, u = (p + q) / 2, v = (q - p) / 2;
    if (u >= 0 && v >= 0 && u <= side && v <= side) assert.equal(a[y * w + x], 0);
  }
});

test('성벽은 모든 건물 자리를 두르고, 시대와 레벨이 오르면 달라지며, 같은 모양은 한 번만 만든다', () => {
  for (const r of CONTENT.races) for (const turn of [false, true]) {
    const { walls, gate, bridge, river, spots } = layout(r.id, turn, size);
    for (const b of CONTENT.buildings) for (const p of spots[b.id]!) for (const [x, y] of [[p.x, p.y], [p.x + b.size, p.y], [p.x, p.y + b.size], [p.x + b.size, p.y + b.size]] as const)
      assert(walls.every((a, i) => { const c = walls[(i + 1) % walls.length]!; return (c.x - a.x) * (y - a.y) - (c.y - a.y) * (x - a.x) > 0; }), `${r.id} ${b.id}`);
    assert(walls.every(p => distance((p.x - p.y) * 24, (p.x + p.y - VILLAGE) * 12, river)[0] > 40), `${r.id}: 성벽이 강에 잠긴다`);
    const made = rampart(walls, gate, bridge, r.id, 'iron', 5);
    assert.deepEqual(made, rampart(walls, gate, bridge, r.id, 'iron', 5));
    assert(STYLES[r.id] && FLORA[r.id] && made.models.length < 30 && made.parts.length > made.models.length * 4, `${r.id}: ${made.models.length}/${made.parts.length}`);
    assert(made.models.flat().every(f => f.light >= 0 && f.light <= 1 && f.at.flat().every(Number.isFinite)));
    const top = (age: string, level: number) => { const m = rampart(walls, gate, bridge, r.id, age, level), span = m.parts.find(p => p.x === bridge.x && p.y === bridge.y)!.model; return Math.min(...m.models.filter((_, i) => i !== span).flat().flatMap(f => f.at.map(p => p[1]))); };
    assert(top('iron', 10) < top('iron', 1) && top('iron', 1) < top('bronze', 1) && top('bronze', 1) < top('primitive', 1));
  }
});

test('L-시스템은 규칙대로 가지를 치고, 풀과 덤불은 길과 건물을 비켜 늘 같은 자리에 난다', () => {
  assert.equal(grow('X', { X: 'F[+X]X', F: 'FF' }, 2), 'FF[+F[+X]X]F[+X]X');
  for (const f of Object.values(FLORA)) { const p = plant(grow('X', { X: f.rule }, 4), f.turn, 4, 1); assert(p.lines.length > 20 && p.leaves.length >= 81 && p.tall > 15 && p.tall < 120, String(p.tall)); }
  const go = () => sow('home', 20, 1100, 800, W, H, { boxes: [[0, 50, 100, 100]], roads: [[0, 0, 20, 20]], walls: [], river: [] }, 6), all = go();
  assert.deepEqual(all, go());
  assert(all.length > 800 && all.every(p => Math.abs(p.x - p.y) / Math.SQRT2 >= 0.75 || Math.max(p.x, p.y) > 20 || Math.min(p.x, p.y) < 0));
});

test('플로 맵은 강줄기를 따라 흐르고, 물가로 갈수록 느리며, 시간이 가면 물결이 움직인다', () => {
  const f = flowMap([[0, 30], [300, 30]], 20, 100, 20, 3, 0, 0), middle = [...f.at].findIndex(i => i === 10 * 100 + 50), bank = [...f.at].findIndex(i => i === 4 * 100 + 50);
  assert(f.at.length > 1000 && f.vx.every(v => v > 0) && f.vx[middle]! > f.vx[bank]! && f.deep[middle]! > f.deep[bank]!);
  const tile = ripple(), draw = (s: number) => { const out = new Uint32Array(2000); pour(f, tile, palette('human'), s, out); return out; };
  assert(tile.every(n => n >= 0 && n <= 1));
  assert.deepEqual(draw(1), draw(1)); assert.notDeepEqual(draw(1), draw(1.2));
  assert.equal(draw(1)[0], 0); // 강 밖은 비어 있다
  assert.deepEqual(Object.keys(RIVER).sort(), CONTENT.races.map(r => r.id).sort());
});

test('높이 안개는 낮은 곳과 강가에 짙고, 언덕 위와 마을 안은 옅다', () => {
  const w = 290, h = 200, low = new Float32Array(w * h), river = [[-2000, 600], [2000, 600]], go = (hills: Float32Array) => mist('home', w, h, 8, 20, W, H, hills, river), a = go(low), b = go(low.map(() => 0.5));
  assert(a.every((n, i) => n >= 0 && n <= 1 && b[i]! <= n));
  const row = (y: number) => a.slice(y * w, y * w + w).reduce((n, v) => n + v, 0) / w;
  assert(row(175) > row(130)); assert(a[100 * w + 145]! < 0.1);
});

test('불과 마법만 스스로 빛나고, 짚과 돌과 그늘은 빛나지 않는다', () => {
  const at = (...c: number[]) => { const d = new Uint8ClampedArray([...c, 255]); emissive(d); return d[3]!; };
  assert(at(255, 170, 60) > 200 && at(190, 90, 255) > 100);
  for (const c of [[214, 176, 96], [200, 196, 180], [255, 255, 255], [90, 40, 20], [60, 90, 160]]) assert.equal(at(...c), 0);
});

test('월드맵의 강은 성을 비켜 세계를 가로지르고, 숲은 어떻게 나눠 그려도 같은 자리에 선다', () => {
  const spots = CONTENT.scenarios.find(s => s.world)!, all = [...spots.cities, ...spots.realms].map((p): [number, number] => [p.x * 18, p.y * 27]), line = riverLine(all, 16200, 18900);
  assert.deepEqual(line, riverLine(all, 16200, 18900));
  assert(line[0]![0] < 0 && line.at(-1)![0] > 16200 && line.every(([x, y], i) => y > 0 && y < 18900 && (!i || x > line[i - 1]![0])));
  const wet = all.filter(([x, y]) => distance(x, y, line)[0] < 30).length;
  assert(wet <= 3, `강에 잠긴 성 ${wet}곳`);
  const go = (x0: number, x1: number) => groves(x0, 1000, x1, 2400, x => x < 3400 ? 'forest' : 'lava', all, line), whole = go(3000, 4000);
  assert.deepEqual(whole, [...go(3000, 3500), ...go(3500, 4000)].sort((a, b) => a.y - b.y));
  assert(whole.filter(o => o.n).length > 20 && whole.every(o => all.every(([x, y]) => Math.abs(x - o.x) >= 74 || o.y - y <= -58 || o.y - y >= 50)));
  for (const [land, w] of Object.entries(WILDS)) for (const f of [`g-${land}.jpg`, `g-${land}-2.jpg`, ...[...w.kinds, ...w.big].map(([n]) => `o-${land}-${n}.webp`)]) assert(existsSync(new URL(`../public/${f}`, import.meta.url)), f);
});

test('주민은 어느 종족의 도시에서도 길 위만 오가고, 갑자기 건너뛰지 않는다', () => {
  for (const r of CONTENT.races) for (const turn of [false, true]) {
    const ways = strolls(layout(r.id, turn, id => CONTENT.buildings.find(b => b.id === id)!.size));
    assert(ways.length > 8, r.id);
    assert(existsSync(new URL(`../public/p-${r.id}.webp`, import.meta.url)), `${r.id}: 주민 그림이 없다`);
    for (const n of ['r', 's']) assert(existsSync(new URL(`../public/${n}-${r.id}.webp`, import.meta.url)), `${n}-${r.id}: 월드맵을 달리는 그림이 없다`);
    for (const way of ways) for (let t = 0; t < 120; t += 0.5) {
      const a = stroll(way, t, 3), b = stroll(way, t + 0.5, 3);
      assert(distance(a.x, a.y, way)[0] < 1 && Math.hypot(a.x - b.x, a.y - b.y) <= 11.01, `${r.id} ${t}`);
    }
  }
});

test('종족과 성별마다 영웅의 얼굴 그림이 정해진 수만큼 있다', () => {
  for (const r of CONTENT.races) for (const sex of ['m', 'f']) for (let i = 0; i < CONTENT.rules.faces; i++) assert(existsSync(`public/h-${r.id}-${sex}${i ? `-${i}` : ''}.webp`), `${r.id} ${sex} ${i}`);
});
