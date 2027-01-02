/* 훈련: 훈련소마다 병종과 수를 골라 훈련한다. 치료: 병원에 온 부상병을 다시 병력으로 만든다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa } from '../content/lines.ts';
import { unitName, type Amounts } from '../core/content.ts';
import { cityStats, cityTasks, convertStep, freeBeds, headcount, healBlock, healStep, laneOf, levelOf, meets, nextUnits, olderUnits, stock, taskTime, trainBlock, type CityState, type GameState } from '../core/sim.ts';
import { Bill, building, duration, num, star, Tasks, Unit } from './parts.tsx';

/** 수를 밀거나 직접 적어 고른다 */
export function Amount({ label, pic, value, max, onChange }: { label: string; pic?: React.ReactNode; value: number; max: number; onChange: (n: number) => void }) {
  const set = (n: number) => onChange(Math.max(0, Math.min(max, Math.floor(n) || 0)));
  return (
    <div className="amount">
      <span>{pic}{label}</span><b><input type="number" inputMode="numeric" aria-label={`${label} 수`} min={0} max={max} value={value} disabled={!max} onFocus={e => e.target.select()} onChange={e => set(Number(e.target.value))} />/{num(max)}</b>
      <input type="range" aria-label={`${label} 밀어서 고르기`} min={0} max={max} value={value} disabled={!max} onChange={e => set(Number(e.target.value))} />
    </div>
  );
}

export function Train({ state, city, game, buildingId }: { state: GameState; city: CityState; game: Game; buildingId: string }) {
  const units = CONTENT.units.filter(u => u.buildingId === buildingId && meets(state, CONTENT, city, { type: 'age', id: u.ageId }));
  const race = city.raceId;
  const [unitId, setUnitId] = useState(units.at(-1)?.id);
  const [wanted, setWanted] = useState(20);
  const unit = units.find(u => u.id === unitId) ?? units[0];
  if (!unit) return <p>이 도시의 시대가 오르면 훈련할 수 있습니다.</p>;
  const held = stock(state, city), max = Math.floor(Math.min(unit.population ? city.population / unit.population : Infinity, ...Object.entries(unit.cost).map(([id, n]) => (held[id] ?? 0) / n)));
  const count = Math.min(wanted, max), block = trainBlock(state, CONTENT, city, unit.id, count);
  const tasks = cityTasks(state, city.id, 'train').filter(t => laneOf(CONTENT, t) === `train:${buildingId}`), away = cityTasks(state, city.id, 'train').filter(t => !tasks.includes(t) && t.kind === 'train' && CONTENT.units.find(u => u.id === t.from)?.buildingId === buildingId);
  const time = (n: number) => duration(taskTime(state, CONTENT, city, 'train', unit.time * n, buildingId));
  // 다른 훈련소에서 잇는 다음 병종 가운데 지금 시대의 것. 그 훈련소가 있으면 여기서도 바꿀 수 있다
  const moved = CONTENT.units.flatMap(u => { const next = nextUnits(CONTENT, u.id).filter(x => meets(state, CONTENT, city, { type: 'age', id: x.ageId })).at(-1); return u.buildingId === buildingId && city.troops[u.id] && next && next.buildingId !== buildingId ? [{ u, next }] : []; });
  const line = nextUnits(CONTENT, unit.id), older = olderUnits(CONTENT, unit.id).filter(u => city.troops[u.id]);
  return (
    <div className="queue">
      <h3>훈련 {tasks.length}/{CONTENT.rules.trainQueue}</h3>
      <Tasks state={state} tasks={tasks} game={game} />
      <div className="pick" role="group" aria-label="병종">
        {units.map(u => <button key={u.id} aria-pressed={u === unit} onClick={() => setUnitId(u.id)}><Unit id={u.id} race={race} />{unitName(CONTENT, race, u.id)}</button>)}
      </div>
      {star(race, unit.id) > 0 && <p className="can">★ {CONTENT.races.find(r => r.id === race)!.name}의 대표 병종: 공격과 체력 +{star(race, unit.id)}%</p>}
      <p><small>{unit.row === 'front' ? '앞줄: 튼튼해서 뒷줄을 지킵니다.' : '뒷줄: 공격이 강하지만 앞줄이 무너지면 약합니다.'} 공격 {unit.attack} · 체력 {unit.hp} · 방어 {unit.defense}% · 빠르기 {unit.speed} · 1명에 {time(1)}</small></p>
      {line.length > 0 && <p><small>발전: {line.map(u => `${unitName(CONTENT, race, u.id)}(${CONTENT.ages.find(a => a.id === u.ageId)!.name})`).join(' → ')}</small></p>}
      <Amount label={unitName(CONTENT, race, unit.id)} value={count} max={max} onChange={setWanted} />
      <ul className="needs">
        <Bill cost={unit.cost} held={held} count={count} unit="명" />
        <li>👥 인구 {num(unit.population * count)} <small>(남은 인구 {num(city.population)})</small></li>
        <li>⏱ {count ? time(count) : '-'}</li>
      </ul>
      <button className="primary" disabled={!!block} onClick={() => game.command({ type: 'train', cityId: city.id, unitId: unit.id, count })}>{num(count)}명 훈련하기</button>
      {block && <p className="short" role="status">{block}</p>}
      {older.length > 0 && <><h3>{josa(`옛 병종을 ${unitName(CONTENT, race, unit.id)}(으)로 바꾸기`)}</h3><p><small>새로 훈련할 때와의 차액만 냅니다. 인구는 들지 않고, 바꾸는 동안에는 성을 지키거나 출정하지 못합니다.</small></p></>}
      {older.map(u => <Convert key={u.id + unit.id} state={state} city={city} game={game} from={u.id} to={unit.id} />)}
      {moved.map(({ u, next }) => levelOf(city, next.buildingId)
        ? <section key={u.id}><h3>{josa(`${unitName(CONTENT, race, next.id)}(으)로 바꾸기`)}</h3><p><small>{building(next.buildingId).name}에서 훈련하는 병종입니다. 새로 훈련할 때와의 차액만 냅니다.</small></p><Convert state={state} city={city} game={game} from={u.id} to={next.id} /></section>
        : <p key={u.id}>{unitName(CONTENT, race, u.id)} {num(city.troops[u.id]!)}명은 {building(next.buildingId).name}를 지으면 {josa(`${unitName(CONTENT, race, next.id)}(으)로`)} 바꿀 수 있습니다.</p>)}
      {away.length > 0 && <Tasks state={state} tasks={away} game={game} />}
      <p><small>지금 이 성의 병력은 {num(headcount(city.troops))}명입니다. {building(buildingId).name}의 레벨을 올리면 이곳의 훈련이 빨라집니다.</small></p>
    </div>
  );
}

