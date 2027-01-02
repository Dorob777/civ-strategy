/* 넓은 월드맵: 끌어서 둘러보고, 두 손가락으로 크게 작게 보고, 영웅창에서 영웅을 누르면 그곳으로 간다. 화면에 보이는 것만 그린다 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CONTENT } from '../content/index.ts';
import type { HeroState } from '../core/hero.ts';
import { realmAge, realmLevel, realmState } from '../core/realm.ts';
import { armyAt, breed, foeHome, friendly, garrison, headcount, isNight, lordFace, monsters as beasts, ownerOf, placeName, position, respawnIn, resting, scenario, scoutAt, siege, siteGone, siteKind, siteLeft, untilTurn, xpNeeded, type GameState } from '../core/sim.ts';
import { face } from './Heroes.tsx';
import { survey } from './ground.ts';
import { Beast, Herd } from './Herd.tsx';
import { fieldOf, Land } from './Land.tsx';
import { ageName, art, castleArt, duration, num, Pic, short } from './parts.tsx';

export type Point = { x: number; y: number };
const X = 18, Y = 27, TILE = 100; // 거리 1의 화면 크기(px. 행군 시간과는 상관없다), 시작하는 땅과 땅 한 칸의 거리
const EDGE = 60; // 세계 둘레의 여백(px)
/** 땅의 모양. 한 글자가 땅 한 칸(TILE)이다. 월드맵을 넓히면 줄과 칸을 더한다 */
const LAND = ['iiissffff', 'iissmmfww', 'ssmmmffww', 'smmmmmcdd', 'fffmmccdd', 'fwwmmcdll', 'wwwfmclll'];
const GROUND: Record<string, string> = { s: 'snow', i: 'ice', f: 'forest', m: 'meadow', c: 'canyon', d: 'desert', w: 'swamp', l: 'lava' };
export const LANDS: Record<string, string> = { snow: '설원', ice: '빙하 지대', forest: '숲', meadow: '초원', canyon: '협곡', desert: '사막', swamp: '늪지대', lava: '용암 지대' };
/** 이 자리의 땅. 시작하는 땅은 늘 초원이다 */
const landOf = (state: GameState, p: Point): string => p.x >= state.origin.x && p.x < state.origin.x + TILE && p.y >= state.origin.y && p.y < state.origin.y + TILE ? 'meadow' : GROUND[LAND[Math.max(0, Math.min(LAND.length - 1, Math.floor(p.y / TILE)))]?.[Math.max(0, Math.floor(p.x / TILE))] ?? 'm']!;
export const landAt = (state: GameState, id: string): string => { const water = breed(state, CONTENT, id)?.water; return water ? water === 'sea' ? 'sea' : 'lake' : landOf(state, position(state, CONTENT, id)); };

/** 성 이름의 글자색. 동맹은 파랑, 속국은 보라, 나머지는 친밀도 0의 빨강에서 하양으로 옅어지고 100이면 하늘색 */
const tone = (ally: boolean, favor: number, vassal = false): string => vassal ? '#d3a6ff' : ally ? '#7fb4ff' : favor >= 100 ? '#8fe3ff' : `color-mix(in srgb, #fff ${favor}%, #ff6a5c)`;

/** 영웅이 지금 있는 자리 */
export const heroSpot = (state: GameState, h: HeroState): Point => h.cityId !== null ? position(state, CONTENT, h.cityId) : armyAt(state, CONTENT, Object.values(state.armies).find(a => a.heroId === h.id)!);
export function heroDoing(state: GameState, h: HeroState): string {
  if (h.cityId !== null) return '성 주둔 중';
  const a = Object.values(state.armies).find(a => a.heroId === h.id)!;
  if (a.camped) { const site = Object.keys(state.sites).find(id => garrison(state, CONTENT, id).includes(a)); return site ? `${placeName(state, CONTENT, site)} 주둔 중` : '들판에서 대기 중'; }
  if (a.arriveAt <= state.tick) return `${placeName(state, CONTENT, a.toId)} 앞에서 연합을 기다리는 중 · ${duration(a.fightAt - state.tick)} 뒤 공격`;
  return `${a.homeId === a.toId ? '돌아오는 중' : '파견 중'} · ${placeName(state, CONTENT, a.toId)}까지 ${duration(a.arriveAt - state.tick)}`;
}

