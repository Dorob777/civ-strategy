/* 전투 장면: 끝난 전투의 기록을 전체 화면에서 몇 초 동안 다시 싸워 보인다. 승패와 남은 병력은 기록 그대로다.
   크기는 실제 키(미터)의 비율이다. 큰 상대일수록 화면이 멀어져 영웅이 작아 보인다 */
import { useEffect, useRef, useState } from 'react';
import { CONTENT } from '../content/index.ts';
import { headcount, isNight, monster, realm, type GameState, type Look, type Report } from '../core/sim.ts';
import { BONES } from './bones.ts';
import { CLASH, FINISH, LAST, fight, sample, type Fight, type Frame } from './fight.ts';
import { amountText, num } from './parts.tsx';
import { stage, VIEW, type Doll, type Stage } from './puppet.ts';
import { ARMS, blend, pose, solve, type Act, type Pose } from './rig.ts';
import { landAt } from './World.tsx';

/** 종족의 키(m): 남, 여 */
const TALL: Record<string, [number, number]> = { human: [1.8, 1.7], elf: [1.88, 1.76], darkelf: [1.82, 1.74], dwarf: [1.4, 1.32], orc: [2.15, 1.98], beast: [2.05, 1.8], dragon: [2.2, 2], angel: [1.95, 1.84], demon: [2.05, 1.88], undead: [1.88, 1.76] };
/** 몬스터가 서 있을 때의 높이(m) */
const BIG: Record<string, number> = { slime: 1.3, wolf: 1.4, boar: 1.5, goblin: 1.3, spider: 1.9, skeleton: 1.8, troll: 3.2, golem: 3.8, salamander: 1.6, minotaur: 3, boss1: 2.2, boss2: 3.2, boss3: 4.2, boss4: 5, boss5: 3.2, boss6: 5.2, boss7: 2.8, boss8: 6.5, boss9: 7.5, boss10: 9 };
/** 몬스터 동작 그림의 칸: 0 자세, 1~2 걷기, 3 움츠림, 4 공격, 5 따라감, 6 맞음, 7 쓰러짐 */
const BEAST = { w: 560, h: 420, cols: 4 };
/** 거친 종족은 검은 쇠 무기를, 나머지는 은빛 무기를 든다 */
const DARK = ['orc', 'beast', 'demon', 'undead', 'dragon', 'darkelf'];
const MAGIC: Record<string, string> = { frost: '#7fc4ff', curse: '#c57bff' };
const FELL = FINISH + 1.7 * 0.42, SLOW = 0.5, DRAG = 0.38; // 마지막 공격이 닿는 때, 그 둘레에서 느리게 보이는 길이(초)와 빠르기
const END = LAST + SLOW / DRAG - SLOW;
/** 화면의 시간을 싸움의 시간으로 바꾼다. 승부가 갈리는 순간은 느리게 흐른다 */
const warp = (s: number) => { const a = FELL - 0.2; return s < a ? s : s < a + SLOW / DRAG ? a + (s - a) * DRAG : s - SLOW / DRAG + SLOW; };

