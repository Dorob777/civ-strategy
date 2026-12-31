/* 전투 장면: 끝난 전투의 기록을 전체 화면에서 몇 초 동안 다시 싸워 보인다. 승패와 남은 병력은 기록 그대로다.
   크기는 실제 키(미터)의 비율이다. 큰 상대일수록 화면이 멀어져 영웅이 작아 보인다 */
import { useEffect, useRef, useState } from 'react';
import { CONTENT } from '../content/index.ts';
import { headcount, isNight, monster, realm, type GameState, type Look, type Report } from '../core/sim.ts';
import { amountText, num } from './parts.tsx';
import { landAt } from './World.tsx';

/** 종족의 키(m): 남, 여 */
const TALL: Record<string, [number, number]> = { human: [1.8, 1.7], elf: [1.88, 1.76], darkelf: [1.82, 1.74], dwarf: [1.4, 1.32], orc: [2.15, 1.98], beast: [2.05, 1.8], dragon: [2.2, 2], angel: [1.95, 1.84], demon: [2.05, 1.88], undead: [1.88, 1.76] };
/** 몬스터가 서 있을 때의 높이(m) */
const BIG: Record<string, number> = { slime: 1.3, wolf: 1.4, boar: 1.5, goblin: 1.3, spider: 1.9, skeleton: 1.8, troll: 3.2, golem: 3.8, salamander: 1.6, minotaur: 3, boss1: 2.2, boss2: 3.2, boss3: 4.2, boss4: 5, boss5: 3.2, boss6: 5.2, boss7: 2.8, boss8: 6.5, boss9: 7.5, boss10: 9 };
/** 동작 그림: 칸의 크기와, 서 있는 몸이 칸에서 차지하는 높이. 칸의 순서는 hero: 자세 달리기 달리기 치켜듦 내려침 외침 맞음 무릎, beast: 자세 공격 쓰러짐 */
const HERO = { w: 540, h: 440, cols: 4 }, BEAST = { w: 560, h: 420, cols: 3 };
const HEAD: Record<string, number> = { 'human-m': 0.84, 'human-f': 0.87, 'orc-m': 0.935, 'orc-f': 0.957, 'elf-m': 0.89, 'elf-f': 0.83, 'darkelf-m': 0.85, 'darkelf-f': 0.9, 'dwarf-m': 0.98, 'dwarf-f': 0.89, 'beast-m': 0.91, 'beast-f': 0.855, 'dragon-m': 0.76, 'dragon-f': 0.985, 'angel-m': 0.936, 'angel-f': 0.9, 'demon-m': 0.92, 'demon-f': 0.98, 'undead-m': 0.93, 'undead-f': 0.93 };
const ARROW = '#e9d9b0', SHOT: Record<string, string> = { bow: ARROW, crossbow: ARROW, mage: '#7fc4ff', warlock: '#c57bff' };
const LAST = 7.2, CLASH = 1.9, FINISH = 5.6; // 초

interface Actor {
  img: HTMLImageElement; cell: { w: number; h: number; cols: number }; kind: 'hero' | 'beast'; side: 0 | 1; x: number; depth: number; size: number;
  tall: number; seed: number; falls: number; shot: string | null; name: string;
}

const load = (src: string) => new Promise<HTMLImageElement>(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(i); i.src = src; });
const ease = (p: number) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };

