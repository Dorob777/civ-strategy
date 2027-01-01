import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { average, measure, relative } from '../tools/balance.ts';
import { CONTENT } from '../src/content/index.ts';
import { armyPower } from '../src/core/battle.ts';
import { LAYOUTS } from '../src/content/layouts.ts';
import { layout, VILLAGE } from '../src/content/village.ts';
import { PACE, RUN, stroll, strolls } from '../src/ui/folk.ts';
import { groves, riverLine, survey, WILDS } from '../src/ui/ground.ts';
import { art } from '../src/ui/art.ts';
import { rampart, STYLES } from '../src/ui/model.ts';
import { emissive, lit } from '../src/ui/scatter.ts';

/** 꺾은선(line)까지의 거리와 가장 가까운 토막의 번호 */
function distance(x: number, y: number, line: number[][]): [number, number] {
  let best = Infinity, at = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i]!, dx = line[i + 1]![0]! - ax!, dy = line[i + 1]![1]! - ay!, t = Math.max(0, Math.min(1, ((x - ax!) * dx + (y - ay!) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax! - t * dx, y - ay! - t * dy);
    if (d < best) { best = d; at = i; }
  }
  return [best, at];
}
const size = (id: string) => CONTENT.buildings.find(b => b.id === id)!.size;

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
  for (const r of CONTENT.races) for (const age of ['-primitive', '-bronze', '', '-empire']) {
    assert(existsSync(new URL(`../public/c-${r.id}${age}.webp`, import.meta.url)));
    for (const id of [...CONTENT.buildings.filter(b => b.id !== 'town' && !(age === '-primitive' && b.levels[0]!.requires.some(q => q.type === 'age'))).map(b => b.id), 'build']) assert(existsSync(new URL(`../public/b-${r.id}-${id}${age}.webp`, import.meta.url)), `${r.id} ${id}${age}`);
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

test('성벽은 모든 건물 자리를 두르고, 시대와 레벨이 오르면 달라지며, 같은 모양은 한 번만 만든다', () => {
  for (const r of CONTENT.races) for (const turn of [false, true]) {
    const { walls, gate, bridge, river, spots } = layout(r.id, turn, size);
    for (const b of CONTENT.buildings) for (const p of spots[b.id]!) for (const [x, y] of [[p.x, p.y], [p.x + b.size, p.y], [p.x, p.y + b.size], [p.x + b.size, p.y + b.size]] as const)
      assert(walls.every((a, i) => { const c = walls[(i + 1) % walls.length]!; return (c.x - a.x) * (y - a.y) - (c.y - a.y) * (x - a.x) > 0; }), `${r.id} ${b.id}`);
    assert(walls.every(p => distance((p.x - p.y) * 24, (p.x + p.y - VILLAGE) * 12, river)[0] > 40), `${r.id}: 성벽이 강에 잠긴다`);
    const made = rampart(walls, gate, bridge, r.id, 'iron', 5);
    assert.deepEqual(made, rampart(walls, gate, bridge, r.id, 'iron', 5));
    assert(STYLES[r.id] && made.models.length < 30 && made.parts.length > made.models.length * 4, `${r.id}: ${made.models.length}/${made.parts.length}`);
    assert(made.models.flat().every(f => f.light >= 0 && f.light <= 1 && f.at.flat().every(Number.isFinite)));
    const top = (age: string, level: number) => { const m = rampart(walls, gate, bridge, r.id, age, level), span = m.parts.find(p => p.x === bridge.x && p.y === bridge.y)!.model; return Math.min(...m.models.filter((_, i) => i !== span).flat().flatMap(f => f.at.map(p => p[1]))); };
    assert(top('empire', 1) < top('iron', 1) && top('iron', 10) < top('iron', 1) && top('iron', 1) < top('bronze', 1) && top('bronze', 1) < top('primitive', 1));
  }
});

test('불과 마법만 스스로 빛나고, 짚과 돌과 그늘은 빛나지 않는다', () => {
  const at = (...c: number[]) => { const d = new Uint8ClampedArray([...c, 255]); emissive(d); return d[3]!; };
  assert(at(255, 170, 60) > 200 && at(190, 90, 255) > 100);
  for (const c of [[214, 176, 96], [200, 196, 180], [255, 255, 255], [90, 40, 20], [60, 90, 160]]) assert.equal(at(...c), 0);
});

test('월드맵의 강은 세계를 가로지르고, 호수와 바다가 있으며, 성과 몬스터의 자리는 물에 잠기지 않는다', () => {
  const s = CONTENT.scenarios.find(s => s.world)!, all = [...s.cities, ...s.realms, ...s.monsters, ...s.sites, ...s.world!.cells].map((p): [number, number] => [p.x * 18, p.y * 27]), { w, h, data, water } = survey(all, 16200, 18900);
  assert.deepEqual(data, survey(all, 16200, 18900).data);
  assert(all.every(([x, y]) => water(x, y) > 60));
  const wet = { sea: 0, lake: 0, river: 0 }; for (let i = 0; i < w * h; i++) if (data[i * 4]! < 0) { const v = Math.hypot(data[i * 4 + 2]!, data[i * 4 + 3]!); wet[v === 0 ? 'sea' : v < 0.5 ? 'lake' : 'river']++; }
  for (const [kind, n] of Object.entries(wet)) assert(n / w / h > 0.005 && n / w / h < 0.15, `${kind} ${n / w / h}`);
  const line = riverLine(() => 300, 16200, 18900, t => 0.8 - 0.58 * t);
  assert(line[0]![0] < 0 && line.at(-1)![0] > 16200 && line.every(([x, y], i) => y > 0 && y < 18900 && (!i || x > line[i - 1]![0])));
  const go = (x0: number, x1: number) => groves(x0, 1000, x1, 2400, x => x < 3400 ? 'forest' : 'lava', all, water), whole = go(3000, 4000);
  assert.deepEqual(whole, [...go(3000, 3500), ...go(3500, 4000)].sort((a, b) => a.y - b.y));
  assert(whole.length > 10 && whole.every(o => water(o.x, o.y) > 0 && all.every(([x, y]) => Math.abs(x - o.x) >= 50 || o.y - y <= -58 || o.y - y >= 125)));
  for (const land of Object.keys(WILDS)) for (const f of [`g-${land}.jpg`, `g-${land}-2.jpg`, ...Array.from({ length: 8 }, (_, n) => `o-${land}-${n + 1}.webp`)]) assert(existsSync(new URL(`../public/${f}`, import.meta.url)), f);
});

test('주민은 어느 종족의 도시에서도 길 위만 오가고, 갑자기 건너뛰지 않는다', () => {
  for (const r of CONTENT.races) for (const turn of [false, true]) {
    const ways = strolls(layout(r.id, turn, id => CONTENT.buildings.find(b => b.id === id)!.size));
    assert(ways.length > 8, r.id);
    assert(existsSync(new URL(`../public/p-${r.id}.webp`, import.meta.url)), `${r.id}: 주민 그림이 없다`);
    for (const n of ['r', 's']) assert(existsSync(new URL(`../public/${n}-${r.id}.webp`, import.meta.url)), `${n}-${r.id}: 월드맵을 달리는 그림이 없다`);
    for (const way of ways) for (let t = 0; t < 120; t += 0.5) {
      for (const [pace, rest] of [[PACE, 6], [RUN, 0]] as const) {
      const a = stroll(way, t, 3, pace, rest), b = stroll(way, t + 0.5, 3, pace, rest);
      assert(distance(a.x, a.y, way)[0] < 1 && Math.hypot(a.x - b.x, a.y - b.y) <= pace / 2 + 0.01, `${r.id} ${t}`);
      }
    }
  }
});

test('종족과 성별마다 영웅의 얼굴 그림이 정해진 수만큼 있다', () => {
  for (const r of CONTENT.races) for (const sex of ['m', 'f']) for (let i = 0; i < CONTENT.rules.faces; i++) assert(existsSync(`public/h-${r.id}-${sex}${i ? `-${i}` : ''}.webp`), `${r.id} ${sex} ${i}`);
});

test('월드맵의 숲과 광산, 몬스터의 그림과 동작 그림이 모두 있다', () => {
  for (const k of CONTENT.siteKinds) assert(existsSync(`public/${art(k.id, '', '')}`), art(k.id, '', ''));
  for (const a of new Set(CONTENT.scenarios.flatMap(s => s.monsters).map(m => m.art))) for (const f of [`${a}.webp`, `a-${a}.webp`, `f-${a}.png`]) assert(existsSync(`public/${f}`), f);
});
