/* 전투 장면: 끝난 전투의 기록을 전체 화면에서 몇 초 동안 다시 싸워 보인다. 승패와 남은 병력은 기록 그대로다.
   크기는 실제 키(미터)의 비율이다. 큰 상대일수록 화면이 멀어져 영웅이 작아 보인다 */
import { useEffect, useRef, useState } from 'react';
import { CONTENT } from '../content/index.ts';
import { headcount, isNight, monster, realm, type GameState, type Look, type Report } from '../core/sim.ts';
import { CLASH, FINISH, LAST, contacts, duel, type Beat } from './duel.ts';
import { amountText, num } from './parts.tsx';
import { landAt } from './World.tsx';

/** 종족의 키(m): 남, 여 */
const TALL: Record<string, [number, number]> = { human: [1.8, 1.7], elf: [1.88, 1.76], darkelf: [1.82, 1.74], dwarf: [1.4, 1.32], orc: [2.15, 1.98], beast: [2.05, 1.8], dragon: [2.2, 2], angel: [1.95, 1.84], demon: [2.05, 1.88], undead: [1.88, 1.76] };
/** 몬스터가 서 있을 때의 높이(m) */
const BIG: Record<string, number> = { slime: 1.3, wolf: 1.4, boar: 1.5, goblin: 1.3, spider: 1.9, skeleton: 1.8, troll: 3.2, golem: 3.8, salamander: 1.6, minotaur: 3, boss1: 2.2, boss2: 3.2, boss3: 4.2, boss4: 5, boss5: 3.2, boss6: 5.2, boss7: 2.8, boss8: 6.5, boss9: 7.5, boss10: 9 };
/** 동작 그림의 칸. hero: 0 자세, 1~4 달리기, 5 막기, 6 피하기, 7 외침, 8 자세, 9 치켜듦, 10 휘두름, 11 닿음, 12 따라감, 13 되베기, 14 맞음, 15 무릎.
   beast: 0 자세, 1~2 걷기, 3 움츠림, 4 공격, 5 따라감, 6 맞음, 7 쓰러짐 */
const HERO = { w: 620, h: 440, cols: 4 }, BEAST = { w: 560, h: 420, cols: 4 };
const HEAD: Record<string, number> = { 'human-m': 0.911, 'human-f': 0.894, 'orc-m': 0.873, 'orc-f': 0.93, 'elf-m': 0.802, 'elf-f': 0.925, 'darkelf-m': 0.872, 'darkelf-f': 0.882, 'dwarf-m': 0.845, 'dwarf-f': 0.865, 'beast-m': 0.869, 'beast-f': 0.9, 'dragon-m': 0.802, 'dragon-f': 0.924, 'angel-m': 0.847, 'angel-f': 0.882, 'demon-m': 0.909, 'demon-f': 0.875, 'undead-m': 0.865, 'undead-f': 0.904 };
const ARROW = '#e9d9b0', SHOT: Record<string, string> = { bow: ARROW, crossbow: ARROW, mage: '#7fc4ff', warlock: '#c57bff' };
const FELL = FINISH + 1.7 * 0.42; // 마지막 공격이 닿는 때

interface Actor {
  img: HTMLImageElement; dark: HTMLCanvasElement; order: number; cell: { w: number; h: number; cols: number }; kind: 'hero' | 'beast'; side: 0 | 1; x: number; depth: number; size: number;
  tall: number; seed: number; falls: number; shot: string | null; bow?: boolean; name: string;
}

const load = (src: string) => new Promise<HTMLImageElement>(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(i); i.src = src; });
const ease = (p: number) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };

