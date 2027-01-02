import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa } from '../content/lines.ts';
import { cityAge, cityStats, meets, placeName, stock, threats, vassalBlock, weatherAt, type CityState, type GameState, type Report } from '../core/sim.ts';
import { Prisoners } from './Captives.tsx';
import { City } from './City.tsx';
import { Tavern } from './Heroes.tsx';
import { ageName, art, Ask, Confirm, duration, effectText, Icon, num, Pic, Sheet, short, sunText } from './parts.tsx';
import { Word } from './Diplomacy.tsx';
import { Scene } from './Scene.tsx';
import { War } from './War.tsx';
import { noteLevels } from './World.tsx';

declare const __BUILT__: number; // 이 버전을 만든 때. vite.config.ts가 채운다

export function App({ game }: { game: Game }) {
  useSyncExternalStore(game.subscribe, game.version);
  const [cityId, setCityId] = useState('');
  const [menu, setMenu] = useState(false);
  const [tavern, setTavern] = useState(false);
  const [aim, setAim] = useState<{ id: string } | null>(null); // 월드맵에서 보여 줄 곳
  const [inside, setInside] = useState(false); // 성 안에 있는지, 월드맵에 있는지
  const [seen, setSeen] = useState(() => game.state?.reports[0]?.id);
  const [scene, setScene] = useState<Report | null>(null);
  const [played, setPlayed] = useState(() => game.state?.reports[0]?.id);
  const s = game.state;
  useState(() => { if (s) noteLevels(s); });
  if (!s) return game.error ? <Broken game={game} /> : <main><h1>어느 종족으로 시작할까요?</h1><p>종족마다 잘하는 것이 다릅니다. 시작한 뒤에는 바꿀 수 없습니다.</p><Races onPick={id => game.restart(id)} /></main>;
  const mine = Object.values(s.cities).filter(c => c.ownerId === s.playerFactionId);
  const last = s.reports[0]?.id;
  const taken = s.reports[0] && !s.reports[0].rounds.length && s.sites[s.reports[0].placeId] && seen !== last ? s.reports[0] : undefined, [enemy, ...more] = threats(s);
  const band = enemy?.bandId ? 1 + more.filter(f => f.bandId === enemy.bandId).length : 1;
  // 보고 있는 동안 끝난 전투는 바로 장면으로 보여 준다. 꺼 둔 동안의 전투는 기록에서 볼 수 있다
  if (played !== last) { setPlayed(last); if (last && s.tick - s.reports[0]!.tick < 5 && !scene && !taken) setScene(s.reports[0]!); }
  const city = mine.find(c => c.id === cityId) ?? mine[0]!, sky = weatherAt(s, CONTENT, city.id);

  return (
    <main className="game">
      {inside ? <City key={city.id} state={s} city={city} game={game} /> : <War state={s} game={game} busy={!!scene} aim={aim} cityId={city.id} fresh={seen !== last} onRead={() => setSeen(last)} onEnter={id => { setCityId(id); setInside(true); }} onScene={setScene} />}
      <header>
        <Resources state={s} city={city} inside={inside} />
        {inside && (
          <div className="title">
            {mine.length > 1
              ? <select aria-label="도시 선택" value={city.id} onChange={e => setCityId(e.target.value)}>{mine.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              : <h1>{city.name}</h1>}
            <span>{ageName(cityAge(s, CONTENT, city).id)} <span role="img" aria-label={`날씨 ${sky.name}`}>{sky.icon}</span></span>
            <button onClick={() => setInside(false)}>🗺️ 월드</button>
            <button onClick={() => setMenu(true)}>메뉴</button>
          </div>
        )}
        {game.saveFailed && <p className="alert" role="alert">저장하지 못했습니다. 아이폰의 저장 공간을 확인해 주세요. <button onClick={game.save}>다시 저장</button></p>}
        <Update game={game} />
        {enemy && <p className="alert raid" role="alert">⚠️ {band > 1 ? `적 ${band}개 성의 연합군이` : `적 ${enemy.name} Lv.${enemy.level}의 부대가`} {josa(`${placeName(s, CONTENT, enemy.toId)}을(를)`)} {s.sites[enemy.toId] ? '차지하러' : '공격하러'} 옵니다 · {duration(enemy.arriveAt - s.tick)} 뒤{more.length >= band && ` (그 밖에 ${more.length + 1 - band}부대)`} <button onClick={() => { setInside(false); setAim({ id: enemy.toId }); }}>가 보기</button></p>}
        {taken && <p className="alert raid" role="alert">지키는 부대가 없어 {josa(`${taken.title}을(를)`)} 적에게 빼앗겼습니다. <button onClick={() => setSeen(last)}>확인</button></p>}
        {s.freeHire && city.tavern && !tavern && <p className="alert" role="status">🍺 선술집에 영웅 {city.tavern.offers.length}명이 찾아왔습니다. 첫 영웅은 무료입니다. <button onClick={() => setTavern(true)}>영웅 고르기</button></p>}
        {game.notice && <p className="alert" role="status">{game.notice} <button onClick={game.dismiss}>확인</button></p>}
      </header>
      {scene ? <Scene key={scene.id} state={s} r={scene} onClose={() => setScene(null)} /> : <Word state={s} game={game} />}
      <Prisoners state={s} game={game} busy={!!scene} />
      {tavern && <Sheet title="선술집" onClose={() => setTavern(false)}><Tavern state={s} city={city} game={game} /></Sheet>}
      {menu && <Sheet title="메뉴" onClose={() => setMenu(false)}><Menu game={game} city={city} onDone={() => setMenu(false)} /></Sheet>}
    </main>
  );
}

/** 새 버전을 다 받았으면 알리고, 누르면 저장한 뒤 바로 바꾼다. 아이폰은 앱을 오래 살려 두어 저절로는 좀처럼 바뀌지 않는다 */
function Update({ game }: { game: Game }) {
  const [next, setNext] = useState<ServiceWorker | null>(null), sw = navigator.serviceWorker as ServiceWorkerContainer | undefined;
  useEffect(() => {
    const look = async () => setNext((await sw?.getRegistration())?.waiting ?? null);
    const back = async () => { if (!document.hidden) await (await sw?.getRegistration())?.update().catch(() => {}); }; // 오프라인이면 다음에 다시 본다
    const timer = setInterval(look, 5000);
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', back); };
  }, []);
  return next && <p className="alert" role="status">새 버전을 받았습니다. 진행은 그대로 이어집니다. <button onClick={() => {
    game.save();
    if (game.saveFailed) return;
    sw!.addEventListener('controllerchange', () => location.reload(), { once: true });
    next.postMessage('go');
  }}>새 버전으로 바꾸기</button></p>;
}

/** 가진 자원. 모든 성의 것을 더한 값이다. 성 안에서는 그 성의 인구도 보인다. 자세한 것은 재정 탭에 있다 */
function Resources({ state, city, inside }: { state: GameState; city: CityState; inside: boolean }) {
  const room = cityStats(state, CONTENT, city).popCap ?? 0;
  const all = stock(state, city);
  return <ul className="resources" aria-label="가진 자원">{CONTENT.resources.filter(r => !CONTENT.recipes.some(x => x.id === r.id)).filter(r => meets(state, CONTENT, city, { type: 'age', id: r.ageId }) || (all[r.id] ?? 0) > 0).map(r => <li key={r.id} aria-label={`${r.name} ${short(all[r.id] ?? 0)}`}><span aria-hidden="true"><Icon of={r} /></span><b>{short(all[r.id] ?? 0)}</b></li>)}{inside && <li aria-label={`인구 ${num(city.population)}, 최대 ${num(room)}`}><span aria-hidden="true">👥</span><b className={city.population >= room ? 'short' : ''}>{short(city.population)}</b></li>}</ul>;
}

/** 종족 목록. 누르면 고른 것을 알려 준다 */
function Races({ onPick }: { onPick: (id: string) => void }) {
  return <ul className="choices">{CONTENT.races.map(r => <li key={r.id}><button onClick={() => onPick(r.id)}><Pic src={art('town', r.id, CONTENT.ages[0]!.id)} /><span><b>{r.name}</b><small>{r.about}</small><small className="ready">{effectText(r.effects)}</small><small>{sunText(r.id)}</small></span></button></li>)}</ul>;
}

function Menu({ game, city, onDone }: { game: Game; city: CityState; onDone: () => void }) {
  const [message, setMessage] = useState('');
  return (
    <>
      {game.state && !vassalBlock(game.state, CONTENT, city) && <Confirm label="이 성을 속국으로 돌리기" text={`${city.name}의 건물과 주민을 돌려주고 속국으로 삼습니다. 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮깁니다. 되돌리려면 독립시킨 뒤 다시 함락해야 합니다. 속국으로 돌릴까요?`} yes="속국으로 돌리기" no="그만두기" onYes={() => { const r = game.command({ type: 'vassal', cityId: city.id, accept: true }); if (r.ok) onDone(); else setMessage(r.reason); }} />}
      <h3>종족</h3>
      {CONTENT.races.filter(r => r.id === game.state?.factions[game.state.playerFactionId]?.raceId).map(r => <p key={r.id}>{r.icon} {r.name}<br /><small>{effectText(r.effects)}<br />{sunText(r.id)}</small></p>)}
      <h3>저장 백업</h3>
      <p>저장은 이 기기 안에만 있습니다. 앱을 지우거나 폰을 바꾸기 전에 파일로 내보내 두세요.</p>
      <button onClick={async () => setMessage(await share(game.exportSave()!))}>백업 내보내기</button>
      <Import game={game} onDone={onDone} />
      <h3>새 게임</h3>
      <NewGame game={game} label="처음부터 다시 시작" onDone={onDone} />
      <p role="status">{message}</p>
      <p><small>이 버전을 만든 때: {new Date(__BUILT__).toLocaleString('ko')}</small></p>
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
