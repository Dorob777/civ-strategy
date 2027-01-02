import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { CONTENT } from '../src/content/index.ts';
import { BONES } from '../src/ui/bones.ts';
import { CLASH, FINISH, LAST, STEP, fight, sample, type Fighter } from '../src/ui/fight.ts';
import { ARMS, apply, pose, solve, type Act } from '../src/ui/rig.ts';
import { bodyOf } from '../src/ui/puppet.ts';

const FELL = FINISH + 1.7 * 0.42, one = (side: 0 | 1, falls: number, more: Partial<Fighter> = {}): Fighter => ({ side, ranged: false, beast: false, size: 1.8, reach: 1.15, falls, ...more });
const casts: [string, (won: boolean) => Fighter[]][] = [
  ['일대일', won => [one(0, won ? Infinity : FELL), one(1, won ? FELL : Infinity)]],
  ['활과 검', won => [one(0, won ? Infinity : FELL, { ranged: true }), one(1, won ? FELL : Infinity)]],
  ['활과 마법', won => [one(0, won ? Infinity : FELL, { ranged: true }), one(1, won ? FELL : Infinity, { ranged: true })]],
  ['다섯과 용', won => [...Array(5)].map((_, i) => one(0, won ? Infinity : FELL + i * 0.12, { ranged: i > 2 })).concat(one(1, won ? FELL : Infinity, { beast: true, size: 9, reach: 3.6 }))],
  ['혼자서 늑대 떼', won => [one(0, won ? Infinity : FELL), ...[...Array(5)].map((_, i) => one(1, won ? (i ? CLASH + i * 2 : FELL) : Infinity, { beast: true, size: 1.4, reach: 1.3 }))]],
];

test('전투는 차례로 주고받지 않고 양쪽이 함께 움직이며, 이긴 쪽의 마지막 공격으로 끝난다', () => {
  for (const [name, make] of casts) for (const won of [true, false]) {
    let busy = 0, all = 0, blows = 0; const n = 30;
    for (let seed = 0; seed < n; seed++) {
      const team = make(won), { frames, blows: list } = fight(seed, won, team), id = `${name} ${won} ${seed}`;
      assert.deepEqual(fight(seed, won, team).blows, list);
      blows += list.length;
      assert(list.every(b => b.at >= CLASH - 0.01 && team[b.by]!.side !== team[b.to]!.side && b.at <= team[b.by]!.falls + 1e-6 && b.at <= team[b.to]!.falls + 0.05), id);
      const last = list.filter(b => b.last); assert(last.length === 1 && Math.abs(last[0]!.at - FELL) < 0.03 && team[last[0]!.by]!.side === (won ? 0 : 1), `${id} 마지막`);
      frames.forEach((l, i) => {
        assert(l.length >= LAST / STEP, id);
        l.forEach((f, k) => {
          assert(Number.isFinite(f.x) && Number.isFinite(f.z) && f.z > -0.2 && f.z < 1.2 && Number.isFinite(f.push) && Number.isFinite(f.since), id);
          if (k) assert(Math.abs(f.x - l[k - 1]!.x) < 0.13, `${id} ${i}번이 ${(k * STEP).toFixed(2)}초에 건너뛴다`);
          assert.equal(f.deed === 'fall', k * STEP >= team[i]!.falls - STEP && f.deed === 'fall', id);
        });
        if (Number.isFinite(team[i]!.falls)) { assert.equal(sample(l, LAST).deed, 'fall', id); assert.notEqual(sample(l, team[i]!.falls - 0.05).deed, 'fall', id); }
      });
      for (let t = CLASH; t < FINISH - 0.6; t += 0.05) { all++; const now = frames.map(l => sample(l, t)), live = (s: 0 | 1) => now.some((f, i) => team[i]!.side === s && !['idle', 'step', 'run', 'fall'].includes(f.deed)); if (live(0) && live(1)) busy++; }
    }
    assert(busy / all > 0.3, `${name} ${won}: 함께 싸우는 시간 ${(busy / all * 100).toFixed(0)}%`);
    assert(blows / n >= 7, `${name} ${won}: 부딪힌 횟수 ${blows / n}`);
  }
});

test('모든 무기에 저마다의 공격이 있고, 뼈의 길이는 그대로이며 발은 땅에 묻히지 않는다', () => {
  const b = BONES['human-m']![0]!, len = (p: number[], q: number[]) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!), seen = new Set<string>();
  const acts: Act[] = [...(['idle', 'run', 'roar', 'block', 'dodge', 'hit', 'fall'] as const).map(kind => ({ kind })), { kind: 'step', far: 0.7, fast: -1 }, ...[false, true].flatMap(combo => [...Array(21)].map((_, i): Act => ({ kind: 'attack', f: i / 20, combo })))];
  for (const c of CONTENT.classes) {
    assert(ARMS[c.id], c.name);
    for (const a of acts) for (const t of [0, 0.3, 7.7]) {
      const s = solve(b, pose(c.id, a, t), c.id), wrist = apply(s.bones[7]!, ...b.near.arm[2]), elbow = apply(s.bones[7]!, ...b.near.arm[1]);
      assert(Math.abs(len(wrist, elbow) - len(b.near.arm[1], b.near.arm[2])) < 1e-6 && Math.abs(len(elbow, apply(s.bones[6]!, ...b.near.arm[0])) - len(b.near.arm[0], b.near.arm[1])) < 1e-6);
      for (const [i, l] of [[15, b.near.leg], [19, b.far.leg]] as const) assert(apply(s.bones[i]!, ...l[2])[1] < b.foot + 0.03, `${c.name} ${JSON.stringify(a)}: 발이 땅에 묻힌다`);
    }
    const hit = solve(b, pose(c.id, { kind: 'attack', f: 0.42, combo: false }, 0), c.id); seen.add(`${hit.tip}`);
    if (!ARMS[c.id]!.shot) assert(hit.tip[0] > b.near.arm[0][0] + 0.3, `${c.name}: 닿는 순간 무기가 앞에 있다`);
  }
  assert.equal(seen.size, CONTENT.classes.length);
});

test('모든 초상화에 맞는 전신 그림의 뼈대가 있다', () => {
  for (const r of CONTENT.races) for (const s of ['m', 'f'] as const) {
    const bodies = Array.from({ length: CONTENT.rules.faces }, (_, i) => bodyOf(r.id, s, i));
    for (const { key, cell } of bodies) assert(BONES[key]?.[cell] && existsSync(`public/a-${key}.webp`), `${key} ${cell}`);
    assert.equal(new Set(bodies.map(b => b.key + b.cell)).size, CONTENT.rules.faces, '얼굴마다 몸이 다르다');
  }
});
