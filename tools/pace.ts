/* 성장 속도 측정: node tools/pace.ts
   첫 접속 15분, 그 뒤 하루 5번 10분씩 접속해 지을 수 있는 것 중 가장 낮은 레벨부터(같으면 중앙성 먼저) 짓는 플레이어를 흉내 낸다 */
import { CONTENT } from '../src/content/index.ts';
import { checkContent } from '../src/core/content.ts';
import { buildBlock, cityTasks, execute, newGame, runClosed, tick } from '../src/core/sim.ts';

const problems = checkContent(CONTENT);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }

const s = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1);
const city = Object.values(s.cities).find(c => c.ownerId === s.playerFactionId)!;
const time = (t: number) => t < 3600 ? `${(t / 60).toFixed(1)}분` : t < 86400 ? `${(t / 3600).toFixed(1)}시간` : `${(t / 86400).toFixed(1)}일`;
const seen = new Map<string, string[]>();
let idle = 0, played = 0;

function session(seconds: number) {
  for (let i = 0; i < seconds; i++) {
    if (i % 5 === 0) {
      const open = CONTENT.buildings.filter(b => !buildBlock(s, CONTENT, city, b.id));
      open.sort((a, b) => (city.buildings[a.id] ?? 0) - (city.buildings[b.id] ?? 0) || Number(b.id === 'town') - Number(a.id === 'town'));
      if (open[0]) execute(s, CONTENT, s.playerFactionId, { type: 'build', cityId: city.id, buildingId: open[0].id });
    }
    if (!cityTasks(s, city.id, 'build').length) idle++;
    played++;
    tick(s, CONTENT);
    note();
  }
}
function note() {
  for (const [id, n] of Object.entries(city.buildings)) {
    const list = seen.get(id) ?? [];
    seen.set(id, list);
    while (list.length < n) list.push(time(s.tick));
  }
}
session(15 * 60);
const firstIdle = idle;
for (let day = 0; day < 14; day++) for (const gap of [3, 3, 3, 4, 10.2]) { runClosed(s, CONTENT, gap * 3600); note(); session(600); }

for (const b of CONTENT.buildings) console.log(b.name.padEnd(6), (seen.get(b.id) ?? []).map((t, i) => `${i + 1}:${t}`).join('  '));
console.log(`첫 접속 15분 중 건설이 비어 있던 시간 ${time(firstIdle)}, 전체 접속 ${time(played)} 중 ${time(idle)}`);
