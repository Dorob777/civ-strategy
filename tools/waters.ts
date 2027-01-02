/* 물에 사는 몬스터가 놓일 자리를 고른다. 어디서 시작해도 늘 깊은 물인 곳만 남긴다: node tools/waters.ts
   월드맵의 물을 정하는 규칙(src/ui/ground.ts)이나 월드맵의 자리가 바뀌었을 때만 다시 만든다 */
import { writeFileSync } from 'node:fs';
import { CONTENT as C } from '../src/content/index.ts';
import { newGame, position } from '../src/core/sim.ts';
import { survey } from '../src/ui/ground.ts';

const s = C.scenarios[0]!, w = s.world!, X = 18, Y = 27, state = newGame(C, s.id, 5), land = [...s.cities, ...s.realms, ...s.monsters.filter(m => !m.water), ...s.sites];
/** 시작하는 땅 둘레의 물은 시작할 때마다 달라진다. world.ts의 shore와 같아야 한다 */
const SHORE = 40, TRIES = 90;
const worlds = Array.from({ length: TRIES }, (_, i) => {
  const o = state.origin = { x: i < 9 ? i % 3 * 400 : Math.round(i * 0.618 % 1 * 800), y: i < 9 ? Math.floor(i / 3) * 300 : Math.round(i * 0.377 % 1 * 600) };
  return { o: { ...o }, f: survey([...land.map(d => position(state, C, d.id)), ...w.cells].map((p): [number, number] => [p.x * X, p.y * Y]), w.width * X, w.height * Y) };
});
const spots: { x: number; y: number; kind: string; deep: number }[] = [];
for (let y = 3; y < w.height - 3; y++) for (let x = 3; x < w.width - 3; x++) {
  let deep = -Infinity; const kinds = new Set<string>();
  for (const { o, f } of worlds) {
    if (x > o.x - SHORE && x < o.x + w.size + SHORE && y > o.y - SHORE && y < o.y + w.size + SHORE) continue;
    const i = (Math.round(y * Y / 20) * f.w + Math.round(x * X / 20)) * 4, flow = Math.hypot(f.data[i + 2]!, f.data[i + 3]!);
    deep = Math.max(deep, f.data[i]!); kinds.add(flow === 0 ? 'sea' : flow < 0.5 ? 'lake' : 'river');
    if (deep > -20 || kinds.size > 1) break;
  }
  if (deep <= -20 && kinds.size === 1) spots.push({ x, y, kind: [...kinds][0]!, deep });
}
// 깊은 곳부터, 서로 떨어지게 고른다
const out: typeof spots = [];
for (const p of spots.sort((a, b) => Math.max(-90, a.deep) - Math.max(-90, b.deep) || (a.x * 7919 + a.y * 104729) % 1009 - (b.x * 7919 + b.y * 104729) % 1009)) if (out.every(q => Math.hypot((p.x - q.x) * X, (p.y - q.y) * Y) > (p.kind === 'river' ? 260 : 520))) out.push(p);
console.log(Object.fromEntries(['sea', 'lake', 'river'].map(k => [k, out.filter(p => p.kind === k).length])));
writeFileSync(new URL('../src/content/waters.ts', import.meta.url), `/* tools/waters.ts가 만든 파일. 어디서 시작해도 늘 깊은 물인 자리 */
import type { WaterDef } from '../src/core/content.ts';
const at = (kind: WaterDef['kind'], list: number[][]): WaterDef[] => list.map(([x, y]) => ({ x: x!, y: y!, kind }));
export const WATERS: WaterDef[] = [
${['sea', 'lake', 'river'].map(k => `  ...at('${k}', ${JSON.stringify(out.filter(p => p.kind === k).map(p => [p.x, p.y]))}),`).join('\n')}
];
`.replace("'../src/core", "'../core"));
