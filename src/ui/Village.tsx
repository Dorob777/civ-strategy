/* 도시 화면: 타일로 된 마을에 건물을 놓고, 옮기고, 올리고, 영지를 넓힌다 */
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { BuildingDef } from '../core/content.ts';
import { buildBlock, cityTasks, fits, landPrice, onSite, upgradeBlock, type CityState, type Command, type GameState } from '../core/sim.ts';
import { building, duration, effectText, Needs, num, Pic, Sheet, statName, statValue, Tasks } from './parts.tsx';

const W = 96, H = 48; // 마름모 타일 하나의 크기
type Open = { x: number; y: number; pick?: string } | { at: string } | 'land' | null;

export function Village({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [open, setOpen] = useState<Open>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.7);
  const box = useRef<HTMLDivElement>(null);
  const tasks = cityTasks(state, city.id, 'build');
  const price = landPrice(CONTENT, city), side = city.land + (price ? 1 : 0); // 다음에 넓힐 땅까지 보여 준다
  const width = side * W + 24, height = side * H + 110;
  // 처음 열거나 크기가 바뀌면 마을 가운데를 보여 준다
  useEffect(() => { const b = box.current!; b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2; b.scrollTop = (b.scrollHeight - b.clientHeight) / 2; }, [side, zoom]);

  const left = (x: number, y: number) => width / 2 + (x - y) * W / 2, top = (x: number, y: number) => 86 + (x + y) * H / 2;
  /** (x, y)에서 시작하는 size칸짜리 바닥의 꼭짓점. up만큼 위로 솟은 모양도 만든다 */
  const floor = (x: number, y: number, size = 1, up = 0) => {
    const cx = left(x, y), t = top(x, y), w = W / 2 * size, h = H * size;
    return up ? `${cx - w},${t + h / 2} ${cx - w * 0.6},${t - up} ${cx + w * 0.6},${t - up} ${cx + w},${t + h / 2} ${cx},${t + h}` : `${cx},${t} ${cx + w},${t + h / 2} ${cx},${t + h} ${cx - w},${t + h / 2}`;
  };
  const press = (label: string, act: () => void) => ({ role: 'button', tabIndex: 0, 'aria-label': label, onClick: act, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } });
  const moved = moving ? city.buildings[moving] : undefined, size = moved ? building(moved.defId).size : 1;
  const tiles = Array.from({ length: side * side }, (_, i) => ({ x: i % side, y: Math.floor(i / side) }));
  const things = Object.entries(city.buildings).map(([id, b]) => ({ id, ...b, def: building(b.defId) }))
    .sort((a, b) => a.x + a.y + a.def.size - (b.x + b.y + b.def.size));

  return (
    <>
      <div className="village">
        <div className="ground" ref={box}>
          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: width * zoom, height: height * zoom }}>
            {tiles.map(({ x, y }) => {
              const locked = x >= city.land || y >= city.land;
              if (locked) return (
                <g key={`${x},${y}`}>
                  <polygon className="tile locked" points={floor(x, y)} {...press('영지 넓히기', () => setOpen('land'))} />
                  {(x + y * 2) % 3 === 0 && <image className="art" href="b-forest.png" x={left(x, y) - 26} y={top(x, y) - 14} width={52} opacity={0.55} />}
                </g>
              );
              const free = moved ? fits(CONTENT, city, size, x, y, moving!) : fits(CONTENT, city, 1, x, y);
              const act = () => {
                if (!moved) return setOpen({ x, y });
                if (game.command({ type: 'moveBuilding', cityId: city.id, at: moving!, x, y }).ok) setMoving(null);
              };
              return <polygon key={`${x},${y}`} className={`tile${moved && free ? ' can' : ''}${(x + y) % 2 ? ' odd' : ''}`} points={floor(x, y)} {...(free ? press(`${moved ? '여기로 옮기기' : '빈 땅'} ${x + 1}열 ${y + 1}행`, act) : {})} />;
            })}
            {things.map(b => {
              const s = b.def.size, cx = left(b.x, b.y), base = top(b.x, b.y) + H * s;
              const w = W * s * (s > 1 ? 1 : 0.92), h = w * 0.92;
              return (
                <g key={b.id} className={moved ? (moving === b.id ? 'moving' : 'still') : ''}>
                  <image className="art" href={`b-${b.level ? b.defId : 'build'}.png`} x={cx - w / 2} y={base - h - 2} width={w} height={h} preserveAspectRatio="xMidYMax meet" />
                  {!moved && <polygon className="hit" points={floor(b.x, b.y, s, 20 * s)} {...press(`${b.def.name} 레벨 ${b.level}`, () => setOpen({ at: b.id }))} />}
                </g>
              );
            })}
            {/* 글자는 앞 건물에 가려지지 않게 맨 나중에 그린다 */}
            {things.map(b => {
              const task = tasks.find(t => t.at === b.id);
              return <text key={b.id} x={left(b.x, b.y)} y={top(b.x, b.y) + H * b.def.size - 3} className="label">{task ? (task.finishAt === null ? '대기' : duration(task.finishAt - state.tick)) : `${upgradeBlock(state, CONTENT, city, b.id) ? '' : '▲ '}${b.level}`}</text>;
            })}
          </svg>
        </div>
        <div className="zoom">
          <button aria-label="작게 보기" disabled={zoom <= 0.5} onClick={() => setZoom(z => Math.round((z - 0.2) * 10) / 10)}>−</button>
          <button aria-label="크게 보기" disabled={zoom >= 1.5} onClick={() => setZoom(z => Math.round((z + 0.2) * 10) / 10)}>+</button>
        </div>
      </div>
      {moved
        ? <div className="ask" role="status"><p>{building(moved.defId).name}을(를) 옮길 밝은 타일을 누르세요. 옮기는 것은 무료입니다.</p><button onClick={() => setMoving(null)}>그만두기</button></div>
        : <div className="row2"><p><small>빈 타일을 눌러 짓고, 건물을 눌러 올리거나 옮기세요. ▲는 올릴 수 있는 건물입니다.</small></p>{price && <button onClick={() => setOpen('land')}>영지 넓히기</button>}</div>}
      <section className="queue">
        <h2>건설 {tasks.length}/{CONTENT.rules.buildQueue}</h2>
        <Tasks state={state} tasks={tasks} game={game} />
      </section>

      {open === 'land' && <Sheet title="영지 넓히기" onClose={() => setOpen(null)}><Land city={city} game={game} onDone={() => setOpen(null)} /></Sheet>}
      {open && open !== 'land' && 'at' in open && city.buildings[open.at] && (() => {
        const b = city.buildings[open.at]!, def = building(b.defId);
        return (
          <Sheet title={def.name} onClose={() => setOpen(null)}>
            <Building def={def} level={b.level} block={upgradeBlock(state, CONTENT, city, open.at)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: open.at }} onDone={() => setOpen(null)} />
            <button onClick={() => { setMoving(open.at); setOpen(null); }}>다른 자리로 옮기기</button>
          </Sheet>
        );
      })()}
      {open && open !== 'land' && 'x' in open && (open.pick
        ? <Sheet key="new" title={building(open.pick).name} onClose={() => setOpen(null)}>
            <Building def={building(open.pick)} level={0} block={buildBlock(state, CONTENT, city, open.pick)} state={state} city={city} game={game} cmd={{ type: 'build', cityId: city.id, buildingId: open.pick, x: open.x, y: open.y }} onDone={() => setOpen(null)} />
            <button onClick={() => setOpen({ x: open.x, y: open.y })}>다른 건물 보기</button>
          </Sheet>
        : <Sheet key="list" title="무엇을 지을까요?" onClose={() => setOpen(null)}>
            <ul className="choices">
              {CONTENT.buildings.filter(d => !onSite(CONTENT, d.id) && (d.many || !Object.values(city.buildings).some(b => b.defId === d.id))).map(d => {
                const block = buildBlock(state, CONTENT, city, d.id);
                return <li key={d.id}><button onClick={() => setOpen({ ...open, pick: d.id })}><Pic id={d.id} /><span><b>{d.name}</b><small>{effectText(d.levels[0]!.effects)}</small><small className={block ? 'short' : 'ready'}>{block ?? '지을 수 있음'}</small></span></button></li>;
              })}
            </ul>
            <p><small>제재소는 월드맵의 숲에 짓고, 석재는 월드맵의 채석장에서 캡니다.</small></p>
          </Sheet>)}
    </>
  );
}

