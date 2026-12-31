/* 도시 화면: 화면을 채운 마을 위에 다섯 탭(재정, 건설, 영웅, 병력, 연구)이 뜬다 */
import { useState, type ReactNode } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { BuildingDef } from '../core/content.ts';
import { buildBlock, cityStats, cityTasks, landPrice, levelOf, meets, onSite, stock, upkeep, workers, type CityState, type GameState } from '../core/sim.ts';
import { Roster } from './Heroes.tsx';
import { art, num, Pic, Sheet, short, Slots, Tasks, Troops, Wall } from './parts.tsx';
import { canAdvance, Progress } from './Progress.tsx';
import { Hospital, Train } from './Train.tsx';
import { Building, Land, startGhost, Village, type Ghost } from './Village.tsx';

type Props = { state: GameState; city: CityState; game: Game };
const TABS = [['money', '💰', '재정'], ['build', '🔨', '건설'], ['heroes', '🛡️', '영웅'], ['troops', '⚔️', '병력'], ['study', '📜', '연구']] as const;

export function City({ state, city, game }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number][0] | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const page = (title: string, low: boolean, children: ReactNode) => <section className={`page${low ? ' low' : ''}`} aria-label={title}><div className="title"><h2>{title}</h2><button aria-label={`${title} 닫기`} onClick={() => setTab(null)}>✕</button></div>{children}</section>;
  return (
    <>
      <Village state={state} city={city} game={game} ghost={ghost} setGhost={setGhost} />
      {!ghost && <>
        {tab === 'money' && page('재정', true, <Money state={state} city={city} />)}
        {tab === 'build' && page('건설', true, <Build state={state} city={city} game={game} onPlace={id => { setTab(null); setGhost(startGhost(city, id)); }} />)}
        {tab === 'heroes' && page('영웅', false, <Roster state={state} city={city} game={game} />)}
        {tab === 'troops' && page('병력', false, <Army state={state} city={city} game={game} />)}
        {tab === 'study' && page('연구', false, <Progress state={state} city={city} game={game} />)}
        <nav>{TABS.map(([id, icon, name]) => <button key={id} aria-current={tab === id} onClick={() => setTab(tab === id ? null : id)}><span aria-hidden="true">{icon}</span>{name}{id === 'study' && canAdvance(state, city) && <i aria-label="시대 발전 가능" />}</button>)}</nav>
      </>}
    </>
  );
}

/** 자원마다 창고 최대량, 가진 양, 시간당 수급량. 막대의 전체 길이가 최대량이다 */
function Money({ state, city }: { state: GameState; city: CityState }) {
  const stats = cityStats(state, CONTENT, city), cap = stats.store ?? 0, all = stock(state, city), many = Object.values(state.cities).filter(c => c.ownerId === city.ownerId).length > 1;
  const cost = upkeep(state, CONTENT, city), people = city.population + workers(state, city.id), room = stats.popCap ?? 0;
  const row = (id: string, icon: string, name: string, have: number, max: number | null, rate: string, note = '') => (
    <li key={id}>
      <span>{icon} {name}</span><span><b>{num(have)}</b>{max !== null && <small> / {num(max)}</small>}</span><span className="ready">{rate}</span>
      {max !== null ? <div className={`bar${have >= max ? ' full' : ''}`} role="img" aria-label={`최대량의 ${Math.floor(have / Math.max(1, max) * 100)}%`}><i style={{ width: `${Math.min(100, have / Math.max(1, max) * 100)}%` }} /><b>{Math.floor(have / Math.max(1, max) * 100)}%</b></div> : <small className="wide">보관 한도 없음</small>}
      {note && <small className="wide">{note}</small>}
    </li>
  );
  return (
    <ul className="money">
      {CONTENT.resources.filter(r => meets(state, CONTENT, city, { type: 'age', id: r.ageId }) || (all[r.id] ?? 0) > 0).map(r =>
        row(r.id, r.icon, r.name, city.resources[r.id] ?? 0, r.unlimited ? null : cap, r.id === 'ore' ? `약 ${(stats['find:ore'] ?? 0).toFixed(1)}/시간` : `+${num(stats[`produce:${r.id}`] ?? 0)}/시간`, [many && `모든 성을 합쳐 ${num(all[r.id] ?? 0)}`, r.id === 'gold' && cost > 0 && `유지비로 생산 -${cost}%(성이 많고 첫 성에서 멀수록 늘고, 가진 금화는 줄지 않음)`].filter(Boolean).join(' · ')))}
      {row('people', '👥', '인구', people, room, `+${num(people >= room ? 0 : stats.popGrow ?? 0)}/시간`, workers(state, city.id) ? `인부 ${num(workers(state, city.id))}명 포함` : '')}
    </ul>
  );
}

