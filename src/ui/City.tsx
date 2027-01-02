/* 도시 화면: 화면을 채운 마을 위에 다섯 탭(재정, 건설, 영웅, 병력, 연구)이 뜬다 */
import { useState, type ReactNode } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { BuildingDef } from '../core/content.ts';
import { buildBlock, cityAge, citySites, cityStats, cityTasks, lanesOf, levelOf, meets, openPlots, siteKind, stock, upgradeBlock, upkeep, type CityState, type GameState } from '../core/sim.ts';
import { Governor, Mood } from './Care.tsx';
import { Roster } from './Heroes.tsx';
import { art, duration, Icon, Needs, num, Pic, Sheet, short, Slots, Tasks, Troops, Wall } from './parts.tsx';
import { canAdvance, Progress } from './Progress.tsx';
import { Hospital, Train } from './Train.tsx';
import { Building, Village } from './Village.tsx';
import { heroDoing } from './World.tsx';

type Props = { state: GameState; city: CityState; game: Game };
const TABS = [['money', '💰', '재정'], ['build', '🔨', '건설'], ['heroes', '🛡️', '영웅'], ['troops', '⚔️', '병력'], ['study', '📜', '연구']] as const;

export function City({ state, city, game }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number][0] | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const page = (title: string, low: boolean, children: ReactNode) => <section className={`page${low ? ' low' : ''}`} aria-label={title}><div className="title"><h2>{title}</h2><button aria-label={`${title} 닫기`} onClick={() => setTab(null)}>✕</button></div>{children}</section>;
  return (
    <>
      <Village state={state} city={city} game={game} focus={focus} />
        {tab === 'money' && page('재정', true, <><Money state={state} city={city} /><Mood state={state} city={city} game={game} /><Governor state={state} city={city} game={game} /></>)}
        {tab === 'build' && page('건설', false, <Build state={state} city={city} game={game} onBuilt={() => { setTab(null); setFocus(Object.keys(city.buildings).at(-1)!); }} />)}
        {tab === 'heroes' && page('영웅', false, <Roster state={state} city={city} game={game} />)}
        {tab === 'troops' && page('병력', false, <Army state={state} city={city} game={game} />)}
        {tab === 'study' && page('연구', false, <Progress state={state} city={city} game={game} />)}
        <nav>{TABS.map(([id, icon, name]) => <button key={id} aria-current={tab === id} onClick={() => setTab(tab === id ? null : id)}><span aria-hidden="true">{icon}</span>{name}{id === 'study' && canAdvance(state, city) && <i aria-label="시대 발전 가능" />}</button>)}</nav>
    </>
  );
}

/** 자원마다 창고 최대량, 가진 양, 시간당 수급량. 막대의 전체 길이가 최대량이다 */
function Money({ state, city }: { state: GameState; city: CityState }) {
  const stats = cityStats(state, CONTENT, city), cap = stats.store ?? 0, all = stock(state, city), many = Object.values(state.cities).filter(c => c.ownerId === city.ownerId).length > 1;
  const made = (id: string) => CONTENT.recipes.some(r => r.id === id);
  const cost = upkeep(state, CONTENT, city), people = city.population, room = stats.popCap ?? 0;
  const fields = (id: string) => citySites(state, city.id).filter(x => siteKind(state, CONTENT, x.id).resourceId === id);
  const row = (id: string, icon: ReactNode, name: string, have: number, max: number | null, rate: string, note = '') => (
    <li key={id}>
      <span>{icon} {name}</span><span><b>{num(have)}</b>{max !== null && <small> / {num(max)}</small>}</span><span className="ready">{rate}</span>
      {max !== null ? <div className={`bar${have >= max ? ' full' : ''}`} role="img" aria-label={`최대량의 ${Math.floor(have / Math.max(1, max) * 100)}%`}><i style={{ width: `${Math.min(100, have / Math.max(1, max) * 100)}%` }} /><b>{Math.floor(have / Math.max(1, max) * 100)}%</b></div> : <small className="wide">보관 한도 없음</small>}
      {note && <small className="wide">{note}</small>}
    </li>
  );
  return (
    <ul className="money">
      {CONTENT.resources.filter(r => (!made(r.id) || levelOf(city, 'mill') > 0) && meets(state, CONTENT, city, { type: 'age', id: r.ageId }) || (all[r.id] ?? 0) > 0).map(r =>
        row(r.id, <Icon of={r} />, r.name, city.resources[r.id] ?? 0, r.unlimited ? null : cap, made(r.id) ? '가공소' : r.id === 'ore' ? `약 ${(stats['find:ore'] ?? 0).toFixed(1)}/시간` : `+${num(stats[`produce:${r.id}`] ?? 0)}/시간`, [many && `모든 성을 합쳐 ${num(all[r.id] ?? 0)}`, fields(r.id).length > 0 && `월드맵의 ${siteKind(state, CONTENT, fields(r.id)[0]!.id).name} ${fields(r.id).length}곳에서 캐는 양 포함`, r.id === 'gold' && cost > 0 && `유지비로 생산 -${cost}%(성이 많고 첫 성에서 멀수록 늘고, 가진 금화는 줄지 않음)`].filter(Boolean).join(' · ')))}
      {row('people', '👥', '인구', people, room, `+${num(people >= room ? 0 : stats.popGrow ?? 0)}/시간`)}
    </ul>
  );
}