function Land({ city, game, onDone }: { city: CityState; game: Game; onDone: () => void }) {
  const price = landPrice(CONTENT, city);
  if (!price) return <p>영지를 끝까지 넓혔습니다.</p>;
  const short = CONTENT.resources.filter(r => (city.resources[r.id] ?? 0) < (price[r.id] ?? 0));
  return (
    <>
      <p>영지가 {city.land}x{city.land}에서 {city.land + 1}x{city.land + 1}이 되어 타일이 {city.land * 2 + 1}개 늘어납니다.</p>
      <ul className="needs">{CONTENT.resources.filter(r => price[r.id]).map(r => <li key={r.id} className={short.includes(r) ? 'short' : ''}>{short.includes(r) ? '✗' : '✓'} {r.name} {num(price[r.id]!)} <small>(보유 {num(city.resources[r.id] ?? 0)})</small></li>)}</ul>
      <button className="primary" disabled={short.length > 0} onClick={() => { if (game.command({ type: 'expand', cityId: city.id }).ok) onDone(); }}>넓히기</button>
    </>
  );
}

/** 건물 하나의 효과와 다음 레벨. 월드맵의 제재소에도 쓴다. cmd: 짓거나 올리는 명령 */
export function Building({ def, level, block, state, city, game, cmd, onDone }: { def: BuildingDef; level: number; block: string | null; state: GameState; city: CityState; game: Game; cmd: Command; onDone: () => void }) {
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
          <button className="primary" disabled={!!block} onClick={() => { const r = game.command(cmd); if (r.ok) onDone(); else setError(r.reason); }}>{level ? `Lv.${level + 1}로 올리기` : '짓기'}</button>
        </>
      )}
      <p className="short" role="status">{error || block}</p>
    </>
  );
}
