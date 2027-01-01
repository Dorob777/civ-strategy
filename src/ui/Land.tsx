/* 살아 있는 땅. 화면보다 조금 넓은 그림판 한 장이 스크롤을 따라다니며 땅과 물과 나무를 계속 새로 그린다. 월드맵과 도시가 함께 쓴다 */
import { useEffect, useRef, type RefObject } from 'react';
import { groves, type Field } from './ground.ts';
import { painter, type Painter } from './terrain.ts';

const MORE = 150, NEAR = 320, BEAT = 30; // 화면 둘레로 더 그리는 폭(px), 나무를 미리 세워 두는 폭(px), 그리는 사이(ms. 1초에 30번)

let tool: Painter | null | undefined; const known = new Map<string, Field>(); // 다른 화면에 다녀와도 다시 만들지 않는다

/** 이름이 같은 땅은 물길을 한 번만 잰다 */
export function fieldOf(id: string, make: () => Field): Field { let f = known.get(id); if (!f) { if (known.size > 3) known.clear(); f = make(); known.set(id, f); } return f; }

/** box: 스크롤하는 칸. id: 땅의 이름. 같으면 물길을 다시 재지 않는다. make: 물과 높낮이를 잰다. spots: 나무가 비켜 설 자리. width, height: 땅의 크기(spots와 함께 땅의 좌표). scale: 땅의 좌표 1의 화면 크기, left, top: 땅의 왼쪽 위가 스크롤하는 그림에서 놓이는 곳(px). town: 도시다. 밤의 어둠은 도시가 따로 덮고, 강은 다리에 맞게 곧게 흐른다 */
export function Land(now: { box: RefObject<HTMLDivElement | null>; id: string; make: () => Field; landAt: (x: number, y: number) => string; spots: [number, number][]; width: number; height: number; scale: number; left: number; top: number; night: boolean; town?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), crowd = JSON.stringify(now.spots), latest = useRef({ ...now, crowd }); latest.current = { ...now, crowd };
  useEffect(() => {
    tool ??= painter(); const t = tool; if (!t) return;
    const first = latest.current, { width: W, height: H, town = false } = first, land = (x: number, y: number) => latest.current.landAt(x, y);
    const field = fieldOf(first.id, first.make);
    if (t.on !== field) t.world(field, (x, y) => land(x + Math.sin(y / 310) * 130 + Math.sin(x / 170 + y / 120) * 60, y + Math.sin(x / 270) * 160 + Math.sin(y / 150 - x / 190) * 70), W, H);
    const { water } = field, { canvas } = t, still = matchMedia('(prefers-reduced-motion: reduce)').matches; ref.current!.append(canvas);
    let frame = 0, drawn = 0, s = 0, left = 0, top = 0, wide = 0, high = 0, sky = first.night ? 1 : 0, set = '', plot = [0, 0, 0, 0], slow = 0, sharp = Math.min(1.7, devicePixelRatio);
    const tick = (at: number) => {
      frame = requestAnimationFrame(tick);
      const b = latest.current.box.current, { night, spots, crowd, scale, left: ox, top: oy } = latest.current; if (!b || !t.ready) return;
      const vw = b.clientWidth, vh = b.clientHeight, sx = b.scrollLeft, sy = b.scrollTop, moved = scale !== s || Math.abs(sx - MORE - left) > MORE * 0.45 || Math.abs(sy - MORE - top) > MORE * 0.45 || wide !== vw + MORE * 2 || high !== vh + MORE * 2;
      if (!moved && at - drawn < BEAT) return;
      // 버거운 기기에서는 조금 덜 촘촘하게 그린다
      const gap = at - drawn; if (!moved && gap < 400) slow = gap > 55 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && sharp > 1) { sharp = Math.max(1, sharp - 0.35); slow = 0; wide = 0; }
      if (moved || !wide) {
        s = scale; left = Math.round(sx) - MORE; top = Math.round(sy) - MORE;
        if (wide !== vw + MORE * 2 || high !== vh + MORE * 2) { wide = vw + MORE * 2; high = vh + MORE * 2; canvas.width = Math.round(wide * sharp); canvas.height = Math.round(high * sharp); canvas.style.width = `${wide}px`; canvas.style.height = `${high}px`; }
        canvas.style.transform = `translate(${left}px, ${top}px)`;
      }
      const x = (left - ox) / s, y = (top - oy) / s, w = wide / s, h = high / s;
      if (crowd !== set || x < plot[0]! || y < plot[1]! || x + w > plot[2]! || y + h > plot[3]!) { set = crowd; plot = [x - NEAR, y - NEAR, x + w + NEAR, y + h + NEAR]; t.trees(groves(plot[0]! - 120, plot[1]!, plot[2]! + 120, plot[3]! + 180, land, spots, water).filter(o => o.x > 0 && o.y > 0 && o.x < W && o.y < H)); }
      sky += Math.sign((night ? 1 : 0) - sky) * Math.min(Math.abs((night ? 1 : 0) - sky), gap / 2500);
      drawn = at; t.draw({ x, y, width: w, height: h, eye: [(sx + vw / 2 - ox) / s, (sy + vh / 2 - oy) / s], look: [vw / 2 / s, vh / 2 / s], time: still ? 20 : at / 1000 % 3600, night: sky, dim: town ? sky * 0.3 : sky, calm: town ? 0.2 : 1 });
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); canvas.remove(); };
  }, [now.id]);
  return <div ref={ref} className="terrain" />;
}