/** 중앙성의 지금 레벨과, 다음 레벨로 올리는 조건 */
function Town({ state, city, game }: Props) {
  const [at, b] = Object.entries(city.buildings).find(([, b]) => b.defId === 'town')!, def = CONTENT.buildings.find(d => d.id === 'town')!, next = def.levels[b.level];
  const task = cityTasks(state, city.id, 'build').find(t => t.at === at), block = upgradeBlock(state, CONTENT, city, at);
  return (
    <section className="town">
      <div><Pic src={art('town', city.raceId, cityAge(state, CONTENT, city).id)} /><p><b>{def.name} Lv.{b.level}</b><br /><small>레벨을 올리면 다른 건물을 더 높이 올리고 더 많이 지을 수 있습니다.</small></p></div>
      {task ? <p className="can">Lv.{task.level}로 올리는 중 · {task.finishAt === null ? '순서 대기' : `${duration(task.finishAt - state.tick)} 남음`}</p> : next ? <>
        <h3>Lv.{b.level + 1}로 올리는 조건</h3>
        <Needs state={state} city={city} step={next} kind="build" />
        <button className="primary" disabled={!!block} onClick={() => game.command({ type: 'upgrade', cityId: city.id, at })}>Lv.{b.level + 1}로 올리기</button>
        {block && <p className="short" role="status">{block}</p>}
      </> : <p>최고 레벨입니다.</p>}
    </section>
  );
}