/** 바닥에 드리울 그림자: 그림의 윤곽만 작게 떠 둔다 */
function shade(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.max(1, img.naturalWidth >> 2); c.height = Math.max(1, img.naturalHeight >> 2);
  const g = c.getContext('2d')!;
  if (img.naturalWidth) { g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05070c'; g.fillRect(0, 0, c.width, c.height); }
  return c;
}

/** 이 전투에 나오는 영웅과 몬스터. 병사는 그리지 않는다 */
async function cast(state: GameState, r: Report): Promise<Actor[]> {
  const prey = monster(state, CONTENT, Object.keys(r.enemy)[0] ?? ''), list: Promise<Actor>[] = [];
  const add = (src: string, a: Omit<Actor, 'img' | 'dark' | 'seed'>) => { const seed = list.length * 0.37; list.push(load(src).then(img => ({ ...a, img, dark: shade(img), seed }))); };
  const hero = (h: Look, side: 0 | 1, i: number, n: number, falls: number) => {
    const key = `${h.raceId}-${h.sex}`, tall = TALL[h.raceId]?.[h.sex === 'm' ? 0 : 1] ?? 1.8;
    // 여럿이면 앞뒤로 엇갈려 선다
    add(`a-${key}.webp`, { cell: HERO, kind: 'hero', order: i, side, x: (n > 1 ? 0.9 + (i % 4) * 0.6 + (i > 3 ? 0.3 : 0) : 0.5 + tall * 0.24) + (prey?.boss ? (BIG[prey.art.slice(2)] ?? 2) * 0.2 : 0), depth: n > 1 ? (i * 0.37) % 1 * 0.85 : 0.1, size: 1 / (HEAD[key] ?? 0.86), tall, falls, bow: key === 'elf-m', shot: SHOT[h.classId] ?? (key === 'elf-m' ? ARROW : null), // 엘프 남자의 그림은 늘 활을 쏜다
      name: h.name });
  };
  // 영웅이 없는 성이나 자원지는 이름 없는 수비대장이 지킨다
  const guard = (raceId: string): Look => ({ name: '', raceId, sex: 'm', classId: 'sword', level: 1 }), ours = r.heroes.length ? r.heroes : [guard(state.factions[r.ownerId]!.raceId)];
  ours.forEach((h, i) => hero(h, 0, i, ours.length, r.won ? Infinity : FELL + i * 0.08));
  if (prey) {
    const n = Math.min(5, prey.count), key = prey.art.slice(2);
    for (let i = 0; i < n; i++) add(`a-${prey.art}.webp`, { cell: BEAST, kind: 'beast', order: i, side: 1, x: prey.boss ? 0.5 + (BIG[key] ?? 2) * 0.2 : 0.9 + (i % 3) * 0.7, depth: n > 1 ? 0.1 + (i * 0.43) % 1 * 0.8 : 0.2, size: 1.08, tall: BIG[key] ?? 2, falls: r.won ? (prey.count > 1 && i ? CLASH + i * 2 : FELL) : Infinity, shot: null, name: i ? '' : prey.name });
  } else hero(r.rival ?? guard('human'), 1, 0, 1, r.won ? FELL : Infinity);
  return Promise.all(list);
}

/** 전장의 배경: 성은 그 종족의 성문 앞, 나머지는 그곳의 땅 */
function backdrop(state: GameState, r: Report): string {
  const city = state.cities[r.placeId], other = realm(state, CONTENT, r.placeId);
  const field = r.rival && !r.defend && r.title === r.rival.name; // 들판에서 영웅끼리 싸웠다
  const race = field ? null : r.defend ? state.factions[city?.ownerId ?? '']?.raceId : r.rival?.raceId ?? other?.raceId;
  return race ? `bg-siege-${race}.jpg` : `bg-${landAt(state, r.placeId)}.jpg`;
}

export function Scene({ state, r, onClose }: { state: GameState; r: Report; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); }, []); // 열려 있던 창보다 위에 뜬다
  const canvas = useRef<HTMLCanvasElement>(null), clock = useRef({ from: 0, skip: false });
  const [over, setOver] = useState(false);
  const [now] = useState(() => state); // 싸운 곳과 배경은 열 때의 것을 쓴다
  const prey = monster(now, CONTENT, Object.keys(r.enemy)[0] ?? '');

  useEffect(() => {
    let alive = true, frame = 0;
    const c = canvas.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    clock.current = { from: 0, skip: still };
    void Promise.all([load(backdrop(now, r)), cast(now, r)]).then(([ground, actors]) => {
      if (!alive) return;
      const beats = duel(r.tick, r.won), haze = document.createElement('canvas'); // 가까이 볼 때 뒤를 흐린다. 작게 줄였다 키우면 흐려진다
      haze.width = 56; haze.height = 84; if (ground.naturalWidth) haze.getContext('2d')!.drawImage(ground, 0, 0, 56, 84);
      const draw = (at: number) => {
        if (!alive) return;
        const k = clock.current;
        k.from ||= at;
        const t = k.skip ? LAST : Math.min(LAST, (at - k.from) / 1000);
        const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight;
        if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint(g, W, H, t, ground, haze, actors, beats, r, isNight(now, CONTENT, r.tick));
        if (t < LAST) frame = requestAnimationFrame(draw); else setOver(true);
      };
      frame = requestAnimationFrame(draw);
    });
    return () => { alive = false; cancelAnimationFrame(frame); };
  }, [now, r]);

  const names: [string, string] = [r.heroes.length > 1 ? r.heroName : r.heroes[0] ? `${r.heroes[0].name} Lv.${r.heroes[0].level}` : '수비군', prey ? `${prey.name} Lv.${prey.level}` : r.rival ? `${r.rival.name} Lv.${r.rival.level}` : '수비군'];
  return (
    <dialog ref={box} className="scene" aria-label={`${r.title} 전투 장면`} onClose={onClose} onClick={() => { clock.current.skip = true; }}>
      <canvas ref={canvas} />
      <p className="scene-names"><b>{names[0]}</b><small>{r.title}{r.defend ? ' 방어' : ''}</small><b>{names[1]}</b></p>
      {!over ? <small className="scene-skip">누르면 건너뜁니다</small> : (
        <div className="scene-end">
          <h2 className={r.won ? 'ready' : 'short'}>{r.won ? (r.defend ? '성을 지켰습니다' : r.wall?.left === 0 ? '성을 함락했습니다' : '승리') : r.defend ? (r.wall?.left === 0 ? '성이 함락됐습니다' : '성이 약탈당했습니다') : '패배'}</h2>
          {r.won && !r.defend && Object.keys(r.loot).length > 0 && <p>{amountText(r.loot)}{r.items.length > 0 && ` · 장비 ${r.items.length}개`}</p>}
          {r.wall && r.wall.left > 0 && <p>🧱 성의 내구도 {num(r.wall.left)}/{num(r.wall.max)}</p>}
          {!r.won && r.defend && <p>빼앗긴 자원: {amountText(r.loot)}</p>}
          <p><small>우리 병력 {num(headcount(r.sent))} → {num(headcount(r.left))}{r.xp > 0 && ` · 경험치 +${num(r.xp)}`}{r.levels > 0 && ` · 레벨 ${r.levels} 상승`}</small></p>
          <button className="primary" autoFocus onClick={onClose}>확인</button>
        </div>
      )}
    </dialog>
  );
}

