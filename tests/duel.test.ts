import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASH, FINISH, LAST, contacts, duel } from '../src/ui/duel.ts';

test('전투 장면은 빈틈없이 이어지고, 이긴 쪽의 공격으로 끝난다', () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 300; seed++) for (const won of [true, false]) {
    const l = duel(seed, won);
    assert.equal(l[0]!.from, CLASH);
    l.forEach((b, i) => { seen.add(b.move); if (i) assert.ok(Math.abs(l[i - 1]!.from + l[i - 1]!.span - b.from) < 1e-6); assert.ok(b.span > 0.7 && contacts(b).every(c => c > 0 && c < 1)); });
    const end = l.at(-1)!;
    assert.deepEqual([end.from, end.side, end.last, l.filter(b => b.last).length], [FINISH, won ? 0 : 1, true, 1]);
    assert.ok(end.from + end.span < LAST && l.some(b => b.side === 0) && l.some(b => b.side === 1));
  }
  assert.equal(seen.size, 4);
});
