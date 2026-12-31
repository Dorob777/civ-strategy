/* 월드맵 화면: 성과 자원지, 행군, 전투 기록, 훈련. 적의 움직임과 정찰은 개발 5단계에서 더한다. 규칙은 모두 core에 있다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { Amounts } from '../core/content.ts';
import { cityTasks, headcount, heroStat, marchBlock, marchTime, meets, ownerOf, placeName, siteDef, siteKind, taskTime, trainBlock, troopCap, upgradeBlock, winChance, xpNeeded, type CityState, type GameState, type HeroState, type March, type Report, type SiteState } from '../core/sim.ts';
import { building, duration, num, Pic, Sheet, statName, statValue, Tasks } from './parts.tsx';
import { Building } from './Village.tsx';

const heroDef = (id: string) => CONTENT.heroes.find(h => h.id === id)!;
const role = (id: string) => CONTENT.roles.find(r => r.id === heroDef(id).roleId)!.name;
const troopText = (t: Amounts) => CONTENT.units.filter(u => t[u.id]).map(u => `${u.name} ${num(t[u.id]!)}`).join(', ') || '없음';

export function War({ state, game }: { state: GameState; game: Game }) {
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const me = state.playerFactionId;
  const { cities, sites } = CONTENT.scenarios.find(s => s.id === state.scenarioId)!, map = [...sites, ...cities];
  const place = (id: string) => map.find(c => c.id === id)!;
  const armies = Object.values(state.armies).filter(a => a.ownerId === me);
  const reports = state.reports.filter(r => r.ownerId === me);
  const city = open ? state.cities[open] : undefined, site = open ? state.sites[open] : undefined;

  return (
    <>
      <div className="map">
        {map.map(c => {
          const s = state.cities[c.id], x = state.sites[c.id], owner = ownerOf(state, c.id), mine = owner === me;
          const art = x ? siteKind(state, CONTENT, c.id).id === 'forest' && x.level ? 'lumber' : siteKind(state, CONTENT, c.id).id : 'castle';
          const guards = headcount((s ?? x)!.troops);
          const about = !x || !mine ? `${mine ? '내 성' : owner ? '적' : '중립'} · ${num(guards)}명` : siteKind(state, CONTENT, c.id).buildingId ? (x.level ? `내 제재소 Lv.${x.level}` : '제재소 터') : `인부 ${num(x.workers)}명`;
          return (
            <button key={c.id} className={mine ? 'mine' : owner ? 'enemy' : ''} style={{ left: `${c.x}%`, top: `${c.y}%` }} onClick={() => setOpen(c.id)}>
              <Pic id={art} /><b>{placeName(state, CONTENT, c.id)}</b><small>{about}</small>
            </button>
          );
        })}
        {armies.map(a => {
          const p = Math.min(1, (state.tick - a.departAt) / (a.arriveAt - a.departAt)), from = place(a.fromId), to = place(a.toId);
          return <i key={a.id} aria-hidden="true" style={{ left: `${from.x + (to.x - from.x) * p}%`, top: `${from.y + (to.y - from.y) * p}%` }}>🚩</i>;
        })}
      </div>

      <section className="queue">
        <h2>행군</h2>
        {!armies.length && <p>성을 눌러 병력을 훈련하거나 출정하세요.</p>}
        <ul>
          {armies.map(a => {
            const total = a.arriveAt - a.departAt, left = a.arriveAt - state.tick;
            return (
              <li key={a.id}>
                <span>{heroDef(a.heroId).name} → {placeName(state, CONTENT, a.toId)}<small>{troopText(a.troops)} · {duration(left)} 남음</small></span>
                <progress max={total} value={total - left} aria-label="행군 진행" />
              </li>
            );
          })}
        </ul>
        <p><small>앱을 닫으면 행군과 전투는 멈췄다가, 다시 열면 이어집니다.</small></p>
      </section>

      <section className="queue">
        <h2>전투 기록</h2>
        {!reports.length && <p>아직 전투가 없습니다.</p>}
        <ul>
          {reports.map(r => (
            <li key={r.id}>
              <span><b className={r.won ? 'ready' : 'short'}>{r.won ? '승리' : '패배'}</b> {placeName(state, CONTENT, r.placeId)}
                <small>{duration(state.tick - r.tick)} 전 · {heroDef(r.heroId).name} 경험치 +{r.xp}{r.levels > 0 && ` · 레벨 ${r.levels} 상승`}</small></span>
              <button onClick={() => setReport(r)}>보기</button>
            </li>
          ))}
        </ul>
      </section>

      {site && !target && (
        <Sheet title={placeName(state, CONTENT, site.id)} onClose={() => setOpen(null)}>
          <Site state={state} site={site} game={game} onGo={() => setTarget(site.id)} onDone={() => setOpen(null)} />
        </Sheet>
      )}
      {city && !target && (
        <Sheet title={city.name} onClose={() => setOpen(null)}>
          {city.ownerId === me
            ? <><Garrison state={state} city={city} /><Train state={state} city={city} game={game} /></>
            : <><p>수비군: {troopText(city.troops)}. 성을 지키는 쪽은 방어가 {CONTENT.rules.cityDefense}% 높습니다.</p></>}
          <button className={city.ownerId === me ? '' : 'primary'} onClick={() => setTarget(city.id)}>{city.ownerId === me ? '이곳으로 병력 옮기기' : '이곳으로 출정'}</button>
        </Sheet>
      )}
      {target && (
        <Sheet title={`출정: ${placeName(state, CONTENT, target)}`} onClose={() => { setTarget(null); setOpen(null); }}>
          <Send state={state} game={game} toId={target} onDone={() => { setTarget(null); setOpen(null); }} />
        </Sheet>
      )}
      {report && <Sheet title={`${placeName(state, CONTENT, report.placeId)} 전투`} onClose={() => setReport(null)}><Battle state={state} r={report} /></Sheet>}
    </>
  );
}

function Site({ state, site, game, onGo, onDone }: { state: GameState; site: SiteState; game: Game; onGo: () => void; onDone: () => void }) {
  const def = siteDef(state, CONTENT, site.id), kind = siteKind(state, CONTENT, site.id);
  const mine = ownerOf(state, site.id) === state.playerFactionId, city = mine ? state.cities[site.cityId!]! : null;
  const [wanted, setWanted] = useState(site.workers);
  const resource = CONTENT.resources.find(r => r.id === kind.resourceId)!;
  if (!city) return (
    <>
      <p>{kind.buildingId ? `차지하면 ${building(kind.buildingId).name}를 지어 ${resource.name}를 얻을 수 있습니다.` : `차지한 뒤 인부를 ${num(def.maxWorkers)}명까지 넣으면 한 명이 시간당 ${resource.name} ${kind.perWorker}을 캡니다.`}{site.level > 0 && ` 빼앗으면 지금 있는 ${building(kind.buildingId!).name}는 무너져 다시 지어야 합니다.`}</p>
      <p>수비군: {troopText(site.troops)}</p>
      <button className="primary" onClick={onGo}>이곳으로 출정</button>
    </>
  );
  if (kind.buildingId) return <><p><small>{city.name}에서 짓고, {resource.name}도 {city.name}이 받습니다.</small></p><Building def={building(kind.buildingId)} level={site.level} block={upgradeBlock(state, CONTENT, city, site.id)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: site.id }} onDone={onDone} /></>;
  const max = Math.min(def.maxWorkers, site.workers + city.population), count = Math.min(wanted, max);
  return (
    <>
      <p>{city.name}의 주민이 {resource.name}를 캡니다. 인부는 인구 한도에 들어가고, 빼면 바로 돌아옵니다.</p>
      <Amount label={`인부 (최대 ${num(def.maxWorkers)}명)`} value={count} max={max} onChange={setWanted} />
      <p>{statName(`produce:${resource.id}`)} <b className="ready">{statValue(`produce:${resource.id}`, count * kind.perWorker!)}</b> <small>종족, 연구, 영웅의 효과는 따로 더해집니다.</small></p>
      <button className="primary" disabled={count === site.workers} onClick={() => { if (game.command({ type: 'workers', cityId: city.id, siteId: site.id, count }).ok) onDone(); }}>인부 {num(count)}명으로 맞추기</button>
    </>
  );
}

function Hero({ state, hero }: { state: GameState; hero: HeroState }) {
  const def = heroDef(hero.id), max = hero.level >= CONTENT.rules.heroMaxLevel;
  const effects = ([['attack', '공격'], ['defense', '방어'], ['produce', '도시 생산']] as const).filter(([k]) => heroStat(CONTENT, hero, k)).map(([k, n]) => `${n} +${heroStat(CONTENT, hero, k)}%`);
  return (
    <span>{def.icon} <b>{def.name}</b> Lv.{hero.level} <small>{role(hero.id)} · 병력 한도 {num(troopCap(state, CONTENT, hero))}명 · {effects.join(' · ')}</small>
      <small>{max ? '최고 레벨' : `경험치 ${hero.xp}/${xpNeeded(CONTENT, hero.level)}`}</small></span>
  );
}

function Garrison({ state, city }: { state: GameState; city: CityState }) {
  const heroes = Object.values(state.heroes).filter(h => h.cityId === city.id);
  return (
    <div className="queue">
      <p>주둔군: {troopText(city.troops)}</p>
      <ul>{heroes.map(h => <li key={h.id}><Hero state={state} hero={h} /></li>)}</ul>
    </div>
  );
}

function Train({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const units = CONTENT.units.filter(u => meets(state, CONTENT, city, { type: 'age', id: u.ageId }));
  const [unitId, setUnitId] = useState(units[0]!.id);
  const [wanted, setWanted] = useState(20);
  const unit = CONTENT.units.find(u => u.id === unitId)!;
  const max = Math.floor(Math.min(unit.population ? city.population / unit.population : Infinity, ...Object.entries(unit.cost).map(([id, n]) => (city.resources[id] ?? 0) / n)));
  const count = Math.min(wanted, max);
  const block = trainBlock(state, CONTENT, city, unitId, count);
  const tasks = cityTasks(state, city.id, 'train');
  return (
    <div className="queue">
      <h3>훈련 {tasks.length}/{CONTENT.rules.trainQueue}</h3>
      <Tasks state={state} tasks={tasks} game={game} />
      <div className="pick" role="group" aria-label="병종">
        {units.map(u => <button key={u.id} aria-pressed={u.id === unitId} onClick={() => setUnitId(u.id)}>{u.icon} {u.name}</button>)}
      </div>
      <p><small>{unit.row === 'front' ? '앞줄: 튼튼해서 뒷줄을 지킵니다.' : '뒷줄: 공격이 강하지만 앞줄이 무너지면 약합니다.'} 공격 {unit.attack} · 체력 {unit.hp} · 방어 {unit.defense}%</small></p>
      <Amount label={unit.name} value={count} max={max} onChange={setWanted} />
      <p><small>{CONTENT.resources.filter(r => unit.cost[r.id]).map(r => `${r.name} ${num(unit.cost[r.id]! * count)}`).join(' · ')} · 인구 {num(unit.population * count)} · ⏱ {duration(taskTime(state, CONTENT, city, 'train', unit.time * count))}</small></p>
      <button className="primary" disabled={!!block} onClick={() => game.command({ type: 'train', cityId: city.id, unitId, count })}>훈련하기</button>
      {block && <p className="short" role="status">{block}</p>}
    </div>
  );
}

function Amount({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="amount">
      <span>{label}</span><b>{num(value)}/{num(max)}</b>
      <input type="range" min={0} max={max} value={value} disabled={!max} onChange={e => onChange(Number(e.target.value))} />
    </label>
  );
}

function Send({ state, game, toId, onDone }: { state: GameState; game: Game; toId: string; onDone: () => void }) {
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && h.cityId !== null && h.cityId !== toId);
  const [heroId, setHeroId] = useState('');
  const [picked, setPicked] = useState<Amounts | null>(null);
  const [error, setError] = useState('');
  const hero = heroes.find(h => h.id === heroId) ?? heroes[0];
  if (!hero) return <p>보낼 수 있는 영웅이 없습니다. 출정에는 영웅 한 명이 필요합니다.</p>;
  const from = state.cities[hero.cityId!]!, cap = troopCap(state, CONTENT, hero);
  // 처음에는 한도 안에서 병종을 고르게 나눠 담는다
  const start = () => {
    const t: Amounts = Object.fromEntries(CONTENT.units.map(u => [u.id, 0]));
    for (let left = cap, more = true; left > 0 && more;) {
      more = false;
      for (const u of CONTENT.units) if (left > 0 && t[u.id]! < (from.troops[u.id] ?? 0)) { t[u.id]!++; left--; more = true; }
    }
    return t;
  };
  const troops = picked ?? start();
  const m: March = { type: 'march', fromCityId: from.id, toId, heroId: hero.id, troops };
  const block = marchBlock(state, CONTENT, state.playerFactionId, m);
  const mine = ownerOf(state, toId) === state.playerFactionId;
  const chance = block || mine ? null : winChance(state, CONTENT, m);
  return (
    <>
      <div className="queue"><ul>
        {heroes.map(h => (
          <li key={h.id} className="row"><Hero state={state} hero={h} /><button aria-pressed={h === hero} onClick={() => { setHeroId(h.id); setPicked(null); }}>{h === hero ? '선택됨' : '선택'}</button></li>
        ))}
      </ul></div>
      <p>{from.name}에서 출발 · 병력 {num(headcount(troops))}/{num(cap)}명</p>
      {CONTENT.units.filter(u => from.troops[u.id]).map(u => <Amount key={u.id} label={`${u.icon} ${u.name}`} value={troops[u.id] ?? 0} max={from.troops[u.id] ?? 0} onChange={n => { setHeroId(hero.id); setPicked({ ...troops, [u.id]: n }); }} />)}
      {!block && <p>⏱ {duration(marchTime(state, CONTENT, m))}{chance !== null && <> · 예상 <b className={chance >= 0.8 ? 'ready' : chance < 0.3 ? 'short' : ''}>{chance >= 0.8 ? '유리' : chance < 0.3 ? '위험' : '접전'}</b></>}</p>}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command(m); if (r.ok) onDone(); else setError(r.reason); }}>{mine ? '병력 옮기기' : '출정하기'}</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Battle({ state, r }: { state: GameState; r: Report }) {
  const city = r.placeId in state.cities;
  const rounds: [number, number][] = [[headcount(r.sent), headcount(r.enemy)], ...r.rounds];
  const most = Math.max(1, ...rounds[0]!);
  return (
    <>
      <p><b className={r.won ? 'ready' : 'short'}>{r.won ? city ? '승리. 성을 차지했습니다.' : '승리. 이곳을 차지했습니다. 부대는 돌아옵니다.' : '패배. 살아남은 병력이 돌아옵니다.'}</b></p>
      <table>
        <thead><tr><th>병력</th><th>싸우기 전</th><th>남은 병력</th></tr></thead>
        <tbody>
          <tr><th>우리</th><td>{troopText(r.sent)}</td><td>{troopText(r.left)}</td></tr>
          <tr><th>상대</th><td>{troopText(r.enemy)}</td><td>{troopText(r.enemyLeft)}</td></tr>
        </tbody>
      </table>
      <ol className="rounds" aria-label="라운드마다 남은 병력. 왼쪽이 우리, 오른쪽이 상대">
        {rounds.map(([a, d], i) => <li key={i}><span>{a}</span><i style={{ width: `${a / most * 100}%` }} /><i style={{ width: `${d / most * 100}%` }} /><span>{d}</span></li>)}
      </ol>
      <p>{heroDef(r.heroId).name} 경험치 +{r.xp}{r.levels > 0 && `, 레벨 ${r.levels} 상승. 이끌 수 있는 병력이 늘었습니다.`}</p>
      {r.won && city && <p>넘겨받은 자원: {CONTENT.resources.filter(x => r.loot[x.id]).map(x => `${x.name} ${num(r.loot[x.id]!)}`).join(', ') || '없음'}</p>}
    </>
  );
}
