import { useState, useSyncExternalStore } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { BuildingDef, Requirement } from '../core/content.ts';
import { buildBlock, buildTime, cityStats, cityTasks, meets, type CityState, type GameState } from '../core/sim.ts';
import { Ask, Confirm, duration, num, Sheet } from './parts.tsx';
import { War } from './War.tsx';

const ageName = (id: string) => CONTENT.ages.find(a => a.id === id)?.name ?? id;
const building = (id: string) => CONTENT.buildings.find(b => b.id === id)!;
const STATS: Record<string, [name: string, unit: string]> = { store: ['자원별 보관 한도', ''], popCap: ['인구 한도', ''], popGrow: ['인구 증가', '/시간'], buildSpeed: ['건설 속도', '%'] };
CONTENT.resources.forEach(r => { STATS[`produce:${r.id}`] = [`${r.name} 생산`, '/시간']; });
const requirement = (r: Requirement) =>
  r.type === 'building' ? `${building(r.id).name} Lv.${r.level}` : r.type === 'age' ? `${ageName(r.id)} 시대` : `인구 ${num(r.min)}`;

export function App({ game }: { game: Game }) {
  useSyncExternalStore(game.subscribe, game.version);
  const [cityId, setCityId] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [war, setWar] = useState(false);
  const [seen, setSeen] = useState(() => game.state?.reports[0]?.id);
  const s = game.state;
  if (!s) return <Broken game={game} />;
  const mine = Object.values(s.cities).filter(c => c.ownerId === s.playerFactionId);
  const last = s.reports[0]?.id;
  if (war && seen !== last) setSeen(last);
  const city = mine.find(c => c.id === cityId) ?? mine[0]!;

  return (
    <main>
      <header>
        <div className="title">
          {mine.length > 1
            ? <select aria-label="도시 선택" value={city.id} onChange={e => setCityId(e.target.value)}>{mine.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            : <h1>{city.name}</h1>}
          <span>{ageName(city.ageId)} 시대</span>
          <button onClick={() => setMenu(true)}>메뉴</button>
        </div>
        <Resources state={s} city={city} />
      </header>
      {game.saveFailed && <p className="alert" role="alert">저장하지 못했습니다. 아이폰의 저장 공간을 확인해 주세요. <button onClick={game.save}>다시 저장</button></p>}
      {game.notice && <p className="alert" role="status">{game.notice} <button onClick={game.dismiss}>확인</button></p>}
      {war ? <War state={s} game={game} /> : (
        <>
          <Queue state={s} city={city} game={game} />
          <ul className="town">
            {CONTENT.buildings.map(b => <li key={b.id}><Tile def={b} state={s} city={city} onOpen={() => setOpen(b.id)} /></li>)}
          </ul>
        </>
      )}
      <nav>
        <button aria-current={!war} onClick={() => setWar(false)}>🏘️ 도시</button>
        <button aria-current={war} onClick={() => setWar(true)}>⚔️ 전투{!war && seen !== last && <b className="ready"> 새 소식</b>}</button>
      </nav>
      {open && <Sheet title={building(open).name} onClose={() => setOpen(null)}><Building def={building(open)} state={s} city={city} game={game} onDone={() => setOpen(null)} /></Sheet>}
      {menu && <Sheet title="메뉴" onClose={() => setMenu(false)}><Menu game={game} city={city} onDone={() => setMenu(false)} /></Sheet>}
    </main>
  );
}

function Resources({ state, city }: { state: GameState; city: CityState }) {
  const stats = cityStats(state, CONTENT, city);
  const cap = stats.store ?? 0;
  const seen = CONTENT.resources.filter(r => meets(CONTENT, city, { type: 'age', id: r.ageId }) || (city.resources[r.id] ?? 0) > 0);
  return (
    <ul className="resources" aria-label={`자원. 종류마다 ${num(cap)}까지 보관`}>
      {seen.map(r => {
        const have = city.resources[r.id] ?? 0;
        return (
          <li key={r.id} className={have >= cap ? 'full' : ''}>
            <span aria-hidden="true">{r.icon}</span><small>{r.name}{have >= cap && ' 가득'}</small>
            <b>{num(have)}</b><small>+{num(stats[`produce:${r.id}`] ?? 0)}/시간</small>
          </li>
        );
      })}
      <li className={city.population >= (stats.popCap ?? 0) ? 'full' : ''}>
        <span aria-hidden="true">👥</span><small>인구</small><b>{num(city.population)}</b><small>최대 {num(stats.popCap ?? 0)}</small>
      </li>
    </ul>
  );
}

function Queue({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const tasks = cityTasks(state, city.id, 'build');
  return (
    <section className="queue">
      <h2>건설 {tasks.length}/{CONTENT.rules.buildQueue}</h2>
      {!tasks.length && <p>건물을 눌러 건설을 시작하세요.</p>}
      <ul>
        {tasks.map(t => {
          const active = t.finishAt !== null;
          const total = active ? t.finishAt! - t.startedAt! : 1;
          const left = active ? t.finishAt! - state.tick : 1;
          return (
            <li key={t.id}>
              <span>{building(t.buildingId).name} Lv.{t.level}<small>{active ? `${duration(left)} 남음` : '순서 대기'}</small></span>
              <Confirm label="취소" text={active ? `자원의 ${CONTENT.rules.refundStarted * 100}%만 돌려받습니다. 취소할까요?` : '자원을 모두 돌려받습니다. 취소할까요?'}
                yes="건설 취소" no="계속 건설" onYes={() => { game.command({ type: 'cancelTask', taskId: t.id }); }} />
              {active && <progress max={total} value={total - left} aria-label="건설 진행" />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Tile({ def, state, city, onOpen }: { def: BuildingDef; state: GameState; city: CityState; onOpen: () => void }) {
  const level = city.buildings[def.id] ?? 0;
  const task = cityTasks(state, city.id, 'build').find(t => t.buildingId === def.id);
  const next = def.levels[level];
  const block = buildBlock(state, CONTENT, city, def.id);
  const status = task ? (task.finishAt === null ? '대기 중' : '건설 중')
    : !next ? '최고 레벨'
    : !block ? (level ? '올리기 가능' : '짓기 가능')
    : !next.requires.every(r => meets(CONTENT, city, r)) ? '조건 부족'
    : CONTENT.resources.some(r => (city.resources[r.id] ?? 0) < (next.cost[r.id] ?? 0)) ? '자원 부족' : '대기열 가득';
  return (
    <button className={`tile${level ? '' : ' empty'}`} onClick={onOpen}>
      <span className="icon" aria-hidden="true">{def.icon}</span>
      <b>{def.name}</b>
      <small>{level ? `Lv.${level}` : '빈터'}</small>
      <small className={block ? '' : 'ready'}>{status}</small>
    </button>
  );
}

function Building({ def, state, city, game, onDone }: { def: BuildingDef; state: GameState; city: CityState; game: Game; onDone: () => void }) {
  const [error, setError] = useState('');
  const level = city.buildings[def.id] ?? 0;
  const now = def.levels[level - 1];
  const next = def.levels[level];
  const block = buildBlock(state, CONTENT, city, def.id);
  const stats = cityStats(state, CONTENT, city);
  /** 모자란 자원이 언제 모이는지 */
  const wait = (id: string, cost: number) => {
    const rate = stats[`produce:${id}`] ?? 0;
    if (cost > (stats.store ?? 0)) return '보관 한도 부족';
    return rate ? `약 ${duration(Math.ceil((cost - (city.resources[id] ?? 0)) / rate * 60) * 60)} 뒤` : '생산 건물 없음';
  };
  const value = (stat: string, n: number) => `${num(n)}${STATS[stat]?.[1] ?? ''}`;
  return (
    <>
      <p>{def.about}</p>
      <table>
        <thead><tr><th>효과</th><th>{level ? `Lv.${level}` : '지금'}</th>{next && <th>Lv.{level + 1}</th>}</tr></thead>
        <tbody>
          {(next ?? now)!.effects.map(e => {
            const before = now?.effects.find(x => x.stat === e.stat)?.value ?? 0;
            return (
              <tr key={e.stat}>
                <th>{STATS[e.stat]?.[0] ?? e.stat}</th>
                <td>{value(e.stat, before)}</td>
                {next && <td className={e.value > before ? 'ready' : ''}>{value(e.stat, e.value)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      {next && (
        <>
          <ul className="needs">
            {CONTENT.resources.filter(r => next.cost[r.id]).map(r => {
              const ok = (city.resources[r.id] ?? 0) >= next.cost[r.id]!;
              return <li key={r.id} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {r.name} {num(next.cost[r.id]!)}{!ok && <small> (보유 {num(city.resources[r.id] ?? 0)}, {wait(r.id, next.cost[r.id]!)})</small>}</li>;
            })}
            {next.requires.map(r => {
              const ok = meets(CONTENT, city, r);
              return <li key={requirement(r)} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {requirement(r)}</li>;
            })}
            <li>⏱ {duration(buildTime(state, CONTENT, city, next))}</li>
          </ul>
          <button className="primary" disabled={!!block} onClick={() => {
            const r = game.command({ type: 'build', cityId: city.id, buildingId: def.id });
            if (r.ok) onDone(); else setError(r.reason);
          }}>{level ? `Lv.${level + 1}로 올리기` : '짓기'}</button>
        </>
      )}
      <p className="short" role="status">{error || block}</p>
    </>
  );
}

function Menu({ game, city, onDone }: { game: Game; city: CityState; onDone: () => void }) {
  const [name, setName] = useState(city.name);
  const [message, setMessage] = useState('');
  return (
    <>
      <form onSubmit={e => {
        e.preventDefault();
        const r = game.command({ type: 'renameCity', cityId: city.id, name });
        setMessage(r.ok ? '이름을 바꿨습니다.' : r.reason);
      }}>
        <label htmlFor="city-name">도시 이름</label>
        <input id="city-name" value={name} onChange={e => setName(e.target.value)} />
        <button>바꾸기</button>
      </form>
      <h3>저장 백업</h3>
      <p>저장은 이 기기 안에만 있습니다. 앱을 지우거나 폰을 바꾸기 전에 파일로 내보내 두세요.</p>
      <button onClick={async () => setMessage(await share(game.exportSave()!))}>백업 내보내기</button>
      <Import game={game} onDone={onDone} />
      <h3>새 게임</h3>
      <NewGame game={game} label="처음부터 다시 시작" onDone={onDone} />
      <p role="status">{message}</p>
    </>
  );
}

/** 아이폰에서는 공유 창으로 '파일에 저장'하고, 공유할 수 없는 곳에서는 내려받는다 */
async function share(text: string): Promise<string> {
  const d = new Date();
  const day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const file = new File([text], `civ-backup-${day}.txt`, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return '백업을 내보냈습니다.'; }
    catch (e) { return (e as Error).name === 'AbortError' ? '내보내기를 취소했습니다.' : '내보내지 못했습니다. 다시 시도해 주세요.'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  return '백업 파일을 내려받았습니다.';
}

function Import({ game, onDone }: { game: Game; onDone?: () => void }) {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState('');
  return (
    <>
      <label className="button">백업 불러오기
        <input type="file" onChange={async e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          setText(null);
          setError('');
          if (file) try { setText(await file.text()); } catch { setError('파일을 읽지 못했습니다.'); }
        }} />
      </label>
      {text !== null && (
        <Ask text="지금 진행을 백업의 내용으로 바꿉니다. 불러올까요?" yes="불러오기" no="그만두기" onNo={() => setText(null)} onYes={() => {
          const r = game.importSave(text);
          setText(null);
          if (r.ok) onDone?.(); else setError(r.reason);
        }} />
      )}
      {error && <p className="short" role="alert">{error}</p>}
    </>
  );
}

function NewGame({ game, label, onDone }: { game: Game; label: string; onDone?: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Confirm label={label} text="지금까지의 진행이 사라집니다. 새로 시작할까요?" yes="새로 시작" no="그만두기"
        onYes={() => { if (game.restart()) onDone?.(); else setFailed(true); }} />
      {failed && <p className="short" role="alert">기존 저장을 따로 보관하지 못해 시작하지 않았습니다. 저장 공간을 확인해 주세요.</p>}
    </>
  );
}

function Broken({ game }: { game: Game }) {
  return (
    <main>
      <h1>저장을 열지 못했습니다</h1>
      <p>{game.error}</p>
      <p>기존 저장은 지우지 않았습니다. 게임을 완전히 닫았다가 다시 열어 보세요. 백업이 있으면 불러올 수 있습니다.</p>
      <Import game={game} />
      <NewGame game={game} label="새 게임으로 시작" />
    </main>
  );
}
