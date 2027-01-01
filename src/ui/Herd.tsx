/* 월드맵의 몬스터가 살아 움직이게 한다. 전투 장면의 동작 그림(a-m-*.webp)을 그대로 쓴다. 그림이 오기 전에는 멈춘 그림(Pic)이 보인다 */
import { useEffect, useRef } from 'react';
import { BEAST, pack, roam, type Pack } from './beasts.ts';
import { load } from './paint.ts';

const SLOTS = 7; // 한 번에 그리는 몬스터의 수. 더 많으면 나누어 그린다
/** 몬스터 하나의 자리. n: 몬스터마다 다른 번호 */
export const Beast = ({ art, n }: { art: string; n: number }) => <canvas className="live" aria-hidden="true" data-art={art} data-n={n} />;

interface Body { img: HTMLImageElement; flow: HTMLImageElement; /** 선 자세가 칸에서 차지하는 자리(칸의 px) */ x: number; foot: number; size: number }
/** 선 자세의 몸이 칸의 어디에 있는지 잰다 */
function measure(img: HTMLImageElement): Omit<Body, 'img' | 'flow'> {
  const c = document.createElement('canvas'), w = c.width = BEAST.w / 4, h = c.height = BEAST.h / 4, g = c.getContext('2d')!; g.drawImage(img, 0, 0, BEAST.w, BEAST.h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 90) { const p = i >> 2, x = p % w, y = Math.floor(p / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x: (x0 + x1 + 1) * 2, foot: (y1 + 1) * 4, size: Math.sqrt(Math.max(1, (x1 - x0) * (y1 - y0))) * 4 };
}

/** box 안의 Beast를 모두 그린다 */
export function Herd() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = ref.current!.parentElement!, bodies = new Map<string, Body | null>(), list: { img: HTMLImageElement; flow: HTMLImageElement }[] = [];
    let frame = 0, gone = false, last = -1, gl: Pack | null = null;
    const draw = (ms: number) => {
      frame = requestAnimationFrame(draw);
      const step = Math.floor(ms / 42); if (step === last) return; last = step; // 1초에 24번
      const all = [...root.querySelectorAll<HTMLCanvasElement>('canvas.live')], used = new Set(all.map(c => c.dataset.art!));
      for (const art of used) if (!bodies.has(art)) { bodies.set(art, null); void Promise.all([load(`a-${art}.webp`), load(`f-${art}.png`)]).then(([img, flow]) => { if (img && flow && !gone) bodies.set(art, { img, flow, ...measure(img) }); }); }
      // 화면에서 사라진 종류는 그래픽 메모리에서 내린다
      for (const [art, b] of bodies) if (b && !used.has(art)) { gl?.drop(b.img); gl?.drop(b.flow); bodies.delete(art); }
      const ready = all.filter(c => bodies.get(c.dataset.art!)); if (!ready.length) return;
      if (!(gl ??= pack(list, SLOTS))) { cancelAnimationFrame(frame); return; }
      const t = ms / 1000;
      for (let from = 0; from < ready.length; from += SLOTS) {
        const part = ready.slice(from, from + SLOTS); list.length = 0; list.push(...part.map(c => bodies.get(c.dataset.art!)!));
        const now = part.map(c => roam(t, +c.dataset.n!)); gl.draw(now.map(r => r.at));
        part.forEach((c, i) => {
          const b = bodies.get(c.dataset.art!)!, { x, face } = now[i]!, still = c.previousElementSibling as HTMLImageElement, fit = Math.min(still.offsetWidth / still.naturalWidth, still.offsetHeight / still.naturalHeight), wide = still.naturalWidth * fit, tall = still.naturalHeight * fit; if (!(wide > 0)) return;
          const k = Math.sqrt(wide * tall) / b.size, W = BEAST.w * k, H = BEAST.h * k, sharp = Math.min(devicePixelRatio, 1 / k);
          const w = Math.round(W * sharp), h = Math.round(H * sharp), g = c.getContext('2d')!; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = `${W}px`; c.style.height = `${H}px`; } else g.clearRect(0, 0, w, h);
          g.drawImage(gl!.canvas, i * BEAST.w, 0, BEAST.w, BEAST.h, 0, 0, w, h);
          // 선 자세의 발이 멈춘 그림의 발과 같은 자리에 오게 한다. 그림은 왼쪽을 보고 있다
          c.style.transform = `translate(${still.offsetLeft + still.offsetWidth / 2 - b.x * k + x * wide * 0.16}px, ${still.offsetTop + still.offsetHeight - b.foot * k}px)${face > 0 ? ' scaleX(-1)' : ''}`;
          c.style.transformOrigin = `${b.x * k}px 0`; c.dataset.on = '';
        });
      }
    };
    frame = requestAnimationFrame(draw);
    return () => { gone = true; cancelAnimationFrame(frame); gl?.close(); };
  }, []);
  return <i ref={ref} hidden />;
}