/** 이 전투에 나오는 영웅과 몬스터. 병사는 그리지 않는다 */
async function cast(state: GameState, r: Report): Promise<Actor[]> {
  const prey = monster(state, CONTENT, Object.keys(r.enemy)[0] ?? ''), list: Promise<Actor>[] = [];
  const add = (src: string, a: Omit<Actor, 'img' | 'seed'>) => { const seed = list.length * 0.37; list.push(load(src).then(img => ({ ...a, img, seed }))); };
  const hero = (h: Look, side: 0 | 1, i: number, n: number, falls: number) => {
    const key = `${h.raceId}-${h.sex}`, tall = TALL[h.raceId]?.[h.sex === 'm' ? 0 : 1] ?? 1.8;
    // 여럿이면 앞뒤로 엇갈려 선다
    add(`a-${key}.webp`, { cell: HERO, kind: 'hero', side, x: (n > 1 ? 0.9 + (i % 4) * 0.6 + (i > 3 ? 0.3 : 0) : 0.85) + (prey?.boss ? (BIG[prey.art.slice(2)] ?? 2) * 0.2 : 0), depth: n > 1 ? (i * 0.37) % 1 * 0.6 : 0.1, size: 1 / (HEAD[key] ?? 0.86), tall, falls, shot: SHOT[h.classId] ?? null, name: h.name });
  };
  // 영웅이 없는 성이나 자원지는 이름 없는 수비대장이 지킨다
  const guard = (raceId: string): Look => ({ name: '', raceId, sex: 'm', classId: 'sword', level: 1 }), ours = r.heroes.length ? r.heroes : [guard(state.factions[r.ownerId]!.raceId)];
  ours.forEach((h, i) => hero(h, 0, i, ours.length, r.won ? Infinity : FINISH + 0.35 + i * 0.08));
  if (prey) {
    const n = Math.min(5, prey.count), key = prey.art.slice(2);
    for (let i = 0; i < n; i++) add(`a-${prey.art}.webp`, { cell: BEAST, kind: 'beast', side: 1, x: prey.boss ? 0.5 + (BIG[key] ?? 2) * 0.2 : 0.9 + (i % 3) * 0.7, depth: n > 1 ? 0.1 + (i * 0.43) % 1 * 0.8 : 0.2, size: 1.15, tall: BIG[key] ?? 2, falls: r.won ? (prey.count > 1 && i ? CLASH + i * 0.8 : FINISH + 0.35) : Infinity, shot: null, name: i ? '' : prey.name });
  } else hero(r.rival ?? guard('human'), 1, 0, 1, r.won ? FINISH + 0.35 : Infinity);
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
      const draw = (at: number) => {
        if (!alive) return;
        const k = clock.current;
        k.from ||= at;
        const t = k.skip ? LAST : Math.min(LAST, (at - k.from) / 1000);
        const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight;
        if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint(g, W, H, t, ground, actors, r, isNight(now, CONTENT, r.tick));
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

function paint(g: CanvasRenderingContext2D, W: number, H: number, t: number, ground: HTMLImageElement, actors: Actor[], r: Report, night: boolean) {
  const heroes = actors.filter(a => a.kind === 'hero' && a.side === 0), foes = actors.filter(a => a.side === 1), most = Math.max(...actors.map(a => a.tall));
  // 1미터의 크기: 사람끼리는 화면 높이의 3분의 1쯤, 거대한 상대는 화면에 다 들어오게
  const metre = Math.min(H * 0.34 / 1.9, W * 0.5 / 1.4, H * 0.6 / most, W * 0.85 / most, W * 0.5 / (Math.max(0, ...heroes.map(a => a.x)) + 0.55));
  // 먼저 우리 영웅을 가까이 보여 주고 물러나며 상대를 드러낸다
  const near = 1 + Math.min(1.2, 0.18 + (H * 0.3 / (metre * 1.8) - 1) * 0.6) * (1 - ease((t - 0.3) / 1.1));
  const beats = Math.floor((FINISH - CLASH) / 0.62), beat = t < CLASH ? -1 : Math.min(beats, Math.floor((t - CLASH) / 0.62)), within = t < CLASH ? 0 : t >= FINISH ? Math.min(1, (t - FINISH) / 0.75) : ((t - CLASH) % 0.62) / 0.62;
  const last = t >= FINISH, turn: 0 | 1 = last ? (r.won ? 0 : 1) : beat % 2 === 0 ? 0 : 1; // 지금 치는 쪽
  const struck = beat >= 0 && within > 0.45 && within < 0.8, shake = struck && t < FINISH + 0.75 ? (last ? 9 : 4) * (0.8 - within) / 0.35 : 0;
  const floor = (depth: number) => H * (0.73 - depth * 0.18), shrink = (depth: number) => 1 - depth * 0.42;

  g.save();
  g.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
  g.translate(W * 0.28, H * 0.62); g.scale(near, near); g.translate(-W * 0.28, -H * 0.62);
  if (ground.naturalWidth) { const s = Math.max(W / ground.naturalWidth, H / ground.naturalHeight) * 1.06; g.drawImage(ground, (W - ground.naturalWidth * s) / 2, (H - ground.naturalHeight * s) / 2, ground.naturalWidth * s, ground.naturalHeight * s); } else { g.fillStyle = '#3b4634'; g.fillRect(-W, -H, W * 3, H * 3); }

  if (night) { g.fillStyle = 'rgba(8,14,52,.55)'; g.fillRect(-W, -H, W * 3, H * 3); }

  const shots: (() => void)[] = [];
  /** 이 순간 화면의 자리 */
  const place = (a: Actor) => {
    const u = metre * shrink(a.depth), edge = W * 0.5 - a.x * u * 0.95, enter = ease((t - a.seed * 0.15) / 1.25), out = Math.max(W * 0.75, a.tall * u);
    let x = edge - (1 - enter) * out;
    if (a.falls > t) {
      if (turn === a.side && beat >= 0 && !a.shot) x += Math.sin(Math.min(1, within / 0.9) * Math.PI) * u * (a.kind === 'beast' ? 0.25 + a.tall * 0.08 : 0.55);
      if (turn !== a.side && struck) x -= u * 0.22 * (0.8 - within) / 0.35;
    }
    return { x: a.side ? W - x : x, y: floor(a.depth), u, moving: enter < 0.98 };
  };
  const pose = (a: Actor, moving: boolean): number => {
    const fell = t >= a.falls;
    if (a.kind !== 'hero') return fell ? 2 : beat >= 0 && turn === a.side && within > 0.3 && within < 0.85 ? 1 : 0;
    if (fell) return t < a.falls + 0.25 ? 6 : 7;
    if (moving) return 1 + Math.floor(t * 7 + a.seed) % 2;
    if (t < CLASH) return t > 1.35 ? 5 : 0;
    if (last && within >= 1) return 5;
    if (turn === a.side) return within < 0.38 ? 3 : within < 0.85 ? 4 : 0;
    return struck ? 6 : 0;
  };

  for (const a of actors.toSorted((p, q) => q.depth - p.depth)) {
    const { x, y, u, moving } = place(a), p = pose(a, moving), h = a.tall * u * a.size, w = h * a.cell.w / a.cell.h;
    g.save();
    g.translate(x, y);
    // 발밑의 그림자
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(0, -h * 0.01, h * (a.kind === 'beast' ? 0.42 : 0.26), h * 0.04, 0, 0, 7); g.fill();
    if (a.side && a.kind !== 'beast') g.scale(-1, 1); // 몬스터는 처음부터 왼쪽을 보고 있다
    const bounce = moving ? Math.abs(Math.sin(t * 11 + a.seed * 5)) * h * 0.02 : 0, breath = p === 0 ? 1 + Math.sin(t * 3.2 + a.seed * 9) * 0.008 : 1;
    g.scale(1, breath);
    if (a.img.naturalWidth) g.drawImage(a.img, p % a.cell.cols * a.cell.w, Math.floor(p / a.cell.cols) * a.cell.h, a.cell.w, a.cell.h, -w / 2, -h - bounce, w, h);
    g.restore();
    // 쏘는 이들의 화살과 마법
    if (a.shot && a.falls > t && t >= CLASH && turn === a.side) {
      const f = (within - 0.2) / 0.3, to = a.side ? W * 0.24 : W * 0.76;
      if (f > 0 && f < 1) shots.push(() => { const sx = x + (to - x) * f, sy = y - h * 0.62 - Math.sin(f * Math.PI) * 4, glow = a.shot !== ARROW;
        g.save(); g.translate(sx, sy); g.rotate(Math.atan2(-Math.cos(f * Math.PI) * 8, to - x));
        if (glow) { g.globalCompositeOperation = 'lighter'; const r = u * 0.28, q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, '#fff'); q.addColorStop(0.35, a.shot!); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }
        else { g.strokeStyle = a.shot!; g.lineWidth = Math.max(1.5, u * 0.018); g.beginPath(); g.moveTo(-u * 0.3, 0); g.lineTo(u * 0.12, 0); g.stroke(); }
        g.restore(); });
    }
  }
  for (const s of shots) s();

  // 맞는 순간의 불꽃과 베는 자국
  if (struck) {
    const hit = turn ? heroes[beat % Math.max(1, heroes.length)] ?? actors.find(a => a.side === 0) : foes[0] ?? actors.find(a => a.side === 1), by = turn ? foes[0] : heroes[beat % Math.max(1, heroes.length)];
    if (hit) {
      const { x, y, u } = place(hit), f = (within - 0.45) / 0.35, cy = y - Math.min(hit.tall, (by?.tall ?? 1.8) * 1.1) * u * 0.6, size = u * Math.max(1, Math.min(3, (by?.tall ?? 1.8) * 0.45)) * (last ? 1.5 : 1), dir = turn ? 1 : -1, cx = x + dir * u * 0.3;
      g.save();
      g.globalCompositeOperation = 'lighter';
      const q = g.createRadialGradient(cx, cy, 0, cx, cy, size * 0.8);
      q.addColorStop(0, `rgba(255,240,200,${1 - f})`); q.addColorStop(0.3, `rgba(255,150,50,${0.6 * (1 - f)})`); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q; g.fillRect(cx - size, cy - size, size * 2, size * 2);
      if (!by?.shot) { g.strokeStyle = `rgba(255,250,230,${0.9 * (1 - f)})`; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.lineWidth = size * 0.07 * (1 - f) * (1 - i * 0.25); g.beginPath(); g.ellipse(cx + dir * size * 0.8, cy, size * (0.75 + i * 0.09), size * 0.95, 0, dir > 0 ? Math.PI * 0.75 : -Math.PI * 0.25, dir > 0 ? Math.PI * (0.75 + 0.5 * Math.min(1, f * 2.5)) : Math.PI * (-0.25 + 0.5 * Math.min(1, f * 2.5))); g.stroke(); } }
      for (let i = 0; i < 14; i++) { const an = i * 2.4 + beat, d = size * (0.2 + f * (0.5 + (i * 0.618) % 1 * 0.8)); g.fillStyle = `rgba(255,${170 + i * 5},90,${1 - f})`; g.fillRect(cx + Math.cos(an) * d, cy + Math.sin(an) * d + f * f * size * 0.4, 2.5, 2.5); }
      g.restore();
    }
  }
  g.restore();

  // 양쪽에 남은 힘. 싸우는 동안 기록의 라운드를 따라 줄어든다
  const step = Math.max(0, Math.min(1, (t - CLASH) / (FINISH + 0.4 - CLASH))) * r.rounds.length, i = Math.floor(step), full: [number, number] = [headcount(r.sent), headcount(r.enemy)];
  const at = (n: number, s: 0 | 1) => n <= 0 ? full[s] : r.rounds[Math.min(n, r.rounds.length) - 1]?.[s] ?? full[s];
  const many = full[1] > 5, gone = (s: 0 | 1) => { const v = at(i, s) + (at(i + 1, s) - at(i, s)) * (step - i); return full[s] ? v / full[s] : 0; };
  const bar = [gone(0), many ? gone(1) : 1 - (1 - (r.won ? 0 : r.health / 100)) * step / Math.max(1, r.rounds.length)], top = Math.max(16, H * 0.075) + 40, width = W * 0.42;
  bar.forEach((v, s) => {
    const x = s ? W - 14 - width : 14;
    g.fillStyle = '#000a'; g.fillRect(x - 2, top - 2, width + 4, 14);
    g.fillStyle = s ? '#d2503c' : '#6fbf5a'; const w = width * Math.max(0, Math.min(1, v)); g.fillRect(s ? x + width - w : x, top, w, 10);
  });
}