/** 마지막으로 보여 준 영웅의 레벨. 다른 화면에 있는 동안 오른 레벨도 월드맵에 오면 알려 준다 */
const shown = new Map<string, number>();
export const noteLevels = (state: GameState) => { for (const h of Object.values(state.heroes)) shown.set(h.id, h.level); };

/** 달리는 사람과 탈것. 그림은 가로 8동작이다. row: 그림의 세로 자리(%). 발굽에 맞춰 들썩이고 뒤로 흙먼지가 날린다 */
const Ride = ({ src, row, left }: { src: string; row: number; left: boolean }) => <span className={`ride${left ? ' left' : ''}`} style={{ '--row': `${row}%` } as React.CSSProperties}><u /><u /><u /><i style={{ backgroundImage: `url(${src})` }} /></span>;

/** 물 위를 건너는 배. 그림은 가로 8동작, 세로는 종족의 순서다. 돛과 깃발이 나부끼고, 선체가 물결에 오르내리며, 뱃머리에 물보라가 일고 뒤로 물살이 퍼진다. 배로 바뀌는 순간 물이 튄다 */
const Boat = ({ race, left }: { race: string; left: boolean }) => <span className={`ride boat${left ? ' left' : ''}`} style={{ '--row': `${CONTENT.races.findIndex(r => r.id === race) / (CONTENT.races.length - 1) * 100}%` } as React.CSSProperties}><u /><u /><u /><s /><i /><b /><b /><em /></span>;

/** 영웅과 다른 성의 부대가 가는 길을 땅에 누운 두꺼운 화살표로 잇는다. 화살표는 목적지에서부터 재므로 영웅이 움직여도 흔들리지 않고, 보이는 것만 그린다. a: 지금 자리, b: 목적지(px) */
function Route({ a, b, kind, seen }: { a: Point; b: Point; kind: string; seen: (x: number, y: number) => boolean }) {
  const STEP = 30, FLAT = 0.62, far = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / (far || 1), uy = (b.y - a.y) / (far || 1), turn = Math.atan2(uy / FLAT, ux), out: Point[] = [];
  for (let d = 46; d < far - 26; d += STEP) { const p = { x: b.x - ux * d, y: b.y - uy * d }; if (seen(p.x, p.y)) out.push(p); }
  const shape = (x: number, y: number, r: number, dots: number[][]) => dots.map(([u, v]) => `${x + (u! * Math.cos(turn) - v! * Math.sin(turn)) * r},${y + (u! * Math.sin(turn) + v! * Math.cos(turn)) * r * FLAT}`).join(' ');
  const solid = (key: string, x: number, y: number, r: number, dots: number[][]) => <g key={key}><polygon className="cast" points={shape(x + 4, y + 9, r, dots)} />{[5, 4, 3, 2, 1].map(h => <polygon key={h} className="side" points={shape(x, y + h, r, dots)} />)}<polygon className="top" points={shape(x, y, r, dots)} /></g>;
  return <g className={`route ${kind}`}>
    <g className="flow" style={{ '--dx': `${ux * STEP}px`, '--dy': `${uy * STEP}px` } as React.CSSProperties}>{out.map(p => solid(`${Math.round(p.x)},${Math.round(p.y)}`, p.x, p.y, 10, [[1, 0], [-0.1, 1], [-0.9, 1], [0.2, 0], [-0.9, -1], [-0.1, -1]]))}</g>
    {far > 60 && seen(b.x, b.y) && solid('end', b.x - ux * 26, b.y - uy * 26, 17, [[1.1, 0], [-0.3, 1], [-0.3, 0.4], [-1.1, 0.4], [-1.1, -0.4], [-0.3, -0.4], [-0.3, -1]])}
  </g>;
}