/** doll: 뼈대로 움직이는 영웅, dark: 그림자가 될 윤곽(몬스터). reach: 무기가 닿는 거리(m) */
interface Actor { img: HTMLImageElement; dark: HTMLCanvasElement | null; doll: Doll | null; side: 0 | 1; tall: number; reach: number; seed: number; falls: number; shot: string | null; name: string }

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
  const hero = async (h: Look, side: 0 | 1, i: number, falls: number): Promise<Actor> => {
    const key = `${h.raceId}-${h.sex}`, tall = TALL[h.raceId]?.[h.sex === 'm' ? 0 : 1] ?? 1.8, cell = h.face ?? 0, arms = ARMS[h.classId] ?? ARMS.sword!, [img, held] = await Promise.all([load(`a-${key}.webp`), load(`arms-${DARK.includes(h.raceId) ? 'dark' : 'light'}.webp`)]);
    return { img, dark: null, doll: { img, cell, bones: (BONES[key] ?? BONES['human-m']!)[cell]!, arms: held, classId: h.classId }, side, tall, reach: 0.72 + arms.long * tall * 0.42, seed: i * 0.37 + side * 0.5, falls, shot: arms.shot ?? null, name: h.name };
  };
  // 영웅이 없는 성이나 자원지는 이름 없는 수비대장이 지킨다
  const guard = (raceId: string): Look => ({ name: '', raceId, sex: 'm', classId: 'sword', level: 1 }), ours = r.heroes.length ? r.heroes : [guard(state.factions[r.ownerId]!.raceId)];
  ours.forEach((h, i) => list.push(hero(h, 0, i, r.won ? Infinity : FELL + i * 0.12)));
  if (prey) {
    const n = Math.min(5, prey.count), tall = BIG[prey.art.slice(2)] ?? 2;
    for (let i = 0; i < n; i++) list.push(load(`a-${prey.art}.webp`).then(img => ({ img, dark: shade(img), doll: null, side: 1, tall, reach: 0.9 + tall * 0.3, seed: 0.5 + i * 0.37, falls: r.won ? (prey.count > 1 && i ? CLASH + i * 2 : FELL) : Infinity, shot: null, name: i ? '' : prey.name })));
  } else list.push(hero(r.rival ?? guard('human'), 1, 0, r.won ? FELL : Infinity));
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
    let alive = true, frame = 0, dolls: Stage | null = null;
    const c = canvas.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    clock.current = { from: 0, skip: still };
    void Promise.all([load(backdrop(now, r)), cast(now, r), Promise.all(['spark', 'dust', 'frost', 'curse'].map(async n => [n, await load(`fx-${n}.webp`)] as const))]).then(([ground, actors, fx]) => {
      if (!alive) return;
      dolls = stage(actors.flatMap(a => a.doll ?? []));
      const war = fight(r.tick, r.won, actors.map(a => ({ side: a.side, ranged: !!a.shot, beast: !a.doll, size: a.tall, reach: a.reach, falls: a.falls }))), effects = Object.fromEntries(fx), haze = document.createElement('canvas'); // 가까이 볼 때 뒤를 흐린다. 작게 줄였다 키우면 흐려진다
      haze.width = 56; haze.height = 84; if (ground.naturalWidth) haze.getContext('2d')!.drawImage(ground, 0, 0, 56, 84);
      const draw = (at: number) => {
        if (!alive) return;
        const k = clock.current;
        k.from ||= at;
        const s = k.skip ? END : Math.min(END, (at - k.from) / 1000);
        const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight;
        if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint(g, W, H, warp(s), ground, haze, actors, war, dolls, effects, r, isNight(now, CONTENT, r.tick));
        if (s < END) frame = requestAnimationFrame(draw); else setOver(true);
      };
      frame = requestAnimationFrame(draw);
    });
    return () => { alive = false; cancelAnimationFrame(frame); dolls?.close(); };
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

const BITE: [number, number][] = [[0.34, 3], [0.58, 4], [0.8, 5], [1, 0]];

/** 싸움의 기록 한 순간을 영웅의 몸짓으로 */
function act(f: Frame): Act {
  switch (f.deed) {
    case 'attack': return { kind: 'attack', f: f.since / f.span, combo: f.combo };
    case 'hurt': return { kind: 'hit', since: f.since };
    case 'fall': case 'block': case 'dodge': return { kind: f.deed, since: f.since };
    case 'step': return { kind: 'step', far: f.x, fast: f.push };
    default: return { kind: f.deed };
  }
}

