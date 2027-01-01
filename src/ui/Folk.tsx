/* 도시의 주민: 길을 오가는 남녀와, 일터와 공사장에서 일하는 사람. 그림(p-종족.webp)은 가로 16동작, 세로는 남자 걷기, 여자 걷기, 아이 달리기, 도끼질, 괭이질, 남자 쉬기, 여자 이야기다 */
import { memo, useEffect, useRef } from 'react';
import type { Layout } from '../content/village.ts';
import { PACE, REST, RUN, strolls, stroll } from './folk.ts';
import { load } from './paint.ts';

const SIZE = 54, SHARP = 2; // 사람 그림 한 칸의 크기(px)와 1px의 화소 수
/** casts: 건물마다 [그림, 가운데 x, 바닥 y, 폭, 높이]. 그 뒤로 지나는 사람을 가린다. jobs: 일하는 사람의 [x, y, 왼쪽을 보는지, 그림의 줄]. walkers: 걷는 사람의 수 */
export const Folk = memo(function Folk({ race, plan, casts, jobs, walkers, zoom }: { race: string; plan: Layout; casts: string; jobs: string; walkers: number; zoom: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current!, homes: [string, number, number, number, number][] = JSON.parse(casts), work: [number, number, boolean, number][] = JSON.parse(jobs), ways = strolls(plan), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, gone = false, last = -1;
    void Promise.all([load(`p-${race}.webp`), ...homes.map(h => load(h[0]))]).then(([sheet, ...faces]) => {
      if (gone || !sheet) return;
      const cell = sheet.naturalWidth / 16, folk = Array.from({ length: walkers + work.length }, (_, n) => { const c = document.createElement('canvas'); c.width = c.height = SIZE * SHARP; return { c, g: c.getContext('2d')!, job: work[n - walkers], way: ways[n * 5 % ways.length]!, late: n * 37.7, side: n * 7 % 11 - 5, shown: '' }; });
      root.replaceChildren(...folk.map(f => f.c));
      const draw = (ms: number) => {
        if (!still) frame = requestAnimationFrame(draw);
        const step = Math.floor(ms / 42); if (step === last) return; last = step; // 1초에 24번
        const now = ms / 1000, area = root.closest('.ground')!.getBoundingClientRect(), o = root.getBoundingClientRect();
        folk.forEach((f, n) => {
          const kid = n % 5 === 4, p = f.job ? { x: f.job[0], y: f.job[1], left: f.job[2], gone: 0, rest: 0 } : stroll(f.way, now, f.late, kid ? RUN : PACE, kid ? 0 : REST), x = p.x + (f.job ? 0 : f.side), y = p.y + (f.job ? 0 : f.side * 0.6);
          const sx = o.left + x * zoom, sy = o.top + y * zoom;
          if (sx < area.left - 40 || sx > area.right + 40 || sy < area.top - 10 || sy > area.bottom + 60) return; // 화면 밖이면 쉰다
          // 걸은 거리로 발을 옮겨 미끄러지지 않는다. 길 끝에서는 땀을 닦거나 이야기하는 동작을 한 번 한다
          const rest = !f.job && p.rest > 0, pose = Math.floor(f.job ? now * 9 + n * 5.3 : rest ? p.rest / REST * 16 : p.gone / (kid ? 46 : 52) * 16) % 16, row = f.job ? f.job[3] : kid ? 2 : n % 5 % 2 + (rest ? 5 : 0), shown = `${Math.round(x * 2)},${Math.round(y * 2)},${pose},${row}`;
          if (shown === f.shown) return; f.shown = shown;
          const g = f.g; g.setTransform(SHARP, 0, 0, SHARP, SIZE / 2 * SHARP, (SIZE - 4) * SHARP); g.globalCompositeOperation = 'source-over'; g.clearRect(-SIZE, -SIZE, SIZE * 2, SIZE * 2);
          g.fillStyle = 'rgba(10,14,10,.32)'; g.beginPath(); g.ellipse(2, 0, 9, 3, 0, 0, 7); g.fill();
          g.save(); if (p.left) g.scale(-1, 1); g.drawImage(sheet, pose * cell, row * cell, cell, cell, -SIZE / 2, 3 - SIZE, SIZE, SIZE); g.restore();
          // 앞에 있는 건물의 모양대로 오려 낸다
          g.globalCompositeOperation = 'destination-out';
          homes.forEach(([, hx, hy, w, h], i) => { const a = faces[i]; if (!a || y > hy - w * 0.04 || y < hy - h || Math.abs(x - hx) > w / 2 + SIZE / 2) return; const s = Math.min(w / a.naturalWidth, h / a.naturalHeight); g.drawImage(a, hx - a.naturalWidth * s / 2 - x, hy - a.naturalHeight * s - y, a.naturalWidth * s, a.naturalHeight * s); });
          f.c.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE + 4}px)`;
        });
      };
      frame = requestAnimationFrame(draw);
    });
    return () => { gone = true; cancelAnimationFrame(frame); };
  }, [race, plan, casts, jobs, walkers, zoom]);
  return <div ref={ref} className="folk" aria-hidden="true" style={{ transform: `scale(${zoom})` }} />;
});
