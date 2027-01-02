/* 날씨가 보이게 하는 층: 비, 눈, 모래, 번개, 안개, 무지개. 성과 월드맵 위에 얹고 누르는 것을 막지 않는다 */
import { useEffect, useRef } from 'react';

/** count: 한 번에 떠 있는 알갱이. vx, vy: 1초에 가는 거리(px). long: 꼬리의 길이(초). size: 굵기나 반지름. sway: 좌우로 흔들리는 폭 */
const DROPS: Record<string, { count: number; vx: number; vy: number; long: number; size: number; sway: number; color: string }> = {
  rain: { count: 170, vx: -90, vy: 820, long: 0.03, size: 1.4, sway: 0, color: '#cfe2f5' },
  storm: { count: 240, vx: -330, vy: 980, long: 0.026, size: 1.3, sway: 0, color: '#c4d6ea' },
  snow: { count: 180, vx: -14, vy: 62, long: 0, size: 2.9, sway: 16, color: '#ffffff' },
  sand: { count: 110, vx: 620, vy: 46, long: 0.05, size: 1, sway: 0, color: '#e8c488' },
};

export function Sky({ kind }: { kind: string }) {
  const ref = useRef<HTMLCanvasElement>(null), drop = DROPS[kind];
  useEffect(() => {
    const c = ref.current;
    if (!c || !drop) return;
    const g = c.getContext('2d')!, dots = Array.from({ length: drop.count }, () => ({ x: Math.random(), y: Math.random(), near: 0.45 + Math.random() * 0.55, phase: Math.random() * 7 }));
    let frame = 0, last = 0, flash = 2 + Math.random() * 5;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 30) return; // 초당 30장이면 충분하다
      const dt = Math.min(0.1, (now - last) / 1000), dpr = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight;
      last = now;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = drop.color; g.lineCap = 'round';
      for (const d of dots) {
        d.x = (d.x + drop.vx * d.near * dt / w + 1) % 1; d.y = (d.y + drop.vy * d.near * dt / h) % 1;
        const x = d.x * w + Math.sin(now / 900 + d.phase) * drop.sway * d.near, y = d.y * h;
        g.globalAlpha = 0.15 + 0.5 * d.near ** 2;
        g.beginPath();
        if (drop.long) { g.lineWidth = drop.size * d.near; g.moveTo(x, y); g.lineTo(x - drop.vx * d.near * drop.long, y - drop.vy * d.near * drop.long); g.stroke(); }
        else { g.arc(x, y, drop.size * d.near, 0, 7); g.fill(); }
      }
      if (kind !== 'storm') return;
      flash -= dt;
      if (flash < 0.25) { g.globalAlpha = Math.max(0, flash) * (flash > 0.12 && flash < 0.17 ? 0.3 : 1.5); g.fillStyle = '#e6efff'; g.fillRect(0, 0, w, h); }
      if (flash < 0) flash = 5 + Math.random() * 9;
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [kind]);
  return kind === 'clear' ? null : <div className={`sky ${kind}`} aria-hidden="true">{drop && <canvas ref={ref} />}</div>;
}
