/* 도시 화면: 건물마다 정해진 자리가 있는 마을. 빈자리를 누르면 짓고, 건물을 누르면 쓰거나 올린다 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { layout, VILLAGE } from '../content/village.ts';
import type { BuildingDef } from '../core/content.ts';
import { buildBlock, cityAge, cityTasks, isNight, levelOf, meets, openPlots, upgradeBlock, weatherAt, type CityState, type Command, type GameState } from '../core/sim.ts';
import { Folk } from './Folk.tsx';
import { yard } from './ground.ts';
import { Tavern } from './Heroes.tsx';
import { Shop, Smithy } from './Items.tsx';
import { Land } from './Land.tsx';
import { Market } from './Market.tsx';
import { Mill } from './Mill.tsx';
import { Air, ROUGH, Scenery } from './Scenery.tsx';
import { Sky } from './Sky.tsx';
import { Hospital, Train } from './Train.tsx';
import { art, building, duration, Needs, Sheet, statName, statValue } from './parts.tsx';

const W = 48, H = 24; // 마을의 거리 1이 화면에서 차지하는 폭과 높이(px)
/** 종족마다 성을 둘러싼 땅. 월드맵의 땅과 같은 그림을 쓴다 */
const SOIL: Record<string, string> = { human: 'meadow', elf: 'forest', darkelf: 'forest', dwarf: 'snow', orc: 'canyon', beast: 'desert', dragon: 'lava', angel: 'meadow', demon: 'lava', undead: 'swamp' };
const WIDE = 3200, HIGH = 2400, BIG = 1.5; // 둘레 땅의 크기(땅의 좌표), 월드맵보다 가까이 보는 만큼 크게 그리는 배수
/** 도시마다 마을의 좌우가 다르다 */
const mirrored = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 1;

