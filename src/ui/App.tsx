import { useState, useSyncExternalStore } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { cityAge, cityStats, meets, stock, workers, type CityState, type GameState, type Report } from '../core/sim.ts';
import { ageName, art, Ask, effectText, num, Pic, Sheet, sunText } from './parts.tsx';
import { canAdvance, Progress } from './Progress.tsx';
import { Word } from './Diplomacy.tsx';
import { Scene } from './Scene.tsx';
import { Village } from './Village.tsx';
import { War } from './War.tsx';
import { noteLevels } from './World.tsx';

export function App({ game }: { game: Game }) {
  useSyncExternalStore(game.subscribe, game.version);
  const [cityId, setCityId] = useState('');
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState<'town' | 'progress' | 'war'>('town');
  const [seen, setSeen] = useState(() => game.state?.reports[0]?.id);
  const [scene, setScene] = useState<Report | null>(null);
  const [played, setPlayed] = useState(() => game.state?.reports[0]?.id);
  const s = game.state;
  useState(() => { if (s) noteLevels(s); });
  if (!s) return game.error ? <Broken game={game} /> : <main><h1>어느 종족으로 시작할까요?</h1><p>종족마다 잘하는 것이 다릅니다. 시작한 뒤에는 바꿀 수 없습니다.</p><Races onPick={id => game.restart(id)} /></main>;
  const mine = Object.values(s.cities).filter(c => c.ownerId === s.playerFactionId);
  const last = s.reports[0]?.id;
  const war = tab === 'war';
  // 보고 있는 동안 끝난 전투는 바로 장면으로 보여 준다. 꺼 둔 동안의 전투는 기록에서 볼 수 있다
  if (played !== last) { setPlayed(last); if (last && s.tick - s.reports[0]!.tick < 5 && !scene) setScene(s.reports[0]!); }
  if (war && seen !== last) setSeen(last);
  const city = mine.find(c => c.id === cityId) ?? mine[0]!;

  return (
    <main>
      <header>
        <div className="title">
          {mine.length > 1
            ? <select aria-label="도시 선택" value={city.id} onChange={e => setCityId(e.target.value)}>{mine.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            : <h1>{city.name}</h1>}
          <span>{ageName(cityAge(s, CONTENT, city).id)}</span>
          <button onClick={() => setMenu(true)}>메뉴</button>
        </div>
        <Resources state={s} city={city} />
      </header>
      {game.saveFailed && <p className="alert" role="alert">저장하지 못했습니다. 아이폰의 저장 공간을 확인해 주세요. <button onClick={game.save}>다시 저장</button></p>}
      {game.notice && <p className="alert" role="status">{game.notice} <button onClick={game.dismiss}>확인</button></p>}
      {war ? <War state={s} game={game} busy={!!scene} onScene={setScene} /> : tab === 'progress' ? <Progress key={city.id} state={s} city={city} game={game} /> : (
        <Village key={city.id} state={s} city={city} game={game} />
      )}
      <nav>
        <button aria-current={tab === 'town'} onClick={() => setTab('town')}>🏘️ 도시</button>
        <button aria-current={tab === 'progress'} onClick={() => setTab('progress')}>📜 연구{tab !== 'progress' && canAdvance(s, city) && <b className="ready"> 발전!</b>}</button>
        <button aria-current={war} onClick={() => setTab('war')}>🗺️ 월드맵{!war && last && seen !== last && <b className="ready"> 새 소식</b>}</button>
      </nav>
      {scene ? <Scene key={scene.id} state={s} r={scene} onClose={() => setScene(null)} /> : <Word state={s} game={game} />}
      {menu && <Sheet title="메뉴" onClose={() => setMenu(false)}><Menu game={game} city={city} onDone={() => setMenu(false)} /></Sheet>}
    </main>
  );
}

function Resources({ state, city }: { state: GameState; city: CityState }) {
  const stats = cityStats(state, CONTENT, city);
  const cap = stats.store ?? 0, all = stock(state, city), many = Object.values(state.cities).filter(c => c.ownerId === city.ownerId).length > 1;
  const seen = CONTENT.resources.filter(r => meets(state, CONTENT, city, { type: 'age', id: r.ageId }) || (all[r.id] ?? 0) > 0);
  return (
    <ul className="resources" aria-label={`자원. 모든 성의 것을 더한 값이고, 이 성은 종류마다 ${num(cap)}까지 보관`}>
      {seen.map(r => {
        const have = city.resources[r.id] ?? 0, full = !r.unlimited && have >= cap;
        return (
          <li key={r.id} className={full ? 'full' : ''}>
            <span aria-hidden="true">{r.icon}</span><small>{r.name}{full && ' 가득'}</small>
            <b>{num(all[r.id] ?? 0)}</b><small>{r.id === 'ore' ? (stats['find:ore'] ? `약 ${stats['find:ore']!.toFixed(1)}/시간` : '채석장에서') : many && !r.unlimited ? `이 성 ${num(have)}` : `+${num(stats[`produce:${r.id}`] ?? 0)}/시간`}</small>
          </li>
        );
      })}
      <li className={city.population + workers(state, city.id) >= (stats.popCap ?? 0) ? 'full' : ''}>
        <span aria-hidden="true">👥</span><small>인구</small><b>{num(city.population)}</b><small>{workers(state, city.id) > 0 && `인부 ${num(workers(state, city.id))} · `}최대 {num(stats.popCap ?? 0)}</small>
      </li>
    </ul>
  );
}

/** 종족 목록. 누르면 고른 것을 알려 준다 */
function Races({ onPick }: { onPick: (id: string) => void }) {
  return <ul className="choices">{CONTENT.races.map(r => <li key={r.id}><button onClick={() => onPick(r.id)}><Pic src={art('town', r.id)} /><span><b>{r.name}</b><small>{r.about}</small><small className="ready">{effectText(r.effects)}</small><small>{sunText(r.id)}</small></span></button></li>)}</ul>;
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
      <h3>종족</h3>
      {CONTENT.races.filter(r => r.id === game.state?.factions[game.state.playerFactionId]?.raceId).map(r => <p key={r.id}>{r.icon} {r.name}<br /><small>{effectText(r.effects)}<br />{sunText(r.id)}</small></p>)}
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
  const [choosing, setChoosing] = useState(false);
  const [race, setRace] = useState<string | null>(null);
  const picked = CONTENT.races.find(r => r.id === race);
  return (
    <>
      {picked
        ? <Ask text={`지금까지의 진행이 사라집니다. ${picked.name}(으)로 새로 시작할까요?`} yes="새로 시작" no="그만두기" onNo={() => { setRace(null); setChoosing(false); }}
            onYes={() => { if (game.restart(picked.id)) onDone?.(); else { setRace(null); setFailed(true); } }} />
        : choosing ? <><p>새로 시작할 종족을 고르세요. 아직 지금 진행은 그대로입니다.</p><Races onPick={setRace} /><button onClick={() => setChoosing(false)}>그만두기</button></>
        : <button onClick={() => setChoosing(true)}>{label}</button>}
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
