/* 가공소: 자원을 빵, 판자, 벽돌, 강철로 만든다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { cityStats, cityTasks, craftBlock, stock, taskTime, type CityState, type GameState } from '../core/sim.ts';
import { duration, Icon, num, Tasks } from './parts.tsx';
import { Amount } from './Train.tsx';

export function Mill({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [id, setId] = useState(CONTENT.recipes[0]!.id), [wanted, setWanted] = useState(50);
  const recipe = CONTENT.recipes.find(r => r.id === id)!, made = CONTENT.resources.find(r => r.id === id)!, held = stock(state, city), stats = cityStats(state, CONTENT, city);
  const room = (stats.store ?? 0) - (city.resources[id] ?? 0), max = Math.max(0, Math.floor(Math.min(stats.craftMax ?? 0, room, ...Object.entries(recipe.cost).map(([r, n]) => (held[r] ?? 0) / n))));
  const count = Math.min(wanted, max), block = craftBlock(state, CONTENT, city, id, count), tasks = cityTasks(state, city.id, 'craft');
  return (
    <div className="queue">
      <h3>가공 {tasks.length}/{CONTENT.rules.trainQueue}</h3>
      <Tasks state={state} tasks={tasks} game={game} />
      <div className="pick" role="group" aria-label="만들 것">{CONTENT.recipes.map(r => { const x = CONTENT.resources.find(y => y.id === r.id)!; return <button key={r.id} aria-pressed={r.id === id} onClick={() => setId(r.id)}><Icon of={x} /> {x.name} <small>{num(city.resources[r.id] ?? 0)}</small></button>; })}</div>
      <p><small>빵은 잔치에, 판자와 벽돌은 건설을 앞당기는 자재 투입에, 강철은 비행장의 공군에 씁니다.</small></p>
      <Amount label={made.name} value={count} max={max} onChange={setWanted} />
      <ul className="needs">
        {CONTENT.resources.filter(r => recipe.cost[r.id]).map(r => { const n = recipe.cost[r.id]!, ok = (held[r.id] ?? 0) >= n * Math.max(1, count); return <li key={r.id} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {r.name} {num(n * count)} <small>(1개에 {n}, 보유 {num(held[r.id] ?? 0)})</small></li>; })}
        <li>⏱ {count ? duration(taskTime(state, CONTENT, city, 'craft', recipe.time * count)) : '-'}</li>
      </ul>
      <button className="primary" disabled={!!block} onClick={() => game.command({ type: 'craft', cityId: city.id, recipeId: id, count })}>{made.name} {num(count)}개 만들기</button>
      {block && <p className="short" role="status">{block}</p>}
    </div>
  );
}