/** 영웅의 공격 동작: [이때까지(공격 시간의 비율), 칸] */
const SWING: [number, number][] = [[0.26, 9], [0.37, 10], [0.54, 11], [0.76, 12], [1, 8]], COMBO: [number, number][] = [[0.17, 9], [0.25, 10], [0.37, 11], [0.47, 12], [0.57, 13], [0.72, 11], [0.86, 12], [1, 8]];
const BOW: [number, number][] = [[0.12, 9], [0.2, 10], [0.28, 11], [0.62, 12], [1, 8]], VOLLEY: [number, number][] = [[0.05, 9], [0.1, 10], [0.16, 11], [0.34, 12], [0.72, 13], [1, 8]];
const BITE: [number, number][] = [[0.34, 3], [0.58, 4], [0.8, 5], [1, 0]];
const pick = (l: [number, number][], f: number) => l.find(([to]) => f < to)?.[1] ?? 0;

function paint(g: CanvasRenderingContext2D, W: number, H: number, t: number, ground: HTMLImageElement, haze: HTMLCanvasElement, actors: Actor[], beats: Beat[], r: Report, night: boolean) {
  const heroes = actors.filter(a => a.kind === 'hero' && a.side === 0), foes = actors.filter(a => a.side === 1), most = Math.max(...actors.map(a => a.tall));
  // 1미터의 크기: 사람끼리는 화면 높이의 3분의 1쯤, 거대한 상대는 화면에 다 들어오게
  const metre = Math.min(H * 0.34 / 1.9, W * 0.5 / 1.52, H * 0.6 / most, W * 0.85 / most, W * 0.5 / (Math.max(0, ...heroes.map(a => a.x)) + 0.55));
  const floor = (depth: number) => H * (0.73 - depth * 0.18), shrink = (depth: number) => 1 - depth * 0.42;
  /** 화면의 높이 y에 있는 땅이 카메라를 따라 밀리는 정도. 먼 곳은 적게, 가까운 곳은 많이 밀려 깊이가 느껴진다 */
  const slide = (y: number) => 0.3 + Math.max(0, Math.min(1, (y / H - 0.47) / 0.53)) * 0.95;

  interface Blow { b: Beat; n: number; f: number }
  const blow = (at: number): Blow | null => { const n = beats.findIndex(b => at >= b.from && at < b.from + b.span); return n < 0 ? null : { b: beats[n]!, n, f: (at - beats[n]!.from) / beats[n]!.span }; };
  const up = (side: 0 | 1, at: number) => (side ? foes : heroes).filter(a => a.falls > at);
  /** 지금 치는 이와 맞는 이. 여럿이면 번갈아 나선다 */
  const striker = (w: Blow) => { const l = up(w.b.side, w.b.from); return l[w.n % Math.max(1, l.length)] ?? null; };
  const target = (w: Blow) => { const l = up(w.b.side ? 0 : 1, w.b.from); return l.find(a => a.falls < w.b.from + w.b.span) ?? l[(w.n >> 1) % Math.max(1, l.length)] ?? null; };
  /** 막거나 피했는지. 연속 공격은 첫 번째만 막는다 */
  const answer = (w: Blow, i: number): 'block' | 'dodge' | 'hit' => w.b.last ? 'hit' : w.b.move === 'combo' ? (i ? 'hit' : 'block') : w.b.move;

  /** 이 순간의 자리와 동작 */
  const at = (a: Actor, when: number) => {
    const enter = ease((when + 0.55 - a.seed * 0.15) / 2.3), moving = enter < 0.97, w = blow(when), circle = when > CLASH && a.falls > when ? 1 : 0;
    const depth = Math.max(0, a.depth + 0.08 + circle * Math.sin(when * 0.8 + a.side * Math.PI + a.seed) * 0.08), u = metre * shrink(depth);
    let x = W * 0.5 - a.x * u * 0.95 - (1 - enter) * Math.max(W * 0.6, a.tall * u), pose = 0, lean = 0;
    const beast = a.kind === 'beast', idle = beast ? 0 : Math.floor(when * 0.9 + a.seed * 3) % 2 ? 8 : 0;
    if (when >= a.falls) { pose = beast ? (when < a.falls + 0.3 ? 6 : 7) : when < a.falls + 0.45 ? 14 : 15; x -= u * 0.35 * ease((when - a.falls) / 0.45); }
    else if (moving) pose = beast ? 1 + Math.floor(when * 4.5 + a.seed) % 2 : 1 + Math.floor(when * 8 + a.seed * 7) % 4;
    else if (when < CLASH) pose = when > 2.15 && when < 2.95 ? (beast ? 3 : 7) : idle;
    else if (!w) pose = when > FINISH ? (beast ? 3 : 7) : idle;
    else if (w.b.side === a.side && (w.b.last || a === striker(w))) {
      pose = pick(beast ? BITE : w.b.move === 'combo' ? (a.bow ? VOLLEY : COMBO) : a.bow ? BOW : SWING, w.f);
      const c = contacts(w.b).at(-1)!, go = w.f < c ? ease((w.f - 0.1) / (c - 0.1)) : 1 - ease((w.f - c - 0.14) / (0.84 - c));
      if (!a.shot) x += go * u * (beast ? 0.25 + a.tall * 0.08 : 0.62);
      if (beast) lean = (w.f < 0.34 ? -ease(w.f / 0.3) * 0.05 : 0.07 * go) * (a.tall > 4 ? 0.6 : 1);
    } else if (a === target(w)) {
      pose = idle;
      contacts(w.b).forEach((c, i) => {
        const s = (w.f - c) * w.b.span, how = answer(w, i); // 닿은 뒤 지난 초
        if (how === 'hit' ? s >= 0 && s < 0.34 : s > -0.2 && s < 0.28) { pose = beast ? 6 : how === 'block' ? 5 : how === 'dodge' ? 6 : 14; }
        const back = how === 'dodge' ? 0.42 : how === 'block' ? 0.14 : 0.3, k = how === 'dodge' ? s + 0.2 : s;
        if (k > 0 && k < 0.7) x -= u * back * Math.sin(Math.min(1, k / 0.7) * Math.PI);
      });
    } else pose = idle;
    return { x: a.side ? W - x : x, y: floor(depth), u, pose, moving, lean, depth };
  };

  const w = blow(t), by = w && striker(w), to = w && target(w);
  // 닿은 순간에서 지난 초. 막아도 불꽃은 튀지만, 피하면 헛친다
  let since = Infinity, nth = 0;
  if (w) contacts(w.b).forEach((c, i) => { const s = (w.f - c) * w.b.span; if (s >= 0) { since = s; nth = i; } });
  const how = w ? answer(w, nth) : 'hit', struck = since < 0.34 && how !== 'dodge', last = t >= FINISH;
  const shake = struck ? (w!.b.last ? 10 : how === 'block' ? 2.5 : 5) * (0.34 - since) / 0.34 : 0;

  // 카메라: 우리 영웅 가까이에서 시작해 물러나며 상대를 드러내고, 싸우는 둘의 둘레를 천천히 돈다. 마지막 공격에는 다가간다
  const s = ground.naturalWidth ? Math.max(W / ground.naturalWidth, H / ground.naturalHeight) * 1.1 : 1, gw = ground.naturalWidth * s, gh = ground.naturalHeight * s;
  const room = Math.max(0, (gw - W) / 2 / 1.25 - 4), open = 1 - ease((t - 0.5) / 1.7), close = last ? ease((t - FINISH) / 0.6) * (1 - ease((t - FINISH - 1.5) / 1)) : 0, punch = struck ? (0.34 - since) * 0.16 : 0;
  const mean = (l: Actor[]) => l.reduce((n, a) => n + at(a, t).x, 0) / Math.max(1, l.length), mid = t < 1.5 ? 0 : ((by && to ? (at(by, t).x + at(to, t).x) : mean(heroes) + mean(foes)) / 2 - W / 2) * ease((t - 1.5) / 0.8), chase = mid * 0.9; // 싸우는 둘이 밀리면 따라간다
  const turn = (Math.sin((t - 2) * 0.62) * 0.15 * ease((t - 1.5) / 2) + (by ? (by.side ? 0.03 : -0.03) * Math.sin(Math.min(1, w!.f) * Math.PI) : 0)) * W, pan = Math.max(-room, Math.min(room, turn + chase));
  const zoom = 1 + Math.min(1.2, 0.18 + (H * 0.3 / (metre * 1.8) - 1) * 0.6) * open + close * 0.3 + punch + 0.07 * (1 - Math.cos((t - 2) * 0.9)) * (t > 2 ? 1 : 0), eye = W * (0.28 + 0.22 * (1 - open)), high = H * 0.62;

  g.save();
  g.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
  g.translate(eye, high); g.rotate(Math.sin(t * 0.4) * 0.008 + close * 0.02 * (r.won ? -1 : 1)); g.scale(zoom, zoom); g.translate(-eye, -high);
  g.fillStyle = '#3b4634'; g.fillRect(-W, -H, W * 3, H * 3);
  if (ground.naturalWidth) {
    const left = (W - gw) / 2, top = (H - gh) / 2, line = H * 0.47, far = (line - top) / s;
    g.drawImage(ground, 0, 0, ground.naturalWidth, far, left - pan * slide(0), top, gw, line - top);
    g.globalAlpha = Math.min(0.85, open * 0.5 + close); // 뒤쪽은 초점이 흐려진다
    if (g.globalAlpha > 0.02) g.drawImage(haze, 0, 0, haze.width, haze.height * far / ground.naturalHeight, left - pan * slide(0), top, gw, line - top);
    g.globalAlpha = 1;
    // 땅은 가로로 얇게 나누어, 가까울수록 많이 밀리게 그린다
    const end = top + gh, rows = 44, step = (end - line) / rows;
    for (let i = 0; i < rows; i++) { const y = line + i * step; g.drawImage(ground, 0, (y - top) / s, ground.naturalWidth, Math.min(step + 1, end - y) / s, left - pan * slide(y), y, gw, Math.min(step + 1, end - y)); }
  }
  if (night) { g.fillStyle = 'rgba(8,14,52,.55)'; g.fillRect(-W, -H, W * 3, H * 3); }

  const shots: (() => void)[] = [], see = (a: Actor, when: number) => { const p = at(a, when); return { ...p, x: p.x - pan * slide(p.y) }; };
  const cell = (a: Actor, p: number) => [p % a.cell.cols * a.cell.w, Math.floor(p / a.cell.cols) * a.cell.h] as const;
  for (const a of actors.toSorted((p, q) => at(q, t).depth - at(p, t).depth)) {
    const now = see(a, t), { x, y, u, pose, moving } = now, h = a.tall * u * a.size, wide = h * a.cell.w / a.cell.h, flip = a.side && a.kind !== 'beast' ? -1 : 1; // 몬스터는 처음부터 왼쪽을 보고 있다
    // 발을 디딜 때마다 이는 먼지
    for (let i = 0; i < 5; i++) {
      const born = (Math.floor(t / 0.16) - i) * 0.16, age = (t - born) / 0.8, p = born > 0 ? at(a, born) : null, q = p && at(a, born + 0.03);
      if (!p || !q || age >= 1 || Math.abs(q.x - p.x) < u * 0.02) continue;
      g.fillStyle = `rgba(190,172,140,${0.22 * (1 - age)})`; g.beginPath(); g.ellipse(p.x - pan * slide(p.y) - (a.side ? -1 : 1) * age * u * 0.15, p.y - age * u * 0.12, u * (0.1 + age * 0.26) * Math.sqrt(a.tall / 1.8), u * (0.05 + age * 0.13) * Math.sqrt(a.tall / 1.8), 0, 0, 7); g.fill();
    }
    // 발밑의 짙은 그늘과, 왼쪽 위의 해가 땅에 눕힌 그림자
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x, y - h * 0.01, h * (a.kind === 'beast' ? 0.38 : 0.2), h * 0.032, 0, 0, 7); g.fill();
    const [cx, cy] = cell(a, pose), bounce = moving && a.kind === 'hero' ? Math.abs(Math.sin(t * 12.5 + a.seed * 5)) * h * 0.02 : 0;
    g.save(); g.translate(x, y); g.transform(1, 0, -0.75, 0.3, 0, 0); g.scale(flip, 1); g.globalAlpha = night ? 0.22 : 0.42;
    g.drawImage(a.dark, cx / 4, cy / 4, a.cell.w / 4, a.cell.h / 4, -wide / 2, -h, wide, h); g.restore();
    if (!a.img.naturalWidth) continue;
    const body = (p: typeof now, alpha: number) => {
      const [sx, sy] = cell(a, p.pose), idle = p.pose === 0 || p.pose === 8 ? Math.sin(t * 3.2 + a.seed * 9) * 0.008 : 0;
      g.save(); g.globalAlpha = alpha; g.translate(p.x, p.y); g.rotate(p.lean * (a.side ? -1 : 1)); g.scale(flip, 1 + idle);
      g.drawImage(a.img, sx, sy, a.cell.w, a.cell.h, -wide / 2, -h - bounce, wide, h); g.restore();
    };
    // 빠르게 칠 때는 지나온 자리에 잔상이 남고, 동작이 바뀔 때는 앞 동작과 잠깐 섞인다
    if (a === by && since > -0.1 && since < 0.16) for (const d of [0.09, 0.05]) body(see(a, t - d), 0.22);
    const old = see(a, Math.max(0, t - 0.03));
    if (old.pose !== pose) { body({ ...now, pose: old.pose }, 0.4); body(now, 1); } else body(now, 1);
    // 쏘는 이들의 화살과 마법
    if (a.shot && w && a === by) for (const c of contacts(w.b)) {
      const f = (w.f - c + 0.14) / 0.14, aim = to ? see(to, t) : null;
      if (f > 0 && f < 1 && aim && to) shots.push(() => {
        const ey = aim.y - Math.min(to.tall, 2.4) * aim.u * 0.55, from = y - h * 0.6, sx = x + (aim.x - x) * f, sy = from + (ey - from) * f - Math.sin(f * Math.PI) * 6;
        g.save(); g.translate(sx, sy); g.rotate(Math.atan2(ey - from - Math.cos(f * Math.PI) * 12, aim.x - x));
        if (a.shot !== ARROW) { g.globalCompositeOperation = 'lighter'; const r = u * 0.28, q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, '#fff'); q.addColorStop(0.35, a.shot!); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }
        else { g.strokeStyle = a.shot!; g.lineWidth = Math.max(1.5, u * 0.018); g.beginPath(); g.moveTo(-u * 0.3, 0); g.lineTo(u * 0.12, 0); g.stroke(); }
        g.restore(); });
    }
  }
  for (const s of shots) s();

  // 닿는 순간의 불꽃과 베는 자국. 피하면 베는 자국만 남는다
  if (w && by && to && since < 0.34) {
    const { x, y, u } = see(to, t), f = since / 0.34, size = u * Math.max(1, Math.min(3, by.tall * 0.45)) * (w.b.last ? 1.5 : how === 'block' ? 0.7 : 1), dir = w.b.side ? 1 : -1, cx = x + dir * u * 0.3, cy = y - Math.min(to.tall, by.tall * 1.1) * u * 0.6, warm = how === 'block' ? '190,215,255' : '255,150,50';
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (how !== 'dodge') {
      const q = g.createRadialGradient(cx, cy, 0, cx, cy, size * 0.8);
      q.addColorStop(0, `rgba(255,240,200,${1 - f})`); q.addColorStop(0.3, `rgba(${warm},${0.6 * (1 - f)})`); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q; g.fillRect(cx - size, cy - size, size * 2, size * 2);
    }
    if (!by.shot) { // 초승달 모양의 베는 자국
      const reach = 0.55 * Math.min(1, f * 2.5), a0 = dir > 0 ? 0.72 : -0.28, [p, q] = (nth ? [a0 + 0.55 - reach, a0 + 0.55] : [a0, a0 + reach]).map(v => v! * Math.PI) as [number, number], ox = cx + dir * size * 0.8;
      const s = g.createLinearGradient(0, cy - size, 0, cy + size); s.addColorStop(nth ? 0 : 1, `rgba(255,250,230,${0.75 * (1 - f)})`); s.addColorStop(nth ? 1 : 0, 'rgba(255,220,160,0)');
      g.fillStyle = s; g.beginPath(); g.ellipse(ox, cy, size * 0.92, size, 0, p, q); g.ellipse(ox + dir * size * 0.16, cy, size * 0.84, size * 0.95, 0, q, p, true); g.fill();
    }
    if (how !== 'dodge') for (let i = 0; i < 18; i++) { const an = i * 2.4 + w.n, d = size * (0.2 + f * (0.5 + (i * 0.618) % 1 * 0.8)); g.fillStyle = `rgba(${how === 'block' ? '220,232,255' : `255,${170 + i * 4},90`},${1 - f})`; g.fillRect(cx + Math.cos(an) * d, cy + Math.sin(an) * d + f * f * size * 0.4, 2.5, 2.5); }
    g.restore();
  }
  // 카메라 바로 앞을 떠다니는 티끌. 가장 많이 밀려 앞뒤의 거리가 드러난다
  for (let i = 0; i < 16; i++) { const px = ((i * 0.618 + t * 0.03 * (1 + i % 3)) % 1.2 - 0.1) * W - pan * 1.9, py = H * (0.35 + (i * 0.377) % 0.6) - Math.sin(t * 0.7 + i) * 12; g.fillStyle = `rgba(255,236,200,${0.1 + 0.08 * Math.sin(t + i * 2)})`; g.beginPath(); g.arc(px, py, 1.5 + i % 4, 0, 7); g.fill(); }
  g.restore();
  // 가장자리를 눌러 가운데의 싸움에 눈이 가게 한다
  const rim = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.45, W / 2, H * 0.55, Math.hypot(W, H) * 0.6); rim.addColorStop(0, '#0000'); rim.addColorStop(1, '#000a'); g.fillStyle = rim; g.fillRect(0, 0, W, H);

  // 양쪽에 남은 힘. 싸우는 동안 기록의 라운드를 따라 줄어든다
  const step = Math.max(0, Math.min(1, (t - CLASH) / (FELL - CLASH))) * r.rounds.length, i = Math.floor(step), full: [number, number] = [headcount(r.sent), headcount(r.enemy)];
  const mark = (n: number, s: 0 | 1) => n <= 0 ? full[s] : r.rounds[Math.min(n, r.rounds.length) - 1]?.[s] ?? full[s];
  const many = full[1] > 5, gone = (s: 0 | 1) => { const v = mark(i, s) + (mark(i + 1, s) - mark(i, s)) * (step - i); return full[s] ? v / full[s] : 0; };
  const bar = [gone(0), many ? gone(1) : 1 - (1 - (r.won ? 0 : r.health / 100)) * step / Math.max(1, r.rounds.length)], top = Math.max(16, H * 0.075) + 40, width = W * 0.42;
  bar.forEach((v, s) => {
    const x = s ? W - 14 - width : 14;
    g.fillStyle = '#000a'; g.fillRect(x - 2, top - 2, width + 4, 14);
    g.fillStyle = s ? '#d2503c' : '#6fbf5a'; const w = width * Math.max(0, Math.min(1, v)); g.fillRect(s ? x + width - w : x, top, w, 10);
  });
}
