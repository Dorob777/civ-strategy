/* 도시 화면: 타일로 된 마을에 건물을 끌어다 놓고, 옮기고, 올리고, 영지를 넓힌다 */
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { BuildingDef } from '../core/content.ts';
import { buildBlock, cityTasks, fits, landPrice, onSite, stock, upgradeBlock, type CityState, type Command, type GameState } from '../core/sim.ts';
import { Tavern } from './Heroes.tsx';
import { Shop, Smithy } from './Items.tsx';
import { Train } from './Train.tsx';
import { art, building, duration, effectText, Needs, num, Pic, Sheet, Slots, statName, statValue, Tasks } from './parts.tsx';

const W = 96, H = 48, SKY = 138; // 마름모 타일 하나의 크기와, 맨 뒤 건물이 솟을 위쪽 여백
type Open = { pick: string } | { at: string } | 'list' | 'land' | null;
/** 놓을 자리를 고르는 중인 건물. at: 옮기는 중인 건물의 이름 */
interface Ghost { defId: string; at?: string; x: number; y: number }

export function Village({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [open, setOpen] = useState<Open>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [error, setError] = useState('');
  const grab = useRef<{ x: number; y: number } | null>(null); // 끄는 동안 손가락과 건물의 거리(타일)
  const race = state.factions[city.ownerId!]!.raceId;
  const [zoom, setZoom] = useState(0.7);
  const box = useRef<HTMLDivElement>(null);
  const tasks = cityTasks(state, city.id, 'build');
  const price = landPrice(CONTENT, city), side = city.land + (price ? 1 : 0); // 다음에 넓힐 땅까지 보여 준다
  const width = side * W + 24, height = side * H + SKY + 28;
  // 처음 열거나 크기가 바뀌면 마을 가운데를 보여 준다
  useEffect(() => { const b = box.current!; b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2; b.scrollTop = (b.scrollHeight - b.clientHeight) / 2; }, [side, zoom]);

  // 아이폰에서 건물을 끄는 동안 마을이 함께 밀리지 않게 한다. React의 onTouchStart로는 막을 수 없다
  useEffect(() => {
    const b = box.current!, hold = (e: TouchEvent) => { if ((e.target as Element).closest('.ghost')) e.preventDefault(); };
    b.addEventListener('touchstart', hold, { passive: false });
    return () => b.removeEventListener('touchstart', hold);
  }, []);

  const left = (x: number, y: number) => width / 2 + (x - y) * W / 2, top = (x: number, y: number) => SKY + (x + y) * H / 2;
  /** (x, y)에서 시작하는 size칸짜리 바닥의 꼭짓점. up만큼 위로 솟은 모양도 만든다 */
  const floor = (x: number, y: number, size = 1, up = 0) => {
    const cx = left(x, y), t = top(x, y), w = W / 2 * size, h = H * size;
    return up ? `${cx - w},${t + h / 2} ${cx - w * 0.6},${t - up} ${cx + w * 0.6},${t - up} ${cx + w},${t + h / 2} ${cx},${t + h}` : `${cx},${t} ${cx + w},${t + h / 2} ${cx},${t + h} ${cx - w},${t + h / 2}`;
  };
  const press = (label: string, act: () => void) => ({ role: 'button', tabIndex: 0, 'aria-label': label, onClick: act, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } });
  const size = ghost ? building(ghost.defId).size : 1, good = !!ghost && fits(CONTENT, city, size, ghost.x, ghost.y, ghost.at);
  /** 화면의 자리를 타일 좌표로 바꾼다 */
  const tileAt = (e: React.PointerEvent) => {
    const r = e.currentTarget.closest('svg')!.getBoundingClientRect();
    const across = ((e.clientX - r.left) / zoom - width / 2) / (W / 2), down = ((e.clientY - r.top) / zoom - SKY) / (H / 2);
    return { x: (across + down) / 2, y: (down - across) / 2 };
  };
  const place = (x: number, y: number) => { const keep = (n: number) => Math.min(side - size, Math.max(0, n)); setError(''); setGhost(g => g && { ...g, x: keep(x), y: keep(y) }); };
  /** 마을 가운데에서 가장 가까운 빈자리에서 시작한다. 빈자리가 없으면 가운데에 빨갛게 놓인다 */
  const begin = (defId: string) => {
    const n = building(defId).size, mid = (city.land - n) / 2, far = (p: { x: number; y: number }) => Math.hypot(p.x - mid, p.y - mid);
    const spot = tiles.filter(p => fits(CONTENT, city, n, p.x, p.y)).sort((a, b) => far(a) - far(b))[0] ?? { x: Math.floor(mid), y: Math.floor(mid) };
    setGhost({ defId, ...spot });
    setError('');
    setOpen(null);
  };
  const drop = () => {
    const { defId, at, x, y } = ghost!, r = game.command(at ? { type: 'moveBuilding', cityId: city.id, at, x, y } : { type: 'build', cityId: city.id, buildingId: defId, x, y });
    if (r.ok) setGhost(null); else setError(r.reason);
  };
  const tiles = Array.from({ length: side * side }, (_, i) => ({ x: i % side, y: Math.floor(i / side) }));
  const things = Object.entries(city.buildings).filter(([id]) => id !== ghost?.at).map(([id, b]) => ({ id, ...b, def: building(b.defId) }))
    .sort((a, b) => a.x + a.y + a.def.size - (b.x + b.y + b.def.size));

  /** 바닥 앞쪽의 두꺼운 옆면. 마을이 땅에서 솟아 보인다 */
  const cliff = (n: number) => { const l = [left(0, n), top(0, n)] as const, b = [left(n, n), top(n, n)] as const, r = [left(n, 0), top(n, 0)] as const;
    return [[l, b], [b, r]].map(([p, q]) => `${p![0]},${p![1]} ${q![0]},${q![1]} ${q![0]},${q![1] + 18} ${p![0]},${p![1] + 18}`); };
  const picture = (id: string, s: number, x: number, y: number, more = {}) => {
    const w = W * s * (s > 1 ? 0.95 : 0.92), h = w * 1.2;
    return <image className="art" href={art(id, race)} x={left(x, y) - w / 2} y={top(x, y) + H * s - h - 2} width={w} height={h} preserveAspectRatio="xMidYMax meet" {...more} />;
  };
  return (
    <>
      <div className="village">
        <div className="ground" ref={box}>
          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: width * zoom, height: height * zoom }}>
            {cliff(side).map((p, i) => <polygon key={i} className={`cliff${i ? ' lit' : ''}`} points={p} />)}
            {tiles.map(({ x, y }) => {
              const locked = x >= city.land || y >= city.land;
              if (locked) return (
                <g key={`${x},${y}`}>
                  <polygon className="tile locked" points={floor(x, y)} {...press('영지 넓히기', () => ghost ? place(x, y) : setOpen('land'))} />
                  {(x + y * 2) % 3 === 0 && <image className="art" href="b-forest.webp" x={left(x, y) - 26} y={top(x, y) - 14} width={52} opacity={0.55} />}
                </g>
              );
              return <polygon key={`${x},${y}`} className={`tile${(x + y) % 2 ? ' odd' : ''}`} points={floor(x, y)} {...(ghost ? press(`여기에 놓기 ${x + 1}열 ${y + 1}행`, () => place(x, y)) : {})} />;
            })}
            {things.map(b => {
              const s = b.def.size;
              return (
                <g key={b.id} className={ghost ? 'still' : ''}>
                  <ellipse className="shadow" cx={left(b.x, b.y) + 4 * s} cy={top(b.x, b.y) + H * s / 2 + 3} rx={W * s * 0.42} ry={H * s * 0.42} />
                  {picture(b.level ? b.defId : 'build', s, b.x, b.y)}
                  {!ghost && <polygon className="hit" points={floor(b.x, b.y, s, 20 * s)} {...press(`${b.def.name} 레벨 ${b.level}`, () => { if (b.defId === 'shop' && b.level) game.command({ type: 'browse', cityId: city.id }); setOpen({ at: b.id }); })} />}
                </g>
              );
            })}
            {/* 글자는 앞 건물에 가려지지 않게 맨 나중에 그린다 */}
            {!ghost && things.map(b => {
              const task = tasks.find(t => t.at === b.id);
              return <text key={b.id} x={left(b.x, b.y)} y={top(b.x, b.y) + H * b.def.size - 3} className="label">{task ? (task.finishAt === null ? '대기' : duration(task.finishAt - state.tick)) : `${upgradeBlock(state, CONTENT, city, b.id) ? '' : '▲ '}${b.level}`}</text>;
            })}
            {ghost && (
              <g className={`ghost ${good ? 'good' : 'bad'}`}
                onPointerDown={e => { if (!e.isPrimary) return; const p = tileAt(e); grab.current = { x: p.x - ghost.x, y: p.y - ghost.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
                onPointerMove={e => { if (!grab.current || !e.isPrimary) return; const p = tileAt(e); place(Math.round(p.x - grab.current.x), Math.round(p.y - grab.current.y)); }}
                onPointerUp={e => { if (e.isPrimary) grab.current = null; }} onPointerCancel={() => { grab.current = null; }}>
                <polygon points={floor(ghost.x, ghost.y, size)} />
                {picture(ghost.defId, size, ghost.x, ghost.y, { opacity: 0.65 })}
                <polygon className="grip" points={floor(ghost.x, ghost.y, size, 40 * size)} />
              </g>
            )}
          </svg>
        </div>
        <div className="zoom">
          <button aria-label="작게 보기" disabled={zoom <= 0.5} onClick={() => setZoom(z => Math.round((z - 0.2) * 10) / 10)}>−</button>
          <button aria-label="크게 보기" disabled={zoom >= 1.5} onClick={() => setZoom(z => Math.round((z + 0.2) * 10) / 10)}>+</button>
        </div>
      </div>
      {ghost
        ? (
          <div className="ask">
            <p role="status">건물을 끌어서 놓을 자리로 옮기세요. {good ? <b className="can">놓을 수 있는 자리입니다.</b> : <b className="short">여기에는 놓을 수 없습니다.</b>}{error && <> <b className="short">{error}</b></>}</p>
            <button className="primary" disabled={!good} onClick={drop}>{ghost.at ? '여기로 옮기기' : '여기에 짓기'}</button><button onClick={() => setGhost(null)}>그만두기</button>
          </div>
        )
        : <><div className="row2"><button className="primary" onClick={() => setOpen('list')}>건물 짓기</button>{price && <button onClick={() => setOpen('land')}>영지 넓히기</button>}</div>
          <p><small>건물을 누르면 올리거나 옮길 수 있습니다. ▲는 지금 올릴 수 있는 건물입니다.</small></p></>}
      <section className="queue">
        <Slots state={state} city={city} game={game} kind="build" used={tasks.length} />
        <Tasks state={state} tasks={tasks} game={game} />
      </section>

      {open === 'land' && <Sheet title="영지 넓히기" onClose={() => setOpen(null)}><Land state={state} city={city} game={game} onDone={() => setOpen(null)} /></Sheet>}
      {open && typeof open === 'object' && 'at' in open && city.buildings[open.at] && (() => {
        const b = city.buildings[open.at]!, def = building(b.defId);
        return (
          <Sheet title={def.name} onClose={() => setOpen(null)}>
            {def.id === 'tavern' && b.level > 0 && <><Tavern state={state} city={city} game={game} /><h3>선술집 키우기</h3></>}
            {b.level > 0 && CONTENT.units.some(u => u.buildingId === def.id) && <><Train state={state} city={city} game={game} buildingId={def.id} /><h3>{def.name} 키우기</h3></>}
            {def.id === 'shop' && b.level > 0 && <><Shop state={state} city={city} game={game} /><h3>상점 키우기</h3></>}
            {def.id === 'smithy' && b.level > 0 && <><Smithy state={state} city={city} game={game} /><h3>대장간 키우기</h3></>}
            <Building def={def} level={b.level} block={upgradeBlock(state, CONTENT, city, open.at)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: open.at }} onDone={() => setOpen(null)} />
            <button onClick={() => { setGhost({ defId: b.defId, at: open.at, x: b.x, y: b.y }); setOpen(null); }}>다른 자리로 옮기기</button>
          </Sheet>
        );
      })()}
      {open && typeof open === 'object' && 'pick' in open && (
        <Sheet key="new" title={building(open.pick).name} onClose={() => setOpen(null)}>
          <Building def={building(open.pick)} level={0} block={buildBlock(state, CONTENT, city, open.pick)} state={state} city={city} game={game} cmd={() => begin(open.pick)} />
          <button onClick={() => setOpen('list')}>다른 건물 보기</button>
        </Sheet>
      )}
      {open === 'list' && (
        <Sheet key="list" title="무엇을 지을까요?" onClose={() => setOpen(null)}>
          <ul className="choices">
            {CONTENT.buildings.filter(d => !onSite(CONTENT, d.id) && (d.many || !Object.values(city.buildings).some(b => b.defId === d.id))).map(d => {
              const block = buildBlock(state, CONTENT, city, d.id);
              return <li key={d.id}><button onClick={() => setOpen({ pick: d.id })}><Pic src={art(d.id, race)} /><span><b>{d.name}</b><small>{effectText(d.levels[0]!.effects) || `${CONTENT.units.filter(u => u.buildingId === d.id).map(u => u.name).join(', ')} 훈련`}</small><small className={block ? 'short' : 'ready'}>{block ?? '지을 수 있음'}</small></span></button></li>;
            })}
          </ul>
          <p><small>제재소는 월드맵의 숲에 짓고, 석재는 월드맵의 채석장에서 캡니다.</small></p>
        </Sheet>
      )}
    </>
  );
}

