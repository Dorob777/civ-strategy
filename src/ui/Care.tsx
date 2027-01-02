/* 성 돌보기: 주민 배치와 행복도, 잔치, 날씨, 태수 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { feastBlock, feastCost, happiness, stock, untilWeather, weatherAt, type CityState, type GameState } from '../core/sim.ts';
import { duration, effectText, Icon, num } from './parts.tsx';

type Props = { state: GameState; city: CityState; game: Game };
const SHARES = 10;
const signed = (n: number) => `${n > 0 ? '+' : ''}${n}`;

export function Mood({ state, city, game }: Props) {
  const mood = happiness(state, CONTENT, city), sky = weatherAt(state, CONTENT, city.id), gain = Math.round((mood.value - 50) / 5 * 10) / 10;
  const used = Object.values(city.jobs).reduce((n, x) => n + x, 0), block = feastBlock(state, CONTENT, city), cost = feastCost(CONTENT, city), held = stock(state, city);
  const give = (id: string, n: number) => { const { [id]: old = 0, ...rest } = city.jobs; game.command({ type: 'jobs', cityId: city.id, jobs: old + n ? { ...rest, [id]: old + n } : rest }); };
  return (
    <>
      <section className="care">
        <h3>{mood.value >= 60 ? '😄' : mood.value >= 40 ? '🙂' : '😟'} 행복도 {mood.value}<small> / 100</small></h3>
        <div className={`bar mood${mood.value < 40 ? ' sad' : ''}`} role="img" aria-label={`행복도 ${mood.value}`}><i style={{ width: `${mood.value}%` }} /></div>
        <p>모든 생산과 인구 증가 <b className={gain < 0 ? 'short' : 'ready'}>{signed(gain)}%</b><br /><small>{mood.why.map(w => `${w.name} ${w.name === '기본' ? w.value : signed(w.value)}`).join(' · ')}</small></p>
        <p>{sky.icon} <b>{sky.name}</b> · {duration(untilWeather(state, CONTENT))} 뒤 바뀜<br /><small>{sky.about}{sky.effects.length > 0 && ` ${effectText(sky.effects)}`}</small></p>
        {city.feastUntil > state.tick
          ? <p className="can">🎉 잔치 중 · {duration(city.feastUntil - state.tick)} 남음</p>
          : <><button disabled={!!block} onClick={() => game.command({ type: 'feast', cityId: city.id })}>🎉 잔치 열기 · {duration(CONTENT.rules.feast.seconds)} 동안 행복도 +20</button>
            <p><small>{CONTENT.resources.filter(r => cost[r.id]).map(r => <span key={r.id} className={(held[r.id] ?? 0) < cost[r.id]! ? 'short' : ''}><Icon of={r} /> {r.name} {num(cost[r.id]!)} </span>)}{block && ` ${block}`}</small></p></>}
      </section>
      <section className="care">
        <h3>주민 배치 <small>남은 몫 {SHARES - used}/{SHARES}</small></h3>
        <p><small>주민을 열 몫으로 나누어 일을 맡깁니다. 언제든 바꿀 수 있습니다.</small></p>
        <ul className="jobs">{CONTENT.jobs.map(j => {
          const n = city.jobs[j.id] ?? 0;
          return <li key={j.id}><span>{j.icon} {j.name}<small>{effectText(j.effects.map(e => ({ ...e, value: e.value * Math.max(1, n) })))}{!n && ' (한 몫)'}</small></span><button aria-label={`${j.name} 줄이기`} disabled={!n} onClick={() => give(j.id, -1)}>−</button><b>{n}</b><button aria-label={`${j.name} 늘리기`} disabled={used >= SHARES} onClick={() => give(j.id, 1)}>+</button></li>;
        })}</ul>
      </section>
    </>
  );
}

const WORK = [['build', '🔨 건설'], ['research', '📜 연구'], ['train', '⚔️ 훈련'], ['heal', '🏥 치료']] as const;
/** 태수: 성에 머무는 영웅이 건설, 연구, 훈련, 치료를 알아서 한다 */
export function Governor({ state, city, game }: Props) {
  const now = city.governor, staying = Object.values(state.heroes).filter(h => h.ownerId === city.ownerId && h.cityId === city.id), hero = now && state.heroes[now.heroId];
  const [error, setError] = useState(''), work = now?.work ?? WORK.map(([id]) => id as string);
  const set = (heroId: string | null, work: string[]) => { const r = game.command({ type: 'governor', cityId: city.id, heroId, work }); setError(r.ok ? '' : r.reason); };
  return (
    <section className="care">
      <h3>태수</h3>
      <p><small>성에 머무는 영웅에게 성을 맡기면 시간마다 알아서 일을 시킵니다. 이 성의 자원만 쓰고 창고의 {CONTENT.rules.governorKeep}%는 남겨 둡니다. 태수가 일하는 동안 행복도 +8. 출정하면 돌아올 때까지 일이 멈춥니다.</small></p>
      <label>맡길 영웅 <select value={now?.heroId ?? ''} onChange={e => set(e.target.value || null, e.target.value ? work : [])}><option value="">없음(직접 하기)</option>{hero && !staying.includes(hero) && <option value={hero.id}>{hero.name} (출정 중)</option>}{staying.map(h => <option key={h.id} value={h.id}>{h.name} Lv.{h.level}</option>)}</select></label>
      {now && <div className="pick" role="group" aria-label="태수에게 맡길 일">{WORK.map(([id, name]) => <button key={id} aria-pressed={work.includes(id)} onClick={() => set(now.heroId, work.includes(id) ? work.filter(x => x !== id) : [...work, id])}>{name}</button>)}</div>}
      {error && <p className="short" role="alert">{error}</p>}
    </section>
  );
}
