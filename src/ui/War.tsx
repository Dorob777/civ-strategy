/* 전투 맛보기용 임시 화면. 정식 월드맵은 개발 5단계에서 만든다. 규칙은 모두 core에 있다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { Amounts } from '../core/content.ts';
import { cityTasks, headcount, heroStat, marchBlock, marchTime, trainBlock, troopCap, winChance, xpNeeded, type CityState, type GameState, type HeroState, type March, type Report } from '../core/sim.ts';
import { Confirm, duration, num, Sheet } from './parts.tsx';

const heroDef = (id: string) => CONTENT.heroes.find(h => h.id === id)!;
const role = (id: string) => CONTENT.roles.find(r => r.id === heroDef(id).roleId)!.name;
const troopText = (t: Amounts) => CONTENT.units.filter(u => t[u.id]).map(u => `${u.name} ${num(t[u.id]!)}`).join(', ') || '없음';

export function War({ state, game }: { state: GameState; game: Game }) {
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const me = state.playerFactionId;
  const map = CONTENT.scenarios.find(s => s.id === state.scenarioId)!.cities;
  const place = (id: string) => map.find(c => c.id === id)!;
  const armies = Object.values(state.armies).filter(a => a.ownerId === me);
  const reports = state.reports.filter(r => r.ownerId === me);
  const city = open ? state.cities[open]! : null;

  return (
    <>
      <div className="map">
        {map.map(c => {
          const s = state.cities[c.id]!, mine = s.ownerId === me;
          return (
            <button key={c.id} className={mine ? 'mine' : s.ownerId ? 'enemy' : ''} style={{ left: `${c.x}%`, top: `${c.y}%` }} onClick={() => setOpen(c.id)}>
              <span aria-hidden="true">🏰</span><b>{s.name}</b><small>{mine ? '내 성' : s.ownerId ? '적' : '중립'} · {num(headcount(s.troops))}명</small>
            </button>
          );
        })}
        {armies.map(a => {
          const p = Math.min(1, (state.tick - a.departAt) / (a.arriveAt - a.departAt)), from = place(a.fromCityId), to = place(a.toCityId);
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
                <span>{heroDef(a.heroId).name} → {state.cities[a.toCityId]!.name}<small>{troopText(a.troops)} · {duration(left)} 남음</small></span>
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
              <span><b className={r.won ? 'ready' : 'short'}>{r.won ? '승리' : '패배'}</b> {state.cities[r.cityId]!.name}
                <small>{duration(state.tick - r.tick)} 전 · {heroDef(r.heroId).name} 경험치 +{r.xp}{r.levels > 0 && ` · 레벨 ${r.levels} 상승`}</small></span>
              <button onClick={() => setReport(r)}>보기</button>
            </li>
          ))}
        </ul>
      </section>

      {city && !target && (
        <Sheet title={city.name} onClose={() => setOpen(null)}>
          {city.ownerId === me
            ? <><Garrison state={state} city={city} /><Train state={state} city={city} game={game} /></>
            : <><p>수비군: {troopText(city.troops)}. 성을 지키는 쪽은 방어가 {CONTENT.rules.cityDefense}% 높습니다.</p></>}
          <button className={city.ownerId === me ? '' : 'primary'} onClick={() => setTarget(city.id)}>{city.ownerId === me ? '이곳으로 병력 옮기기' : '이곳으로 출정'}</button>
        </Sheet>
      )}
      {target && (
        <Sheet title={`출정: ${state.cities[target]!.name}`} onClose={() => { setTarget(null); setOpen(null); }}>
          <Send state={state} game={game} toCityId={target} onDone={() => { setTarget(null); setOpen(null); }} />
        </Sheet>
      )}
      {report && <Sheet title={`${state.cities[report.cityId]!.name} 전투`} onClose={() => setReport(null)}><Battle r={report} /></Sheet>}
    </>
  );
}

function Hero({ hero }: { hero: HeroState }) {
  const def = heroDef(hero.id), max = hero.level >= CONTENT.rules.heroMaxLevel;
  const effects = ([['attack', '공격'], ['defense', '방어'], ['produce', '도시 생산']] as const).filter(([k]) => heroStat(CONTENT, hero, k)).map(([k, n]) => `${n} +${heroStat(CONTENT, hero, k)}%`);
  return (
    <span>{def.icon} <b>{def.name}</b> Lv.{hero.level} <small>{role(hero.id)} · 병력 한도 {num(troopCap(CONTENT, hero))}명 · {effects.join(' · ')}</small>
      <small>{max ? '최고 레벨' : `경험치 ${hero.xp}/${xpNeeded(CONTENT, hero.level)}`}</small></span>
  );
}

function Garrison({ state, city }: { state: GameState; city: CityState }) {
  const heroes = Object.values(state.heroes).filter(h => h.cityId === city.id);
  return (
    <div className="queue">
      <p>주둔군: {troopText(city.troops)}</p>
      <ul>{heroes.map(h => <li key={h.id}><Hero hero={h} /></li>)}</ul>
    </div>
  );
}

function Train({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [unitId, setUnitId] = useState(CONTENT.units[0]!.id);
  const [wanted, setWanted] = useState(20);
  const unit = CONTENT.units.find(u => u.id === unitId)!;
  const max = Math.floor(Math.min(unit.population ? city.population / unit.population : Infinity, ...Object.entries(unit.cost).map(([id, n]) => (city.resources[id] ?? 0) / n)));
  const count = Math.min(wanted, max);
  const block = trainBlock(state, CONTENT, city, unitId, count);
  const tasks = cityTasks(state, city.id, 'train');
  return (
    <div className="queue">
      <h3>훈련 {tasks.length}/{CONTENT.rules.trainQueue}</h3>
      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            <span>{CONTENT.units.find(u => u.id === t.unitId)!.name} {num(t.count)}명<small>{t.finishAt === null ? '순서 대기' : `${duration(t.finishAt - state.tick)} 남음`}</small></span>
            <Confirm label="취소" text={t.finishAt === null ? '자원과 인구를 모두 돌려받습니다. 취소할까요?' : `인구는 모두, 자원은 ${CONTENT.rules.refundStarted * 100}%만 돌려받습니다. 취소할까요?`} yes="훈련 취소" no="계속 훈련"
              onYes={() => { game.command({ type: 'cancelTask', taskId: t.id }); }} />
          </li>
        ))}
      </ul>
      <div className="pick" role="group" aria-label="병종">
        {CONTENT.units.map(u => <button key={u.id} aria-pressed={u.id === unitId} onClick={() => setUnitId(u.id)}>{u.icon} {u.name}</button>)}
      </div>
      <p><small>{unit.row === 'front' ? '앞줄: 튼튼해서 뒷줄을 지킵니다.' : '뒷줄: 공격이 강하지만 앞줄이 무너지면 약합니다.'} 공격 {unit.attack} · 체력 {unit.hp} · 방어 {unit.defense}%</small></p>
      <Amount label={unit.name} value={count} max={max} onChange={setWanted} />
      <p><small>{CONTENT.resources.filter(r => unit.cost[r.id]).map(r => `${r.name} ${num(unit.cost[r.id]! * count)}`).join(' · ')} · 인구 {num(unit.population * count)} · ⏱ {duration(unit.time * count)}</small></p>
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

function Send({ state, game, toCityId, onDone }: { state: GameState; game: Game; toCityId: string; onDone: () => void }) {
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && h.cityId !== null && h.cityId !== toCityId);
  const [heroId, setHeroId] = useState('');
  const [picked, setPicked] = useState<Amounts | null>(null);
  const [error, setError] = useState('');
  const hero = heroes.find(h => h.id === heroId) ?? heroes[0];
  if (!hero) return <p>보낼 수 있는 영웅이 없습니다. 출정에는 영웅 한 명이 필요합니다.</p>;
  const from = state.cities[hero.cityId!]!, cap = troopCap(CONTENT, hero);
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
  const m: March = { type: 'march', fromCityId: from.id, toCityId, heroId: hero.id, troops };
  const block = marchBlock(state, CONTENT, state.playerFactionId, m);
  const mine = state.cities[toCityId]!.ownerId === state.playerFactionId;
  const chance = block || mine ? null : winChance(state, CONTENT, m);
  return (
    <>
      <div className="queue"><ul>
        {heroes.map(h => (
          <li key={h.id} className="row"><Hero hero={h} /><button aria-pressed={h === hero} onClick={() => { setHeroId(h.id); setPicked(null); }}>{h === hero ? '선택됨' : '선택'}</button></li>
        ))}
      </ul></div>
      <p>{from.name}에서 출발 · 병력 {num(headcount(troops))}/{num(cap)}명</p>
      {CONTENT.units.map(u => <Amount key={u.id} label={`${u.icon} ${u.name}`} value={troops[u.id] ?? 0} max={from.troops[u.id] ?? 0} onChange={n => { setHeroId(hero.id); setPicked({ ...troops, [u.id]: n }); }} />)}
      {!block && <p>⏱ {duration(marchTime(state, CONTENT, m))}{chance !== null && <> · 예상 <b className={chance >= 0.8 ? 'ready' : chance < 0.3 ? 'short' : ''}>{chance >= 0.8 ? '유리' : chance < 0.3 ? '위험' : '접전'}</b></>}</p>}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command(m); if (r.ok) onDone(); else setError(r.reason); }}>{mine ? '병력 옮기기' : '출정하기'}</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Battle({ r }: { r: Report }) {
  const rounds: [number, number][] = [[headcount(r.sent), headcount(r.enemy)], ...r.rounds];
  const most = Math.max(1, ...rounds[0]!);
  return (
    <>
      <p><b className={r.won ? 'ready' : 'short'}>{r.won ? '승리. 성을 차지했습니다.' : '패배. 살아남은 병력이 돌아옵니다.'}</b></p>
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
      {r.won && <p>넘겨받은 자원: {CONTENT.resources.filter(x => r.loot[x.id]).map(x => `${x.name} ${num(r.loot[x.id]!)}`).join(', ') || '없음'}</p>}
    </>
  );
}
