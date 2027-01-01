import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nearest, pairRow, posed, stance, type Stance } from '../src/ui/beasts.ts';
import { contacts, fight, sample, STEP, type Frame } from '../src/ui/fight.ts';

const frame = (deed: Frame['deed'], since: number, span = 1, combo = false): Frame => ({ x: 0, z: 0, deed, since, span, combo, foe: 0, push: 1 });

test('움직임 그림의 줄은 자세의 짝(a < b) 28개를 차례로 센다', () => {
  const rows = Array.from({ length: 8 }, (_, a) => Array.from({ length: 7 - a }, (_, i) => pairRow(a, a + 1 + i))).flat();
  assert.deepEqual(rows, Array.from({ length: 28 }, (_, i) => i));
});

test('몬스터는 부딪히는 순간에 때리는 자세이고, 쓰러지면 누워 있다', () => {
  for (const combo of [false, true]) for (const at of contacts(combo)) { const [a, , k] = stance(frame('attack', at, 1, combo), 0); assert(a === 4 && k < 0.01); }
  assert.equal(nearest(stance(frame('fall', 5), 0)), 7);
});

test('싸우는 내내 자세가 툭 끊기지 않는다', () => {
  const { frames } = fight(7, true, [{ side: 0, ranged: false, beast: false, size: 1.8, reach: 1, falls: Infinity }, { side: 1, ranged: false, beast: true, size: 3, reach: 1.8, falls: 13.3 }]), list = frames[1]!;
  const at = (t: number) => posed(t => sample(list, t), t);
  /** 자세마다의 몫 */
  const parts = ([a, b, k]: Stance) => { const p = Array<number>(8).fill(0); p[a]! += 1 - k; p[b]! += k; return p; };
  let jumps = 0;
  for (let t = STEP; t < 15.9; t += STEP) { const p = parts(at(t - STEP)), q = parts(at(t)); if (Math.max(...p.map((v, i) => Math.abs(v - q[i]!))) > 0.5) jumps++; }
  assert(jumps <= 4, `${jumps}번 끊긴다`);
});