function Land({ state, city, game, onDone }: { state: GameState; city: CityState; game: Game; onDone: () => void }) {
  const price = landPrice(CONTENT, city);
  if (!price) return <p>영지를 끝까지 넓혔습니다.</p>;
  const held = stock(state, city), short = CONTENT.resources.filter(r => (held[r.id] ?? 0) < (price[r.id] ?? 0));
  return (
    <>
      <p>영지가 {city.land}x{city.land}에서 {city.land + 1}x{city.land + 1}이 되어 타일이 {city.land * 2 + 1}개 늘어납니다.</p>
      <ul className="needs">{CONTENT.resources.filter(r => price[r.id]).map(r => <li key={r.id} className={short.includes(r) ? 'short' : ''}>{short.includes(r) ? '✗' : '✓'} {r.name} {num(price[r.id]!)} <small>(보유 {num(held[r.id] ?? 0)})</small></li>)}</ul>
      <button className="primary" disabled={short.length > 0} onClick={() => { if (game.command({ type: 'expand', cityId: city.id }).ok) onDone(); }}>넓히기</button>
    </>
  );
}

/** 건물 하나의 효과와 다음 레벨. 월드맵의 제재소에도 쓴다. cmd: 짓거나 올리는 명령. 함수면 놓을 자리를 고르러 간다 */
export function Building({ def, level, block, state, city, game, cmd, onDone }: { def: BuildingDef; level: number; block: string | null; state: GameState; city: CityState; game: Game; cmd: Command | (() => void); onDone?: () => void }) {
  const [error, setError] = useState('');
  const now = def.levels[level - 1], next = def.levels[level];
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
                <th>{statName(e.stat)}</th>
                <td>{statValue(e.stat, before)}</td>
                {next && <td className={e.value > before ? 'ready' : ''}>{statValue(e.stat, e.value)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      {next && (
        <>
          <Needs state={state} city={city} step={next} kind="build" />
          <button className="primary" disabled={!!block} onClick={() => { if (typeof cmd === 'function') return cmd(); const r = game.command(cmd); if (r.ok) onDone?.(); else setError(r.reason); }}>{level ? `Lv.${level + 1}로 올리기` : typeof cmd === 'function' ? '자리 고르기' : '짓기'}</button>
        </>
      )}
      <p className="short" role="status">{error || block}</p>
    </>
  );
}