/** focus: 방금 지은 건물의 이름. 그 자리를 화면 가운데로 옮긴다 */
export function Village({ state, city, game, focus }: { state: GameState; city: CityState; game: Game; focus: string | null }) {
  const [open, setOpen] = useState<{ at: string } | { defId: string; plot: number } | null>(null);
  const [scale, setScale] = useState<{ zoom: number; middle: readonly [number, number] | null }>({ zoom: 0.8, middle: null }), { zoom } = scale; // middle: 화면 가운데에 둘 자리. 없으면 중앙성이나 방금 지은 건물
  const box = useRef<HTMLDivElement>(null), glow = useRef<HTMLCanvasElement>(null), race = city.raceId, age = cityAge(state, CONTENT, city).id, tasks = cityTasks(state, city.id, 'build');
  // 마을 둘레로 보일 풍경까지의 크기. 좌표의 원점은 마을 한가운데이고, 작게 봐도 화면을 채운다
  const [view, setView] = useState({ w: 0, h: 0 });
  const width = Math.ceil(Math.max(VILLAGE * W + 420, view.w / zoom)), height = Math.ceil(Math.max(VILLAGE * H + 640, view.h / zoom));
  useEffect(() => { const b = box.current!, o = new ResizeObserver(() => setView({ w: b.clientWidth, h: b.clientHeight })); o.observe(b); return () => o.disconnect(); }, []);

  const turn = mirrored(city.id), plan = layout(race, turn, id => building(id).size), spot = (id: string, plot: number) => plan.spots[id]![plot]!;
  const left = (x: number, y: number) => (x - y) * W / 2, top = (x: number, y: number) => (x + y - VILLAGE) * H / 2;
  const clamp = (z: number) => Math.max(0.4, Math.min(1.8, z)), center = () => { const b = box.current!; return [(b.scrollLeft + b.clientWidth / 2 - b.scrollWidth / 2) / zoom, (b.scrollTop + b.clientHeight / 2 - b.scrollHeight / 2) / zoom] as const; };
  // 처음 열면 중앙성을, 새로 지으면 그 건물을 가운데에 보여 준다
  useEffect(() => setScale(s => ({ ...s, middle: null })), [city.id, race, focus]);
  useLayoutEffect(() => {
    const b = box.current!, one = focus ? city.buildings[focus] : undefined, def = building(one?.defId ?? 'town'), p = spot(def.id, one?.plot ?? 0), s = def.size / 2, [x, y] = scale.middle ?? [left(p.x + s, p.y + s), top(p.x + s, p.y + s)];
    b.scrollLeft = b.scrollWidth / 2 + x * zoom - b.clientWidth / 2;
    b.scrollTop = b.scrollHeight / 2 + y * zoom - b.clientHeight / 2;
  }, [scale, view]);
  // 두 손가락으로 크게 작게 본다. 벌리는 동안에는 그려 둔 화면만 늘리고, 손을 떼면 그 크기로 다시 그린다
  useEffect(() => {
    const b = box.current!; let pinch: { x: number; y: number; wide: number; dx: number; dy: number; by: number } | null = null;
    const touch = (e: TouchEvent) => {
      const around = b.firstElementChild as HTMLElement;
      if (e.touches.length !== 2) {
        if (!pinch) return;
        around.style.transform = ''; // 늘어난 채로 재면 스크롤 크기가 틀린다
        const { x, y, dx, dy, by } = pinch, [cx, cy] = center(), z = zoom * by, mx = x - b.clientWidth / 2, my = y - b.clientHeight / 2;
        pinch = null; delete b.dataset.pinch;
        return setScale({ zoom: z, middle: [cx + mx / zoom - (mx + dx) / z, cy + my / zoom - (my + dy) / z] });
      }
      if (e.cancelable) e.preventDefault();
      const r = b.getBoundingClientRect(), [p, q] = [e.touches[0]!, e.touches[1]!], x = (p.clientX + q.clientX) / 2 - r.left, y = (p.clientY + q.clientY) / 2 - r.top, wide = Math.max(20, Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY));
      if (!pinch) { pinch = { x, y, wide, dx: 0, dy: 0, by: 1 }; b.dataset.pinch = ''; around.style.transformOrigin = `${x + b.scrollLeft}px ${y + b.scrollTop}px`; return; }
      Object.assign(pinch, { dx: x - pinch.x, dy: y - pinch.y, by: clamp(zoom * wide / pinch.wide) / zoom });
      around.style.transform = `translate(${pinch.dx}px, ${pinch.dy}px) scale(${pinch.by})`;
    };
    const names = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
    for (const n of names) b.addEventListener(n, touch, { passive: false });
    return () => { for (const n of names) b.removeEventListener(n, touch); };
  }, [zoom]);

  /** (x, y)에서 시작하는 바닥의 꼭짓점. up만큼 위로 솟은 모양도 만든다 */
  const floor = (x: number, y: number, size: number, up = 0) => {
    const cx = left(x, y), t = top(x, y), w = W / 2 * size, h = H * size;
    return up ? `${cx - w},${t + h / 2} ${cx - w * 0.6},${t - up} ${cx + w * 0.6},${t - up} ${cx + w},${t + h / 2} ${cx},${t + h}` : `${cx},${t} ${cx + w},${t + h / 2} ${cx},${t + h} ${cx - w},${t + h / 2}`;
  };
  const press = (label: string, act: () => void) => ({ role: 'button', tabIndex: 0, 'aria-label': label, onClick: act, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } });
  const picture = (id: string, s: number, x: number, y: number, className = '') => {
    const w = W * s * 0.95, h = w * 1.2;
    return <image className={`art ${className}`} href={art(id, race, age)} x={left(x, y) - w / 2} y={top(x, y) + H * s - h - 2} width={w} height={h} preserveAspectRatio="xMidYMax meet" />;
  };

  const spots = CONTENT.buildings.flatMap(def => {
    const free = openPlots(CONTENT, city, def.id), block = free.length ? buildBlock(state, CONTENT, city, def.id) : null;
    const ready = def.levels[0]!.requires.every(r => meets(state, CONTENT, city, r));
    const next = def.plots.findIndex((p, i) => p.town > levelOf(city, 'town') && !Object.values(city.buildings).some(b => b.defId === def.id && b.plot === i)); // 다음에 열릴 자리까지만 보인다
    return def.plots.flatMap((p, plot) => {
      const [id, b] = Object.entries(city.buildings).find(([, b]) => b.defId === def.id && b.plot === plot) ?? [];
      const look = b ? 'built' : plot === next || (free.includes(plot) && !ready) ? 'shut' : free.includes(plot) ? block ? 'poor' : 'can' : null;
      return look ? [{ key: `${def.id}${plot}`, def, plot, id, b, look, ...spot(def.id, plot) }] : [];
    });
  }).sort((a, b) => a.x + a.y + a.def.size - (b.x + b.y + b.def.size));

  const touch = (def: BuildingDef, plot: number, id?: string) => {
    if (!id) return setOpen({ defId: def.id, plot });
    if (def.id === 'shop' && city.buildings[id]!.level) game.command({ type: 'browse', cityId: city.id });
    setOpen({ at: id });
  };
  // 나무와 물이 비켜 설 자리: 건물의 바닥, 길, 성벽
  const on = (x: number, y: number): [number, number] => [x / BIG + WIDE / 2, y / BIG + HIGH / 2], wall = [...plan.walls, plan.walls[0]!], line = (ax: number, ay: number, bx: number, by: number) => { const n = Math.ceil(Math.hypot(left(bx, by) - left(ax, ay), top(bx, by) - top(ax, ay)) / 60); return Array.from({ length: n + 1 }, (_, i) => on(left(ax + (bx - ax) * i / n, ay + (by - ay) * i / n), top(ax + (bx - ax) * i / n, ay + (by - ay) * i / n))); };
  const dry = useMemo(() => [...Object.entries(plan.spots).flatMap(([id, l]) => { const s = building(id).size; return l.flatMap(p => [-0.35, 0, 0.35].map(o => on(left(p.x, p.y) + o * W * s, top(p.x, p.y) + H * s * 0.8))); }), ...plan.roads.flatMap(([ax, ay, bx, by]) => line(ax, ay, bx, by)), ...plan.walls.flatMap((a, i) => line(a.x, a.y, wall[i + 1]!.x, wall[i + 1]!.y))], [plan]);
  const night = isNight(state, CONTENT), casts = JSON.stringify(spots.flatMap(({ def, b, x, y }) => b ? [[art(b.level ? b.defId : 'build', race, age), left(x, y), top(x, y) + H * def.size - 2, W * def.size * 0.95, W * def.size * 1.14]] : []));
  // 공사하는 건물의 앞 양쪽과 일터의 앞 왼쪽에 일하는 사람이 선다. 밤에는 공사장만 일한다
  const jobs = JSON.stringify(spots.flatMap(({ def, id, b, x, y }) => {
    if (!b) return [];
    const s = def.size, busy = tasks.some(t => t.at === id && t.finishAt !== null), by = (side: number) => [left(x, y) + side * W * s * 0.36, top(x, y) + H * s + 3, side > 0, !busy && (def.id === 'farm' || def.id === 'mine') ? 4 : 3];
    return busy ? [by(-1), by(1)] : !night && ['farm', 'lumber', 'mine', 'smithy'].includes(def.id) ? [by(-1)] : [];
  }).slice(0, 20));
  const homes = spots.filter(p => p.b && p.def.id === 'house').length, walkers = Math.ceil(Math.min(18, 6 + homes * 2) / (night ? 2 : 1));
  return (
    <>
      <div className="village">
        <Air race={race} />
        <div className="ground" ref={box}>
          <div className="around" style={{ width: width * zoom, height: height * zoom }}>
          <Land box={box} id={`${race}${turn}`} make={() => yard(plan.river.map(([x, y]) => on(x, y)), 21, dry, WIDE, HIGH, [VILLAGE * W / 2 / BIG, VILLAGE * H / 2 / BIG + 120])} landAt={() => SOIL[race] ?? 'meadow'} spots={dry} width={WIDE} height={HIGH} scale={zoom * BIG} left={(width / 2 - WIDE / 2 * BIG) * zoom} top={(height / 2 - HIGH / 2 * BIG) * zoom} night={night} town />
          {view.w > 0 && <Scenery race={race} age={age} level={levelOf(city, 'town')} seed={city.id} plan={plan} glow={glow} casts={casts} width={width} height={height} zoom={zoom} />}
          <svg viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`}>
            <defs><radialGradient id="touch"><stop offset=".72" stopOpacity=".7" /><stop offset="1" stopOpacity="0" /></radialGradient></defs>
            {/* 매끈한 땅에는 건물이 옅게 비친다. 비스듬히 내려다보므로 비친 모습은 짧다 */}
            {(ROUGH[race] ?? 1) < 0.6 && spots.map(({ key, def, b, x, y }) => { const line = top(x, y) + H * def.size - 5; return b && b.level > 0 && <g key={key} opacity={0.3 - ROUGH[race]! * 0.3} transform={`matrix(1 0 0 -.55 0 ${line * 1.55})`}>{picture(b.defId, def.size, x, y)}</g>; })}
            {/* 오른쪽 아래로 지는 그림자는 Scenery가 건물의 윤곽대로 그린다. touch: 건물이 땅에 닿는 곳의 어둠(앰비언트 오클루전) */}
            {spots.map(({ key, def, plot, id, b, look, x, y }) => {
              const s = def.size, cx = left(x, y), cy = top(x, y) + H * s / 2;
              return (
                <g key={key}>
                  {b ? <ellipse className="shadow" fill="url(#touch)" cx={cx} cy={cy + H * s * 0.24} rx={W * s * 0.54} ry={H * s * 0.34} /> : <ellipse className={`plot ${look}`} cx={cx} cy={cy} rx={W * s * 0.42} ry={H * s * 0.42} />}
                  {b ? picture(b.level ? b.defId : 'build', s, x, y) : picture(def.id, s, x, y, 'unbuilt')}
                  <polygon className="hit" points={floor(x, y, s, 11 * s)} {...press(b ? `${def.name} 레벨 ${b.level}` : `${def.name} ${look === 'can' ? '짓기' : look === 'shut' ? '조건 부족' : '아직 지을 수 없음'}`, () => touch(def, plot, id))} />
                </g>
              );
            })}
            {/* 짓거나 올리는 건물 위에서 망치가 내려치고 톱이 오간다 */}
            {spots.map(({ key, def, id, b, x, y }) => {
              if (!b || !tasks.some(t => t.at === id && t.finishAt !== null)) return null;
              const w = Math.min(130, W * def.size * 0.72);
              return <g key={key} className="works" transform={`translate(${left(x, y)} ${top(x, y) + H * def.size - W * def.size * 0.55})`}><image className="saw" href="saw.webp" x={-w * 0.95} y={-w * 0.1} width={w} height={w} /><image className="hammer" href="hammer.webp" x={-w * 0.1} y={-w * 0.8} width={w} height={w} /><circle className="spark" cx={w * 0.05} cy={w * 0.1} r={w * 0.16} /></g>;
            })}
            {/* 글자는 앞 건물에 가려지지 않게 맨 나중에 그린다 */}
            {spots.map(({ key, def, id, b, look, x, y }) => {
              const task = tasks.find(t => t.at === id), cx = left(x, y), base = top(x, y) + H * def.size;
              if (b) return <text key={key} x={cx} y={base - 2} className="label">{task ? (task.finishAt === null ? '대기' : duration(task.finishAt - state.tick)) : `${upgradeBlock(state, CONTENT, city, id!) ? '' : '▲ '}LV.${b.level}`}</text>;
              return (
                <g key={key} className={`sign ${look}`}>
                  <circle cx={cx} cy={base - H * def.size / 2 - 6} r={15} /><text x={cx} y={base - H * def.size / 2} className="label">{look === 'shut' ? '🔒' : '+'}</text>
                  <text x={cx} y={base + 2} className="label name">{def.name}</text>
                </g>
              );
            })}
          </svg>
          <Folk race={race} plan={plan} casts={casts} jobs={jobs} walkers={walkers} zoom={zoom} />
          {night && <div className="dusk" />}
          <canvas ref={glow} className="glow" aria-hidden="true" />
          </div>
        </div>
        <Sky kind={weatherAt(state, CONTENT, city.id).id} />
        <div className="tools">
          <button aria-label="작게 보기" disabled={zoom <= 0.4} onClick={() => setScale({ zoom: clamp(zoom - 0.2), middle: center() })}>−</button>
          <button aria-label="크게 보기" disabled={zoom >= 1.8} onClick={() => setScale({ zoom: clamp(zoom + 0.2), middle: center() })}>+</button>
        </div>
      </div>

      {open && 'defId' in open && (() => {
        const def = building(open.defId), town = def.plots[open.plot]!.town, shut = town > levelOf(city, 'town') && `중앙성 레벨 ${town}에 이 자리가 열립니다`;
        return <Sheet key={def.id} title={def.name} onClose={() => setOpen(null)}><Building def={def} level={0} block={shut || buildBlock(state, CONTENT, city, def.id)} state={state} city={city} game={game} cmd={{ type: 'build', cityId: city.id, buildingId: def.id, plot: open.plot }} onDone={() => setOpen(null)} /></Sheet>;
      })()}
      {open && 'at' in open && city.buildings[open.at] && (() => {
        const b = city.buildings[open.at]!, def = building(b.defId);
        return (
          <Sheet title={def.name} onClose={() => setOpen(null)}>
            {def.id === 'tavern' && b.level > 0 && <><Tavern state={state} city={city} game={game} /><h3>선술집 키우기</h3></>}
            {def.id === 'market' && b.level > 0 && <><Market state={state} city={city} game={game} /><h3>시장 키우기</h3></>}
            {b.level > 0 && CONTENT.units.some(u => u.buildingId === def.id) && <><Train state={state} city={city} game={game} buildingId={def.id} /><h3>{def.name} 키우기</h3></>}
            {def.id === 'mill' && b.level > 0 && <><Mill state={state} city={city} game={game} /><h3>가공소 키우기</h3></>}
            {def.id === 'shop' && b.level > 0 && <><Shop state={state} city={city} game={game} /><h3>상점 키우기</h3></>}
            {def.id === 'hospital' && b.level > 0 && <><Hospital state={state} city={city} game={game} /><h3>병원 키우기</h3></>}
            {def.id === 'smithy' && b.level > 0 && <><Smithy state={state} city={city} game={game} /><h3>대장간 키우기</h3></>}
            <Building def={def} level={b.level} block={upgradeBlock(state, CONTENT, city, open.at)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: open.at }} onDone={() => setOpen(null)} />
          </Sheet>
        );
      })()}
    </>
  );
}

/** 건물 하나의 효과와 다음 레벨. cmd: 짓거나 올리는 명령 */
export function Building({ def, level, block, state, city, game, cmd, onDone }: { def: BuildingDef; level: number; block: string | null; state: GameState; city: CityState; game: Game; cmd: Command; onDone?: () => void }) {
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
          <button className="primary" disabled={!!block} onClick={() => { const r = game.command(cmd); if (r.ok) onDone?.(); else setError(r.reason); }}>{level ? `Lv.${level + 1}로 올리기` : '짓기'}</button>
        </>
      )}
      <p className="short" role="status">{error || block}</p>
    </>
  );
}