function paint(g: CanvasRenderingContext2D, W: number, H: number, t: number, ground: HTMLImageElement, haze: HTMLCanvasElement, actors: Actor[], war: Fight, dolls: Stage | null, fx: Record<string, HTMLImageElement>, r: Report, night: boolean) {
  const most = Math.max(...actors.map(a => a.tall)), metre = Math.min(H * 0.34 / 1.9, W / 4.7, H * 0.6 / most, W * 0.8 / most); // 1미터의 크기. 모두가 화면에 들어오게
  const floor = (z: number) => H * (0.73 - z * 0.16), shrink = (z: number) => 1 - z * 0.34, frame = (i: number, at: number) => sample(war.frames[i]!, at);
  /** 화면의 높이 y에 있는 땅이 카메라를 따라 밀리는 정도. 먼 곳은 적게, 가까운 곳은 많이 밀려 깊이가 느껴진다 */
  const slide = (y: number) => 0.3 + Math.max(0, Math.min(1, (y / H - 0.47) / 0.53)) * 0.95;
  /** 여러 순간을 섞어 동작이 끊기지 않는다 */
  // 공격 중에는 현재 시각을 그대로 쓰고 동작 경계에서만 이전 자세를 섞는다
  const moves = (i: number, at: number): Pose => {
    const a = actors[i]!, now = frame(i, Math.max(0, at)), id = a.doll!.classId;
    const sample = (f: Frame, d: number) => pose(id, a.side && f.deed === 'step' ? { kind: 'step', far: -f.x, fast: -f.push } : act(f), at - d + a.seed * 9);
    const current = sample(now, 0);
    if (now.deed === 'attack' && now.since >= 0.1) return current;
    return blend([0, 0.025, 0.05, 0.075, 0.1].map(d => {
      if (!d || (now.deed === 'attack' && d <= now.since)) return current;
      const p = sample(frame(i, Math.max(0, at - d)), d);
      // 철퇴를 한 바퀴 돌린 뒤 기본 자세로 섞을 때 역회전을 막는다
      if (id === 'mace') for (const k of ['arm', 'aim'] as const) p[k] += 360 * Math.round((current[k] - p[k]) / 360);
      return p;
    }));
  };

  // 카메라: 서로 가장 가까이 맞선 이들을 가운데에 두고, 멀어지면 물러나고 붙으면 다가간다. 마지막 공격에는 더 다가간다
  let wide = 0, heart = 0; const deep = actors.reduce((n, _, i) => n + frame(i, t).z, 0) / actors.length, near = metre * shrink(deep); const looks = [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45];
  for (const d of looks) { const at = Math.max(1.4, Math.min(LAST, t + d)), up = actors.map((a, i) => ({ x: frame(i, at).x, half: a.doll ? 0.68 : a.tall * 0.55, on: a.falls > Math.min(FINISH - 0.5, at - 1.2) })).filter(a => a.on), lo = Math.min(...up.map(a => a.x - a.half)), hi = Math.max(...up.map(a => a.x + a.half)); wide += (hi - lo) / looks.length; heart += (lo + hi) / 2 / looks.length; }
  const hard = war.blows.reduce((n, b) => { const s = t - b.at; return s >= 0 && s < 0.3 && b.how !== 'dodge' ? Math.max(n, (b.last ? 1.6 : b.how === 'hit' ? 0.4 + b.hard * 0.5 : 0.35) * (1 - s / 0.3)) : n; }, 0);
  const s = ground.naturalWidth ? Math.max(W / ground.naturalWidth, H / ground.naturalHeight) * 1.1 : 1, gw = ground.naturalWidth * s, gh = ground.naturalHeight * s, room = Math.max(0, (gw - W) / 2 / 1.25 - 4);
  const close = ease((t - FINISH) / 0.7) * (1 - ease((t - FINISH - 1.7) / 1)), pan = Math.max(-room, Math.min(room, (heart * near + Math.sin(t * 0.55) * W * 0.03) / slide(floor(deep)))), open = 1 - ease((t - 0.2) / 1.8);
  const zoom = Math.max(1, Math.min(2.2, W * 0.98 / (wide * near))) * (1 + close * 0.12 + open * 0.15) + hard * 0.035, eye = W * 0.5, high = H * 0.68;

  g.save();
  g.translate(Math.sin(t * 90) * hard * 6, Math.cos(t * 77) * hard * 6);
  g.translate(eye, high); g.rotate(Math.sin(t * 0.4) * 0.008 + close * 0.02 * (r.won ? -1 : 1)); g.scale(zoom, zoom); g.translate(-eye, -high);
  g.fillStyle = '#3b4634'; g.fillRect(-W, -H, W * 3, H * 3);
  if (ground.naturalWidth) {
    const left = (W - gw) / 2, top = (H - gh) / 2, line = H * 0.47, far = (line - top) / s;
    g.drawImage(ground, 0, 0, ground.naturalWidth, far, left - pan * slide(0), top, gw, line - top);
    g.globalAlpha = Math.min(0.85, (zoom - 1) * 0.5 + close * 0.5); // 뒤쪽은 초점이 흐려진다
    if (g.globalAlpha > 0.02) g.drawImage(haze, 0, 0, haze.width, haze.height * far / ground.naturalHeight, left - pan * slide(0), top, gw, line - top);
    g.globalAlpha = 1;
    // 땅은 가로로 얇게 나누어, 가까울수록 많이 밀리게 그린다
    const end = top + gh, rows = 44, step = (end - line) / rows;
    for (let i = 0; i < rows; i++) { const y = line + i * step; g.drawImage(ground, 0, (y - top) / s, ground.naturalWidth, Math.min(step + 1, end - y) / s, left - pan * slide(y), y, gw, Math.min(step + 1, end - y)); }
  }
  if (night) { g.fillStyle = 'rgba(8,14,52,.55)'; g.fillRect(-W, -H, W * 3, H * 3); }

  /** 이 순간 화면에서의 자리 */
  const spot = (i: number, at: number) => { const f = frame(i, at), y = floor(f.z), u = metre * shrink(f.z); return { f, x: W / 2 + f.x * u - pan * slide(y), y, u }; };
  /** 효과 그림(16장)의 한 장면 */
  const puff = (name: string, p: number, x: number, y: number, size: number, light = true): boolean => { const i = fx[name]; if (!i?.naturalWidth || p < 0 || p >= 1) return !!i?.naturalWidth; const n = Math.floor(p * 16), c = i.naturalWidth / 4; g.globalCompositeOperation = light ? 'lighter' : 'source-over'; g.drawImage(i, n % 4 * c, Math.floor(n / 4) * c, c, c, x - size / 2, y - size / 2, size, size); g.globalCompositeOperation = 'source-over'; return true; };
  const order = actors.map((_, i) => i).filter(i => actors[i]!.doll), solved = dolls?.draw(order.map(i => moves(i, t)), t) ?? [];
  /** 그림 한 칸을 1로 본 좌표를 화면으로. 인형의 골반 아래 땅이 제자리에 온다 */
  const place = (i: number, at: number) => { const a = actors[i]!, { x, y, u } = spot(i, at), b = a.doll!.bones, k = a.tall * u / (b.foot - b.top[1]), dir = a.side ? -1 : 1; return { k, dir, on: (p: [number, number]): [number, number] => [x + (p[0] - b.hip[0]) * k * dir, y + (p[1] - b.foot) * k] }; };

  for (const i of actors.map((_, i) => i).toSorted((p, q) => frame(q, t).z - frame(p, t).z)) {
    const a = actors[i]!, { f, x, y, u } = spot(i, t), h = a.tall * u, dir = a.side ? -1 : 1, gone = a.falls < FINISH - 1 ? 1 - ease((t - a.falls - 1.1) / 0.8) : 1; if (!gone) continue; // 먼저 쓰러진 몬스터는 사라져 자리를 비운다
    // 발을 디딜 때마다 이는 먼지
    for (let n = 0; n < 5; n++) {
      const born = (Math.floor(t / 0.16) - n) * 0.16, age = (t - born) / 0.8; if (born <= 0 || age >= 1) continue;
      const p = spot(i, born); if (Math.abs(p.f.push) < 1) continue;
      g.fillStyle = `rgba(190,172,140,${0.2 * (1 - age)})`; g.beginPath(); g.ellipse(p.x - Math.sign(p.f.push) * age * u * 0.15, p.y - age * u * 0.12, u * (0.1 + age * 0.26) * Math.sqrt(a.tall / 1.8), u * (0.05 + age * 0.13) * Math.sqrt(a.tall / 1.8), 0, 0, 7); g.fill();
    }
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x, y - h * 0.005, h * (a.doll ? 0.24 : 0.38), h * 0.032, 0, 0, 7); g.fill(); // 발밑의 짙은 그늘
    /** 왼쪽 위의 해가 땅에 눕힌 그림자 */
    const lie = (paint: () => void) => { g.save(); g.translate(x, y); g.transform(1, 0, -0.75, 0.3, 0, 0); g.globalAlpha = (night ? 0.22 : 0.42) * gone; paint(); g.restore(); };
    if (a.doll) {
      if (!dolls) continue;
      const n = order.indexOf(i), b = a.doll.bones, k = h / (b.foot - b.top[1]), box = [(VIEW.x - b.hip[0]) * k, (VIEW.y - b.foot) * k, VIEW.w * k, VIEW.h * k] as const;
      lie(() => { g.scale(dir, 1); g.drawImage(dolls.canvas, n * dolls.w / 4, dolls.h, dolls.w / 4, dolls.h / 4, ...box); });
      g.save(); g.translate(x, y); g.scale(dir, 1); g.drawImage(dolls.canvas, n * dolls.w, 0, dolls.w, dolls.h, ...box); g.restore();
      // 무기가 지나간 길에 남는 빛
      if (f.deed === 'attack' && !a.shot) {
        const path = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => { const at = t - d * 0.009, s = d ? solve(b, moves(i, at), a.doll!.classId) : solved[n]!, { on } = place(i, at); return [on(s.tip), on([s.tip[0] * (0.66 + d * 0.03) + s.hand[0] * (0.34 - d * 0.03), s.tip[1] * (0.66 + d * 0.03) + s.hand[1] * (0.34 - d * 0.03)])] as const; });
        g.globalCompositeOperation = 'lighter';
        path.slice(1).forEach(([tip, mid], d) => { const [t0, m0] = path[d]!, fast = Math.min(1, Math.hypot(tip[0] - t0[0], tip[1] - t0[1]) / (u * 0.15)); g.fillStyle = `rgba(255,246,228,${0.34 * fast ** 3 * (1 - d / 9) ** 1.6})`; g.beginPath(); g.moveTo(...t0); g.lineTo(...tip); g.lineTo(...mid); g.lineTo(...m0); g.fill(); });
        g.globalCompositeOperation = 'source-over';
      }
      const glow = a.shot && MAGIC[a.shot] && moves(i, t).glow; // 지팡이와 보주에 모이는 빛
      if (glow) { const [tx, ty] = place(i, t).on(solved[n]!.tip), size = u * (0.16 + glow * 0.3) * (1 + Math.sin(t * 40) * 0.06), q = g.createRadialGradient(tx, ty, 0, tx, ty, size); q.addColorStop(0, '#fff'); q.addColorStop(0.3, MAGIC[a.shot!]!); q.addColorStop(1, '#0000'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, glow); g.fillStyle = q; g.fillRect(tx - size, ty - size, size * 2, size * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    } else if (a.img.naturalWidth) {
      const look = (f: Frame) => f.deed === 'fall' ? f.since < 0.3 ? 6 : 7 : f.deed === 'hurt' ? 6 : f.deed === 'attack' ? (f.combo && f.since / f.span < 0.42 ? [[0.2, 3], [0.36, 4], [1, 5]] as [number, number][] : BITE).find(([to]) => f.since / f.span < to)?.[1] ?? 0 : f.deed === 'run' || (f.deed === 'step' && Math.abs(f.push) > 0.3) ? 1 + Math.floor(t * 4.5 + a.seed) % 2 : f.deed === 'roar' || f.deed === 'dodge' ? 3 : 0;
      const big = h * 1.08, wide = big * BEAST.w / BEAST.h, hit = f.deed === 'attack' ? f.since / f.span : -1, lean = (hit < 0 ? f.deed === 'hurt' ? 0.06 : 0 : hit < 0.3 ? 0.05 * ease(hit / 0.25) : -0.08 * (1 - ease((hit - 0.45) / 0.4))) * (a.tall > 4 ? 0.6 : 1), breath = Math.sin(t * 2.6 + a.seed * 9) * 0.012 + Math.abs(f.push) * Math.sin(t * 14) * 0.006;
      const body = (p: number, alpha: number) => { g.save(); g.globalAlpha = alpha * gone; g.translate(x, y); g.rotate(lean); g.scale(1 - breath * 0.6, 1 + breath); g.drawImage(a.img, p % 4 * BEAST.w, Math.floor(p / 4) * BEAST.h, BEAST.w, BEAST.h, -wide / 2, -big, wide, big); g.restore(); }, p = look(f), old = look(frame(i, Math.max(0, t - 0.06)));
      lie(() => g.drawImage(a.dark!, p % 4 * BEAST.w / 4, Math.floor(p / 4) * BEAST.h / 4, BEAST.w / 4, BEAST.h / 4, -wide / 2, -big, wide, big));
      if (old !== p) body(old, 0.45);
      body(p, old !== p ? 0.8 : 1);
    }
  }

  // 쏜 화살과 마법, 부딪힌 자리의 불꽃과 먼지
  for (const b of war.blows) {
    const by = actors[b.by]!, to = actors[b.to]!, s = t - b.at; if (s < -0.5 || s > 0.9) continue;
    const q = spot(b.to, Math.max(t, b.at)), dir = by.side ? -1 : 1, hx = q.x - dir * (to.doll ? 0.12 : to.tall * 0.2) * q.u, hy = q.y - Math.min(to.tall * 0.62, by.tall * 0.85) * q.u, magic = by.shot ? MAGIC[by.shot] : undefined;
    if (by.shot && s < 0) {
      const f = frame(b.by, b.at - 0.02), go = b.at - 0.14 * f.span, k = (t - go) / (b.at - go); if (k < 0 || !by.doll) continue;
      const from = solve(by.doll.bones, moves(b.by, go), by.doll.classId), [sx, sy] = place(b.by, go).on(magic ? from.tip : from.hand), x = sx + (hx - sx) * k, y = sy + (hy - sy) * k - Math.sin(k * Math.PI) * q.u * 0.05;
      g.save(); g.translate(x, y); g.rotate(Math.atan2(hy - sy - Math.cos(k * Math.PI) * q.u * 0.1, hx - sx));
      if (magic) { g.globalCompositeOperation = 'lighter'; for (let n = 0; n < 5; n++) { const r = q.u * (0.26 - n * 0.035), at = -n * q.u * 0.13, c = g.createRadialGradient(at, 0, 0, at, 0, r); c.addColorStop(0, n ? magic : '#fff'); c.addColorStop(0.35, magic); c.addColorStop(1, '#0000'); g.globalAlpha = 1 - n * 0.19; g.fillStyle = c; g.fillRect(at - r, -r, r * 2, r * 2); } }
      else { const c = g.createLinearGradient(-q.u * 0.9, 0, 0, 0); c.addColorStop(0, '#fff0'); c.addColorStop(1, '#fff5'); g.fillStyle = c; g.fillRect(-q.u * 0.9, -1, q.u * 0.9, 2); g.strokeStyle = '#e9d9b0'; g.lineWidth = Math.max(1.3, q.u * 0.02); g.beginPath(); g.moveTo(-q.u * (by.shot === 'bolt' ? 0.22 : 0.38), 0); g.lineTo(q.u * 0.08, 0); g.stroke(); g.fillStyle = '#dfe6ee'; g.beginPath(); g.moveTo(q.u * 0.14, 0); g.lineTo(q.u * 0.05, -q.u * 0.025); g.lineTo(q.u * 0.05, q.u * 0.025); g.fill(); }
      g.restore();
    }
    if (s < 0 || b.how === 'dodge') continue;
    const clash = b.how === 'clash', x = clash ? (spot(b.by, b.at).x + spot(b.to, b.at).x) / 2 : hx, size = q.u * (0.9 + b.hard * 0.7) * Math.max(1, Math.min(2.6, by.tall * 0.42)) * (b.last ? 1.5 : 1), steel = clash || b.how === 'block', f = s / 0.3;
    if (f < 1) { const c = g.createRadialGradient(x, hy, 0, x, hy, size * 0.55); c.addColorStop(0, `rgba(255,244,214,${0.9 * (1 - f) ** 2})`); c.addColorStop(0.3, `rgba(${magic ? '150,150,255' : steel ? '200,220,255' : '255,160,70'},${0.45 * (1 - f) ** 2})`); c.addColorStop(1, '#0000'); g.globalCompositeOperation = 'lighter'; g.fillStyle = c; g.fillRect(x - size, hy - size, size * 2, size * 2); g.globalCompositeOperation = 'source-over'; }
    if (magic) { g.globalAlpha = 0.75; puff(by.shot!, s / 0.7, x, hy, size * 1.8); g.globalAlpha = 1; }
    else {
      if (!puff('spark', s / (steel ? 0.5 : 0.36), x, hy, size * (steel ? 1.7 : 1.2)) && f < 1) for (let i = 0; i < 18; i++) { const an = i * 2.4 + b.at, d = size * (0.2 + f * (0.3 + (i * 0.618) % 1 * 0.5)); g.fillStyle = `rgba(255,${190 + i * 3},120,${1 - f})`; g.fillRect(x + Math.cos(an) * d, hy + Math.sin(an) * d + f * f * size * 0.4, 2, 2); }
      if (!steel) { g.globalAlpha = 0.7; puff('dust', s / 0.8, x + dir * size * 0.15, hy, size * 1.5, false); g.globalAlpha = 1; }
    }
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
