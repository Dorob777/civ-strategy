/* 영웅 한 명의 전체 화면: 왼쪽에 움직이는 전신, 오른쪽에 능력치와 부위마다의 장비 */
import { useEffect, useRef } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { nationOf } from '../content/names.ts';
import { STATS } from '../core/content.ts';
import { classOf, gradeOf, heroPower, heroStats, roleOf, type HeroState } from '../core/hero.ts';
import { armsOf, armyRace, gear, troopCap, xpNeeded, type GameState } from '../core/sim.ts';
import { Perks, STAT } from './Heroes.tsx';
import { Gear } from './Items.tsx';
import { num, Troops } from './parts.tsx';
import { dollOf, stage, VIEW, type Doll, type Stage } from './puppet.ts';
import { blend, pose, type Act } from './rig.ts';
import { heroDoing } from './World.tsx';

/** 되풀이하는 몸짓: [시작하는 때, 길이(초), 몸짓]. 사이에는 숨을 쉬며 서 있다 */
const SHOW: [at: number, long: number, kind: 'hit' | 'combo' | 'block' | 'roar'][] = [[1.6, 1.5, 'hit'], [5, 2, 'combo'], [9, 0.6, 'block'], [11.4, 1.3, 'roar']], ROUND = 14;
function actAt(t: number): Act {
  const now = ((t % ROUND) + ROUND) % ROUND, [at, long, kind] = SHOW.find(([at, long]) => now >= at && now < at + long) ?? [0, 1, null];
  return !kind ? { kind: 'idle' } : kind === 'hit' || kind === 'combo' ? { kind: 'attack', f: (now - at) / long, combo: kind === 'combo' } : { kind, since: now - at };
}

/** 전신이 무기를 들고 움직인다. 누르면 바로 공격한다 */
function Figure({ hero, arms }: { hero: HeroState; arms: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), skip = useRef(0), { raceId, sex, face, classId } = hero;
  useEffect(() => {
    let alive = true, frame = 0, dolls: Stage | null = null;
    const c = canvas.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (doll: Doll, t: number) => {
      const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight, { bones: b, img, cell } = doll;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const k = Math.min(H * 0.6, W * 1.02) / (b.foot - b.top[1]), x = W * 0.26, y = H * 0.9; // k: 그림 한 칸의 크기. 발이 놓이는 자리
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.fillStyle = '#0008'; g.beginPath(); g.ellipse(x, y, k * 0.24, k * 0.035, 0, 0, 7); g.fill();
      if (!dolls) { const w = img.naturalWidth / 3, h = img.naturalHeight / 2; if (w) g.drawImage(img, cell % 3 * w, Math.floor(cell / 3) * h, w, h, x - b.hip[0] * k, y - b.foot * k, k, k); return; }
      dolls.draw([blend([0, 0.03, 0.06, 0.09, 0.12].map(d => pose(arms, actAt(t - d), t - d)))], t);
      g.drawImage(dolls.canvas, 0, 0, dolls.w, dolls.h, x + (VIEW.x - b.hip[0]) * k, y + (VIEW.y - b.foot) * k, VIEW.w * k, VIEW.h * k);
    };
    void dollOf({ raceId, sex, face, classId, arms }).then(doll => {
      if (!alive) return;
      dolls = stage([doll]);
      if (still) return draw(doll, 0);
      const loop = (at: number) => { if (!alive) return; draw(doll, at / 1000 + skip.current); frame = requestAnimationFrame(loop); };
      frame = requestAnimationFrame(loop);
    });
    return () => { alive = false; cancelAnimationFrame(frame); dolls?.close(); };
  }, [raceId, sex, face, classId, arms]);
  return <canvas ref={canvas} role="img" aria-label={`${hero.name}의 모습`} onClick={() => { const t = performance.now() / 1000; skip.current = (Math.random() < 0.5 ? SHOW[0]![0] : SHOW[1]![0]) - t % ROUND; }} />;
}

/** onFind: 월드맵에서 이 영웅이 있는 곳으로 간다 */
export function HeroPage({ state, hero, game, onClose, onFind }: { state: GameState; hero: HeroState; game: Game; onClose: () => void; onFind?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  const army = Object.values(state.armies).find(a => a.heroId === hero.id), worn = gear(state, CONTENT, hero.id), stats = heroStats(CONTENT, hero, worn), power = heroPower(CONTENT, hero, worn);
  const arms = CONTENT.classes.find(c => c.id === armsOf(state, CONTENT, hero))!, need = xpNeeded(CONTENT, hero.level), top = hero.level >= CONTENT.rules.heroMaxLevel;
  return (
    <dialog ref={ref} className={`heropage g${hero.grade}`} aria-label={hero.name} onClose={onClose} style={{ backgroundImage: `linear-gradient(#0b0f0c99, #0b0f0c33 30%, #0b0f0cd9 78%), url(bg-siege-${hero.raceId}.jpg)` }}>
      <div className="title"><h2><span className="grade">{gradeOf(CONTENT, hero).name}</span> {hero.name} <small>{nationOf(hero.name)}</small></h2><button onClick={onClose}>닫기</button></div>
      <div className="stand">
        <Figure hero={hero} arms={arms.id} />
        <div className="facts">
          <p><b>Lv.{hero.level}</b> {classOf(CONTENT, hero).name}<br /><small>{arms.weapon} · {roleOf(CONTENT, hero).name}</small></p>
          <progress max={need} value={top ? need : hero.xp} aria-label="경험치" />
          <dl>
            <div><dt>전투력</dt><dd>{num(power.attack + power.defense)}</dd></div>
            <div><dt>공격</dt><dd>{num(power.attack)}</dd></div>
            <div><dt>방어·HP</dt><dd>{num(power.defense)}</dd></div>
            <div><dt>병력 한도</dt><dd>{num(troopCap(state, CONTENT, hero))}</dd></div>
            {STATS.map(s => <div key={s}><dt>{STAT[s]}</dt><dd>{stats[s]}</dd></div>)}
          </dl>
          <Gear state={state} hero={hero} game={game} />
        </div>
      </div>
      <div className="more">
        <div className="row2"><p>{heroDoing(state, hero)}</p>{onFind && <button onClick={onFind}>월드맵에서 보기</button>}</div>
        <Perks state={state} hero={hero} />
        {army && <><h3>함께 다니는 병력</h3><Troops troops={army.troops} race={armyRace(state, army)} /></>}
      </div>
    </dialog>
  );
}