/** 성에 있는 옛 병종을 다음 시대의 병종으로 바꾼다. 처음에는 가진 자원으로 바꿀 수 있는 만큼 골라 둔다 */
function Convert({ state, city, game, from, to }: { state: GameState; city: CityState; game: Game; from: string; to: string }) {
  const [wanted, setWanted] = useState(Infinity);
  const { cost, time } = convertStep(CONTENT, from, to), held = stock(state, city), name = (id: string) => unitName(CONTENT, city.raceId, id);
  const max = Math.floor(Math.min(city.troops[from] ?? 0, ...Object.entries(cost).map(([id, n]) => (held[id] ?? 0) / n))), count = Math.min(wanted, max), block = trainBlock(state, CONTENT, city, to, count, from);
  return (
    <div className="convert">
      <p><Unit id={from} race={city.raceId} /><b aria-hidden="true">→</b><Unit id={to} race={city.raceId} /><span>{name(from)} <small>성에 {num(city.troops[from] ?? 0)}명</small></span></p>
      <Amount label={name(from)} value={count} max={max} onChange={setWanted} />
      <ul className="needs">
        <Bill cost={cost} held={held} count={count} unit="명" />
        <li>⏱ {count ? duration(taskTime(state, CONTENT, city, 'train', time * count, CONTENT.units.find(u => u.id === to)!.buildingId)) : '-'}</li>
      </ul>
      <button className="primary" disabled={!!block} onClick={() => { if (game.command({ type: 'convert', cityId: city.id, from, unitId: to, count }).ok) setWanted(Infinity); }}>{num(count)}명 바꾸기</button>
      {block && <p className="short" role="status">{max ? block : '자원이 부족합니다'}</p>}
    </div>
  );
}

/** 부상병. 처음에는 가진 자원으로 치료할 수 있는 만큼 골라 둔다 */
export function Hospital({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [picked, setPicked] = useState<Amounts | null>(null);
  const tasks = cityTasks(state, city.id, 'heal'), beds = cityStats(state, CONTENT, city).beds ?? 0, held = stock(state, city), units = CONTENT.units.filter(u => city.wounded[u.id]);
  const all = healStep(CONTENT, city.wounded).cost, part = Math.min(1, ...Object.entries(all).map(([id, n]) => (held[id] ?? 0) / n));
  const troops: Amounts = Object.fromEntries(units.map(u => [u.id, Math.min(city.wounded[u.id]!, picked?.[u.id] ?? Math.floor(city.wounded[u.id]! * part))]));
  const { cost, time } = healStep(CONTENT, troops), block = healBlock(state, CONTENT, city, troops), count = headcount(troops);
  return (
    <div className="queue">
      <h3>부상병 자리 {num(beds - freeBeds(state, CONTENT, city))}/{num(beds)}</h3>
      <Tasks state={state} tasks={tasks} game={game} />
      {!units.length && <p>{tasks.length ? '기다리는 부상병이 없습니다.' : '부상병이 없습니다.'} 싸움에서 쓰러진 병사의 {CONTENT.rules.woundShare * 100}%가 자리가 있는 만큼 이곳으로 옵니다.</p>}
      {units.map(u => <Amount key={u.id} pic={<Unit id={u.id} race={city.raceId} />} label={unitName(CONTENT, city.raceId, u.id)} value={troops[u.id]!} max={city.wounded[u.id]!} onChange={n => setPicked({ ...troops, [u.id]: n })} />)}
      {units.length > 0 && <>
        <ul className="needs">
          {CONTENT.resources.filter(r => cost[r.id]).map(r => { const ok = (held[r.id] ?? 0) >= cost[r.id]!; return <li key={r.id} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {r.name} {num(cost[r.id]!)} <small>(보유 {num(held[r.id] ?? 0)})</small></li>; })}
          <li>⏱ {count ? duration(taskTime(state, CONTENT, city, 'heal', time, 'hospital')) : '-'}</li>
        </ul>
        <button className="primary" disabled={!!block} onClick={() => { if (game.command({ type: 'heal', cityId: city.id, troops }).ok) setPicked(null); }}>{num(count)}명 치료하기</button>
        {block && <p className="short" role="status">{block}</p>}
      </>}
    </div>
  );
}
