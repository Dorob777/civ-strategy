/* 도시에 사는 사람들이 어디를 걷고 어디서 일하는지 정하는 규칙. 시각만 알면 자리가 나오므로 저장하지 않는다 */
import { VILLAGE, type Layout } from '../content/village.ts';

type Dot = [number, number];
/** 사람이 오가는 길(마을 한가운데에서 잰 px). 성에서 구역을 지나 건물 앞까지, 성문 안쪽까지, 성문 밖에서 다리 건너까지 */
export function strolls(plan: Layout): Dot[][] {
  const show = (x: number, y: number): Dot => [(x - y) * 24, (x + y - VILLAGE) * 12], roads: Dot[][] = [];
  for (let i = 0; i < plan.roads.length; i += 8) { const part = plan.roads.slice(i, i + 8), end = part.at(-1)!; roads.push([...part.map(r => show(r[0], r[1])), show(end[2], end[3])]); }
  const gate = show(plan.gate.x, plan.gate.y)[1], same = (a: Dot, b: Dot) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1, [inner, outer, ...rest] = roads as [Dot[], Dot[], ...Dot[][]];
  const mains = rest.filter(r => same(r[0]!, inner[0]!)), ways = mains.flatMap(m => { const twigs = rest.filter(r => r !== m && same(r[0]!, m.at(-1)!)); return twigs.length ? twigs.map(b => [...m, ...b.slice(1)]) : [m]; });
  // 성벽의 그림에 겹치지 않게 성문 앞뒤에서 돌아선다
  return [inner.filter(p => p[1] < gate - 62), outer.filter(p => p[1] > gate + 8), ...ways].filter(l => l.length > 1);
}

export const PACE = 30, RUN = 54, REST = 6.4; // 1초에 걷는 거리와 아이가 뛰는 거리(px), 길 끝에서 쉬는 시간(초)
/** now초에 길의 어디에 있는지. 길을 끝까지 갔다가 쉬고 돌아온다. late: 사람마다 어긋난 시각(초). gone: 이번에 걸은 거리(px), rest: 쉰 시간(초). 걷는 중이면 음수 */
export function stroll(line: Dot[], now: number, late: number, pace = PACE, wait = REST): { x: number; y: number; left: boolean; gone: number; rest: number } {
  const parts = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1])), long = parts.reduce((a, b) => a + b, 0), half = long / pace + wait;
  const t = (now + late) % (half * 2), back = t >= half, gone = Math.min(long, (t % half) * pace); let far = back ? long - gone : gone, i = 0;
  while (i < parts.length - 1 && far > parts[i]!) far -= parts[i++]!;
  const [a, b] = [line[i]!, line[i + 1]!], k = Math.min(1, far / (parts[i] || 1));
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, left: b[0] < a[0] !== back, gone, rest: t % half - long / pace };
}