/** 지은 건물 모두와 새로 지을 수 있는 건물. 회색: 레벨이나 시대 같은 조건이 부족함, 붉은색: 자원만 부족함, 제 색: 바로 할 수 있음 */
function Build({ state, city, game, onBuilt }: Props & { onBuilt: () => void }) {
  const [open, setOpen] = useState<string | null>(null), [at, setAt] = useState<string | null>(null);
  const race = city.raceId, tasks = cityTasks(state, city.id, 'build'), full = tasks.length >= lanesOf(state, CONTENT, city, 'build'), held = stock(state, city);
  const list = CONTENT.buildings.filter(d => d.plots.length > 1 || !Object.values(city.buildings).some(b => b.defId === d.id));
  const look = (d: BuildingDef, level: number, block: string | null) => !block ? 'can' : full || !d.levels[level] || d.levels[level].requires.some(r => !meets(state, CONTENT, city, r)) ? 'no' : 'poor';
  const card = (key: string, d: BuildingDef, level: number, look: string, note: string, onClick: () => void) => {
    const cost = d.levels[level]?.cost ?? {};
    return (
      <li key={key}><button className={look} onClick={onClick}>
        <Pic src={art(d.id, race, cityAge(state, CONTENT, city).id)} /><b>{d.name}{level > 0 && ` Lv.${level}`}</b>
        <small>{CONTENT.resources.filter(r => cost[r.id]).map(r => <span key={r.id} className={(held[r.id] ?? 0) < cost[r.id]! ? 'short' : ''}><Icon of={r} />{short(cost[r.id]!)}</span>)}</small>
        <small>{note}</small>
      </button></li>
    );
  };
  // 중앙성은 맨 위에 따로 있다
  const built = CONTENT.buildings.filter(d => d.id !== 'town').flatMap(d => Object.entries(city.buildings).filter(([, b]) => b.defId === d.id).sort((a, b) => b[1].level - a[1].level).map(([at, b]) => ({ at, d, level: b.level })));
  const picked = built.find(b => b.at === at);
  const def = CONTENT.buildings.find(b => b.id === open);
  const cmd = (id: string) => ({ type: 'build', cityId: city.id, buildingId: id, plot: openPlots(CONTENT, city, id)[0] ?? 0 }) as const;
  return (
    <>
      <Town state={state} city={city} game={game} />
      <section className="queue"><Slots state={state} city={city} game={game} kind="build" used={tasks.length} /><Tasks state={state} tasks={tasks} game={game} /></section>
      <h3>건물 올리기</h3>
      <ul className="shelf">
        {built.map(({ at, d, level }) => {
          const task = tasks.find(t => t.at === at), s = look(d, level, upgradeBlock(state, CONTENT, city, at));
          return card(at, d, level, task ? 'can' : s, task ? task.finishAt === null ? '순서 대기' : `${duration(task.finishAt - state.tick)} 남음` : !d.levels[level] ? '최고 레벨' : s === 'can' ? '올릴 수 있음' : s === 'poor' ? '자원 부족' : full ? '건설 칸이 참' : '조건 부족', () => setAt(at));
        })}
      </ul>
      <h3>새로 짓기</h3>
      <ul className="shelf">
        {list.map(d => {
          const room = openPlots(CONTENT, city, d.id).length, s = room ? look(d, 0, buildBlock(state, CONTENT, city, d.id)) : 'no';
          return card(d.id, d, 0, s, s === 'can' ? '지을 수 있음' : s === 'poor' ? '자원 부족' : full ? '건설 칸이 참' : room ? '조건 부족' : '빈자리 없음', () => s === 'can' && game.command(cmd(d.id)).ok ? onBuilt() : setOpen(d.id));
        })}
      </ul>
      <p><small>새로 지을 건물을 누르면 마을의 정해진 자리에 바로 짓습니다. 마을에서 빈자리를 눌러 지어도 됩니다. 석재와 더 많은 목재는 월드맵의 광산과 숲을 차지해 얻습니다.</small></p>
      {def && <Sheet key={def.id} title={def.name} onClose={() => setOpen(null)}><Building def={def} level={0} block={buildBlock(state, CONTENT, city, def.id)} state={state} city={city} game={game} cmd={cmd(def.id)} onDone={onBuilt} /></Sheet>}
      {picked && <Sheet key={picked.at} title={`${picked.d.name} Lv.${picked.level}`} onClose={() => setAt(null)}><Building def={picked.d} level={picked.level} block={upgradeBlock(state, CONTENT, city, picked.at)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: picked.at }} onDone={() => setAt(null)} /></Sheet>}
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
      <Troops troops={city.troops} race={city.raceId} />
      {out.map(a => <div key={a.id}><h3>{state.heroes[a.heroId]!.name}의 부대 <small>{a.camped ? heroDoing(state, state.heroes[a.heroId]!) : a.toId === a.homeId ? '돌아오는 중' : '파견 중'}</small></h3><Troops troops={a.troops} race={city.raceId} /></div>)}
      <h3>병원</h3>
      {levelOf(city, 'hospital') ? <Hospital state={state} city={city} game={game} /> : <p>건설 탭에서 병원을 지으면 쓰러진 병사의 {CONTENT.rules.woundShare * 100}%를 살려 치료할 수 있습니다.</p>}
      {ready.length > 1 && <div className="pick" role="group" aria-label="훈련소">{ready.map(b => <button key={b.id} aria-pressed={b === now} onClick={() => setCamp(b.id)}>{b.name}</button>)}</div>}
      {now ? <><h3>{now.name}</h3><Train key={now.id} state={state} city={city} game={game} buildingId={now.id} /></> : <p>건설 탭에서 보병 훈련소를 지으면 병력을 훈련할 수 있습니다.</p>}
    </>
  );
}
