import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { average, measure, relative } from '../tools/balance.ts';
import { CONTENT } from '../src/content/index.ts';
import { armyPower } from '../src/core/battle.ts';
import { LAYOUTS } from '../src/content/layouts.ts';
import { layout, VILLAGE } from '../src/content/village.ts';
import { lit, PIECES, relief, scatter } from '../src/ui/scatter.ts';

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
    const go = () => scatter(seed, side, side * W / 2 + 180, side * H / 2 + 310, W, H, () => 1, { boxes, roads: plan.roads.map(r => r.map(n => n / 2)) });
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
