import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { CONTENT } from '../src/content/index.ts';
import { PIECES, scatter } from '../src/ui/scatter.ts';

const W = 96, H = 48;

test('풍경 조각은 어떤 영지 크기에서도 마을을 덮지 않고 늘 같은 자리에 선다', () => {
  for (let side = CONTENT.rules.land; side <= CONTENT.rules.land + CONTENT.rules.landPrices.length; side++) for (const seed of ['home', 'l1-r4', 'far']) {
    const go = () => scatter(seed, side, side * W / 2 + 180, side * H / 2 + 310, W, H, () => 1);
    const all = go();
    assert.deepEqual(all, go());
    assert(all.length >= 12, `${side}칸 마을 둘레가 비어 보인다: ${all.length}`);
    for (const o of all) {
      assert(o.x <= 0 || o.y <= 0 || o.x >= side || o.y >= side, '마을 안에 서 있다');
      const px = Math.max(0, Math.abs(o.x - o.y) * W / 2 - o.w / 2), py = (o.x + o.y - side) * H / 2, edge = (side * W / 2 - px) / 2;
      if (py > 0 && edge > 0) assert(py + o.w * 0.17 - o.w >= edge - 20, '앞에 선 조각이 마을을 가린다');
    }
  }
});

test('모든 종족에 땅 그림과 풍경 조각이 있다', () => {
  for (const r of CONTENT.races) for (const f of [`vg-${r.id}.jpg`, ...PIECES.map(p => `v-${r.id}-${p.n}.webp`)]) assert(existsSync(new URL(`../public/${f}`, import.meta.url)), f);
});