/** 지을 수 있는 건물. 회색: 레벨이나 시대 같은 조건이 부족함, 붉은색: 자원만 부족함, 제 색: 지을 수 있음 */
function Build({ state, city, game, onPlace }: Props & { onPlace: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const race = state.factions[city.ownerId!]!.raceId, tasks = cityTasks(state, city.id, 'build'), full = tasks.length >= city.slots.build, held = stock(state, city);
  const list = CONTENT.buildings.filter(d => !onSite(CONTENT, d.id) && (d.many || !Object.values(city.buildings).some(b => b.defId === d.id)));
  const look = (d: BuildingDef) => !buildBlock(state, CONTENT, city, d.id) ? 'can' : full || d.levels[0]!.requires.some(r => !meets(state, CONTENT, city, r)) ? 'no' : 'poor';
  const def = open && open !== 'land' ? CONTENT.buildings.find(b => b.id === open) : undefined;
  return (
    <>
      <section className="queue"><Slots state={state} city={city} game={game} kind="build" used={tasks.length} /><Tasks state={state} tasks={tasks} game={game} /></section>
      <ul className="shelf">
        {list.map(d => {
          const s = look(d), cost = d.levels[0]!.cost;
          return (
            <li key={d.id}><button className={s} onClick={() => s === 'can' ? onPlace(d.id) : setOpen(d.id)}>
              <Pic src={art(d.id, race)} /><b>{d.name}</b>
              <small>{CONTENT.resources.filter(r => cost[r.id]).map(r => <span key={r.id} className={(held[r.id] ?? 0) < cost[r.id]! ? 'short' : ''}>{r.icon}{short(cost[r.id]!)}</span>)}</small>
              <small>{s === 'can' ? '지을 수 있음' : s === 'poor' ? '자원 부족' : full ? '건설 칸이 참' : '조건 부족'}</small>
            </button></li>
          );
        })}
      </ul>
      {landPrice(CONTENT, city) && <button onClick={() => setOpen('land')}>영지 넓히기</button>}
      <p><small>마을의 건물을 누르면 올리거나 옮길 수 있습니다. 제재소는 월드맵의 숲에 짓고, 석재는 월드맵의 채석장에서 캡니다.</small></p>
      {open === 'land' && <Sheet key="land" title="영지 넓히기" onClose={() => setOpen(null)}><Land state={state} city={city} game={game} onDone={() => setOpen(null)} /></Sheet>}
      {def && <Sheet key={def.id} title={def.name} onClose={() => setOpen(null)}><Building def={def} level={0} block={buildBlock(state, CONTENT, city, def.id)} state={state} city={city} game={game} cmd={() => onPlace(def.id)} /></Sheet>}
    </>
  );
}

/** 이 성의 병력과, 훈련소마다의 훈련 */
function Army({ state, city, game }: Props) {
  const camps = CONTENT.buildings.filter(b => CONTENT.units.some(u => u.buildingId === b.id)), ready = camps.filter(b => levelOf(city, b.id));
  const out = Object.values(state.armies).filter(a => a.ownerId === city.ownerId && a.homeId === city.id);
  const [camp, setCamp] = useState(ready[0]?.id), now = ready.find(b => b.id === camp) ?? ready[0];
  return (
    <>
      <Wall state={state} id={city.id} />
      <h3>성의 병력</h3>
      <Troops troops={city.troops} />
      {out.map(a => <div key={a.id}><h3>{state.heroes[a.heroId]!.name}의 부대 <small>{a.camped ? '들판에서 대기 중' : a.toId === a.homeId ? '돌아오는 중' : '파견 중'}</small></h3><Troops troops={a.troops} /></div>)}
      <h3>병원</h3>
      {levelOf(city, 'hospital') ? <Hospital state={state} city={city} game={game} /> : <p>건설 탭에서 병원을 지으면 쓰러진 병사의 {CONTENT.rules.woundShare * 100}%를 살려 치료할 수 있습니다.</p>}
      {ready.length > 1 && <div className="pick" role="group" aria-label="훈련소">{ready.map(b => <button key={b.id} aria-pressed={b === now} onClick={() => setCamp(b.id)}>{b.name}</button>)}</div>}
      {now ? <><h3>{now.name}</h3><Train key={now.id} state={state} city={city} game={game} buildingId={now.id} /></> : <p>건설 탭에서 보병 훈련소를 지으면 병력을 훈련할 수 있습니다.</p>}
    </>
  );
}