export function World({ state, busy, focus, heroId, bubble, tools, onHero, onOpen, onClear }: { state: GameState; busy: boolean; focus: Point & { n: number }; heroId: string | null; bubble: { at: Point; content: ReactNode } | null; tools: ReactNode; onHero: (h: HeroState, near: boolean) => void; onOpen: (id: string) => void; onClear: () => void }) {
  const box = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const [scale, setScale] = useState<{ zoom: number; middle: Point }>({ zoom: 1, middle: focus }), { zoom } = scale;
  const pinch = useRef<{ from: Point; zoom: number; wide: number } | null>(null);
  const [view, setView] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [flash, setFlash] = useState<Record<string, number>>({}); // 방금 레벨이 오른 영웅 → 새 레벨
  const me = state.playerFactionId, { realms, sites, world } = scenario(state, CONTENT), monsters = beasts(state, CONTENT), size = world!;
  const ax = X * zoom, ay = Y * zoom, left = (x: number) => EDGE + x * ax, top = (y: number) => EDGE + y * ay;
  const night = isNight(state, CONTENT);
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === me);

  const look = () => { const b = box.current!; setView({ left: b.scrollLeft, top: b.scrollTop, width: b.clientWidth, height: b.clientHeight }); };
  const go = (p: Point, behavior: ScrollBehavior) => { const b = box.current!; b.scrollTo({ left: left(p.x) - b.clientWidth / 2, top: top(p.y) - b.clientHeight / 2, behavior }); look(); };
  useLayoutEffect(() => go(scale.middle, 'instant'), [scale]);
  // 두 손가락(PC에서는 Ctrl+휠)으로 크게 작게 본다. 손가락 사이의 자리가 그대로 있게 한다
  useEffect(() => {
    const b = box.current!;
    const off = (x: number, y: number) => { const r = b.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };
    const under = (p: Point): Point => ({ x: (b.scrollLeft + p.x - EDGE) / ax, y: (b.scrollTop + p.y - EDGE) / ay });
    const hold = (from: Point, p: Point, want: number) => { const z = Math.max(0.25, Math.min(1.25, want)); setScale({ zoom: z, middle: { x: from.x - (p.x - b.clientWidth / 2) / (X * z), y: from.y - (p.y - b.clientHeight / 2) / (Y * z) } }); };
    const touch = (e: TouchEvent) => {
      if (e.touches.length !== 2) { pinch.current = null; delete b.dataset.pinch; return; }
      if (e.cancelable) e.preventDefault();
      const [p, q] = [e.touches[0]!, e.touches[1]!], mid = off((p.clientX + q.clientX) / 2, (p.clientY + q.clientY) / 2), wide = Math.max(20, Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY));
      if (!pinch.current) { pinch.current = { from: under(mid), zoom, wide }; b.dataset.pinch = ''; } // 끌던 화면이 함께 미끄러지지 않게 멈춘다
      else hold(pinch.current.from, mid, pinch.current.zoom * wide / pinch.current.wide);
    };
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); const p = off(e.clientX, e.clientY); hold(under(p), p, zoom * Math.exp(-e.deltaY / 300)); };
    const names = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
    for (const n of names) b.addEventListener(n, touch, { passive: false });
    b.addEventListener('wheel', wheel, { passive: false });
    return () => { for (const n of names) b.removeEventListener(n, touch); b.removeEventListener('wheel', wheel); };
  }, [zoom]);
  const first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else go(focus, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'); }, [focus]);

  useEffect(() => {
    if (busy) return; // 전투 장면이 가리고 있다. 닫힌 뒤에 번쩍인다
    const up = heroes.filter(h => h.level > (shown.get(h.id) ?? h.level));
    noteLevels(state);
    if (!up.length) return;
    setFlash(f => ({ ...f, ...Object.fromEntries(up.map(h => [h.id, h.level])) }));
    setTimeout(() => setFlash(f => Object.fromEntries(Object.entries(f).filter(([id, n]) => !up.some(h => h.id === id && h.level === n)))), 5000);
  });

  const seen = (p: Point, more = 90) => left(p.x) > view.left - more && left(p.x) < view.left + view.width + more && top(p.y) > view.top - more && top(p.y) < view.top + view.height + more;
  const at = (id: string) => position(state, CONTENT, id), near = (x: number, y: number) => x > view.left - 60 && x < view.left + view.width + 60 && y > view.top - 60 && y < view.top + view.height + 60;
  const landXY = (x: number, y: number) => landOf(state, { x, y }), px = (d: { id: string }): [number, number] => { const p = at(d.id); return [p.x * X, p.y * Y]; }, still = [...scenario(state, CONTENT).cities, ...realms, ...monsters.filter(m => !m.water)].map(px), spots = [...still, ...sites.filter(d => !siteGone(state.sites[d.id]!)).map(px)];
  const unmoved = { ...state, wilds: {} }, places = () => [...still, ...[...monsters.filter(m => !m.water), ...sites].map((d): [number, number] => { const p = position(unmoved, CONTENT, d.id); return [p.x * X, p.y * Y]; }), ...size.cells.map((p): [number, number] => [p.x * X, p.y * Y])]; // 다 캔 광산과 쓰러진 몬스터는 빈 칸으로 옮겨 가므로 빈 칸도 물에 잠기지 않게 한다
  const land = `${state.origin.x},${state.origin.y}`, make = () => survey(places(), size.width * X, size.height * Y), afloat = (p: Point) => fieldOf(land, make).water(p.x * X, p.y * Y) < -8;
  const spot = (p: Point) => ({ left: left(p.x), top: top(p.y), zIndex: Math.round(p.y) + 1 });
  const shield = (id: string) => siege(state, CONTENT, id).shield ? '🛡️ ' : '';
  const button = (id: string, className: string, src: string, name: string, about: string, width = 62, ink?: string, ride?: ReactNode, live?: ReactNode) => {
    const p = at(id);
    return seen(p) && <button key={id} className={`spot ${className}`} style={{ ...spot(p), '--w': `${width}px`, '--ink': ink } as React.CSSProperties} aria-label={`${name} ${about}`} onClick={() => { if (!drag.current?.moved) onOpen(id); }}>{ride}<Pic src={src} />{live}<span><b>{name}</b><small>{about}</small></span></button>;
  };

  return (
    <div className="worldbox">
      <div className={`world${zoom < 0.5 ? ' small' : ''}${night ? ' night' : ''}`} ref={box}
        onScroll={look}
        onPointerDown={e => { drag.current = null; if (e.pointerType === 'mouse') { const b = box.current!; drag.current = { x: e.clientX, y: e.clientY, left: b.scrollLeft, top: b.scrollTop, moved: false }; } }}
        onClick={e => { if (!drag.current?.moved && !(e.target as Element).closest('button')) onClear(); }}
        onPointerMove={e => { const d = drag.current; if (!d || !e.buttons) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true; if (d.moved) box.current!.scrollTo({ left: d.left + d.x - e.clientX, top: d.top + d.y - e.clientY, behavior: 'instant' }); }}>
        <div className="ground2" style={{ width: size.width * ax + EDGE * 2, height: size.height * ay + EDGE * 2 }}>
          <Land box={box} id={land} make={make} landAt={(x, y) => landXY(x / X, y / Y)} spots={spots} width={size.width * X} height={size.height * Y} scale={zoom} left={EDGE} top={EDGE} night={night} />
          <svg className="routes" aria-hidden="true">{heroes.map(h => {
            const a = h.cityId === null ? Object.values(state.armies).find(a => a.heroId === h.id) : undefined, p = a && armyAt(state, CONTENT, a), q = a && at(a.toId);
            return a && p && q && !a.camped && a.arriveAt > state.tick && <Route key={h.id} a={{ x: left(p.x), y: top(p.y) }} b={{ x: left(q.x), y: top(q.y) }} kind={a.toId === a.homeId ? 'back' : ''} seen={near} />;
          })}{Object.values(state.foes).filter(f => f.goneAt === null && f.arriveAt > state.tick).map(f => {
            const p = at(f.id), q = at(f.toId);
            return <Route key={f.id} a={{ x: left(p.x), y: top(p.y) }} b={{ x: left(q.x), y: top(q.y) }} kind={friendly(state, f.realmId) ? 'ally' : 'foe'} seen={near} />;
          })}</svg>
          {realms.filter(r => !state.cities[r.id] && seen(at(r.id))).map(r => {
            const { ally, favor, vassal } = realmState(state, r.id);
            return button(r.id, 'city', castleArt(state, r.id), placeName(state, CONTENT, r.id), `${shield(r.id)}${ageName(realmAge(CONTENT, realmLevel(state, r))).replace(' 시대', '')} Lv.${realmLevel(state, r)}${vassal ? ' 속국' : ally ? (state.league ? ' 연합' : ' 동맹') : ''}`, 72, tone(ally, favor, vassal));
          })}
          {Object.values(state.cities).map(c => button(c.id, `city ${c.ownerId === me ? 'mine' : ''}`, castleArt(state, c.id), c.name, `${shield(c.id)}${c.ownerId === me ? '내 성' : '적'} · ${num(headcount(c.troops))}명`, 88, c.ownerId === me ? undefined : tone(false, 0)))}
          {sites.map(d => {
            const x = state.sites[d.id]!, mine = ownerOf(state, d.id) === me;
            return !siteGone(x) && button(d.id, mine ? 'mine' : 'site', art(siteKind(state, CONTENT, d.id).id, '', ''), placeName(state, CONTENT, d.id), `Lv.${x.level}${mine ? `${garrison(state, CONTENT, d.id).length ? ' 🛡️' : ''} · 남은 ${short(siteLeft(state, CONTENT, x))}` : ''}`);
          })}
          <Herd />
          {monsters.map((m, n) => {
            // 쓰러진 것은 다른 곳에 다시 나타날 때까지 보이지 않는다
            return !respawnIn(state, m.id) && button(m.id, `beast${m.boss ? ' boss' : m.water ? ' water' : ''}`, `${m.art}.webp`, m.name, m.boss ? `${CONTENT.bossTitles[m.boss - 1]}` : `Lv.${m.level}`, m.boss ? 66 + m.boss * 7 : m.water ? 78 : 50, undefined, undefined, zoom >= 0.5 && seen(at(m.id)) && <Beast art={m.art} n={n} />);
          })}
          {Object.values(state.foes).filter(f => f.goneAt === null).map(f => {
            const def = foeHome(state, CONTENT, f), raid = ownerOf(state, f.toId) === me, going = f.arriveAt > state.tick;
            return button(f.id, `foe${friendly(state, f.realmId) ? ' ally' : ''}${going ? ' riding' : ''}`, face({ raceId: def.raceId, sex: f.sex, face: lordFace(CONTENT, f.realmId) }), f.name, `Lv.${f.level} · ${raid ? `${duration(f.arriveAt - state.tick)} 뒤 공격` : `${num(headcount(f.troops))}명`}`, 46, undefined, going && seen(at(f.id)) && (afloat(at(f.id)) ? <Boat race={def.raceId} left={at(f.toId).x < at(f.id).x} /> : <Ride src={`r-${def.raceId}.webp`} row={f.sex === 'm' ? 0 : 100} left={at(f.toId).x < at(f.id).x} />));
          })}
          {realms.filter(r => (state.scouts[r.id]?.back ?? 0) > state.tick).map(r => {
            const p = scoutAt(state, CONTENT, r), x = state.scouts[r.id]!, home = x.at <= state.tick, race = state.cities[x.from]?.raceId ?? state.factions[me]!.raceId;
            return seen(p) && <button key={`s${r.id}`} className="scout" style={{ left: left(p.x), top: top(p.y) }} aria-label={`정찰병, ${placeName(state, CONTENT, r.id)}`} onClick={() => { if (!drag.current?.moved) onOpen(r.id); }}>{afloat(p) ? <Boat race={race} left={p.left} /> : <Ride src={`s-${race}.webp`} row={0} left={p.left} />}<small>{home ? `복귀 ${duration(x.back - state.tick)}` : `정찰 ${duration(x.at - state.tick)}`}</small></button>;
          })}
          {heroes.map(h => {
            const p = heroSpot(state, h), up = flash[h.id], a = h.cityId === null ? Object.values(state.armies).find(a => a.heroId === h.id) : undefined, going = a && !a.camped && a.arriveAt > state.tick;
            if (!seen(p) || (h.cityId !== null && !up && h.id !== heroId)) return null;
            return <button key={h.id} disabled={h.cityId !== null} aria-label={`${h.name}, ${heroDoing(state, h)}`} onClick={() => { if (!drag.current?.moved) onHero(h, true); }} className={`marker${h.id === heroId ? ' chosen' : ''}${going ? ' riding' : ''}`} style={{ left: left(p.x), top: top(p.y) }}>{up && <i className="burst" />}{going && (afloat(p) ? <Boat race={h.raceId} left={at(a.toId).x < p.x} /> : <Ride src={`r-${h.raceId}.webp`} row={h.sex === 'm' ? 0 : 100} left={at(a.toId).x < p.x} />)}{h.cityId === null && <img src={face(h)} alt="" />}{up && <b>LEVEL UP</b>}</button>;
          })}
          {bubble && <div className="bubble" style={{ left: left(bubble.at.x), top: top(bubble.at.y) }}>{bubble.content}</div>}
        </div>
      </div>
      <ul className="party" aria-label="영웅창">
        {heroes.map(h => (
          <li key={h.id} className={flash[h.id] ? 'up' : ''}>
            <button className={`g${h.grade}`} aria-pressed={h.id === heroId} aria-label={`${h.name} 레벨 ${h.level}, ${heroDoing(state, h)}`} onClick={() => onHero(h, false)}>
              {flash[h.id] && <i className="burst" />}<img src={face(h)} alt="" /><b>{h.level}</b>
              <progress max={xpNeeded(CONTENT, h.level)} value={h.level >= CONTENT.rules.heroMaxLevel ? xpNeeded(CONTENT, h.level) : h.xp} aria-hidden="true" />
              <small>{h.cityId !== null ? h.name : Object.values(state.armies).some(a => a.heroId === h.id && a.camped) ? '주둔' : '파견'}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className={`zone${night ? ' night' : ''}`}>
        <b>{night ? '🌙 밤' : '☀️ 낮'}</b> <small>{Math.ceil(untilTurn(state, CONTENT) / 60)}분 뒤 {night ? '낮' : '밤'}</small>
        <small>{LANDS[landOf(state, { x: (view.left + view.width / 2 - EDGE) / ax, y: (view.top + view.height / 2 - EDGE) / ay })]}</small>
        {resting(state, CONTENT) && <small>다른 성들이 쉬는 시간</small>}
      </div>
      <div className="tools">
        {tools}
      </div>
      {Object.entries(flash).length > 0 && <p className="levelup" role="status">{Object.entries(flash).map(([id, n]) => `${state.heroes[id]?.name ?? ''} 레벨 업! Lv.${n}`).join(' · ')}</p>}
    </div>
  );
}
