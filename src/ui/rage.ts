/* 전투 장면에서 몬스터가 공격할 때의 몸짓과 효과. 몬스터마다 공격 방식이 다르다 */
import { contacts, type Frame } from './fight.ts';

type G = CanvasRenderingContext2D;
/** claw 할퀴기, swing 무기 휘두르기, slam 내려찍기, breath 뿜기 */
export type Rage = [how: 'claw' | 'swing' | 'slam' | 'breath', hue: string];
export const RAGE: Record<string, Rage> = {
  wolf: ['claw', '#fff1dc'], boar: ['slam', '#d9c19a'], goblin: ['swing', '#eef2f5'], skeleton: ['swing', '#dfe8ff'], spider: ['claw', '#c9f08a'], slime: ['breath', '#8fe23c'], troll: ['slam', '#cfe6ff'], golem: ['slam', '#e0cfa0'], salamander: ['breath', '#ff8a2e'], minotaur: ['swing', '#ffe0b8'],
  shark: ['claw', '#e6f4ff'], kraken: ['slam', '#bfe6ff'], serpent: ['breath', '#7fd8ff'], turtle: ['slam', '#cfe9d8'], croc: ['claw', '#eaf3d8'], pike: ['claw', '#d8f0ff'],
  boss1: ['swing', '#ffd9c2'], boss2: ['claw', '#d8b8ff'], boss3: ['breath', '#a5e04a'], boss4: ['slam', '#c8e08a'], boss5: ['claw', '#ffd873'], boss6: ['swing', '#a5e6ff'], boss7: ['claw', '#ff5a5a'], boss8: ['slam', '#ff8a2e'], boss9: ['breath', '#8fd6ff'], boss10: ['breath', '#c65bff'],
};

/** 공격하는 몸의 쏠림: 뒤로 뺐다가(-) 때리는 순간 앞으로 덮친다(+1). 공격이 아니면 0 */
export function lunge(f: Frame): number {
  if (f.deed !== 'attack') return 0;
  const p = f.since / f.span, near = (c: number, w: number) => Math.exp(-(((p - c) / w) ** 2)), hits = contacts(f.combo), edge = Math.min(1, p / 0.08, (1 - p) / 0.1);
  return edge * (Math.max(...hits.map(c => near(c, 0.1))) - 0.45 * near(hits[0]! - 0.2, 0.08));
}

/** 공격의 효과. s: 닿는 순간부터의 시간(초), [x, y]: 맞는 자리, [mx, my]: 공격하는 몸의 입이나 손, floor: 땅의 높이, size: 몸집(px), dir: 공격하는 쪽(1 오른쪽, -1 왼쪽) */
export function rage(g: G, [how, hue]: Rage, s: number, seed: number, x: number, y: number, mx: number, my: number, floor: number, size: number, dir: number) {
  const rand = (n: number) => { const v = Math.sin(seed * 91.7 + n * 47.3) * 9973; return v - Math.floor(v); };
  g.save(); g.lineCap = 'round';
  if (how === 'breath') {
    // 입에서 상대에게 번져 나가는 불길, 냉기, 독
    g.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 46; n++) {
      const born = -0.26 + n * 0.009, k = (s - born) / (0.3 + rand(n) * 0.16); if (k <= 0 || k >= 1) continue;
      // 상대에게 닿은 뒤에는 땅을 타고 좌우로 흩어진다
      const go = Math.min(1, k / 0.55), out = Math.max(0, k - 0.55) / 0.45, side = rand(n + 50) - 0.5, px = mx + (x - mx) * go + side * size * (0.1 * go + 0.75 * out) + dir * size * 0.14 * out, py = my + (y - my) * go + (floor - y) * 0.8 * out - size * 0.1 * rand(n + 80) * out, r = size * (0.03 + 0.07 * go + 0.06 * out) * (0.7 + 0.6 * rand(n + 20)), c = g.createRadialGradient(px, py, 0, px, py, r);
      c.addColorStop(0, k < 0.2 ? '#fff' : hue); c.addColorStop(0.4, hue); c.addColorStop(1, '#0000'); g.globalAlpha = 0.3 * (1 - k) ** 0.7; g.fillStyle = c; g.fillRect(px - r, py - r, r * 2, r * 2);
    }
  } else if (how === 'slam') {
    // 땅이 울리며 퍼지는 고리와 튀어 오르는 돌
    const k = s / 0.5; if (k > 0 && k < 1) {
      for (const d of [0, 0.18]) { const q = (k - d) / (1 - d); if (q <= 0) continue; g.globalAlpha = (1 - q) ** 1.5 * 0.8; g.strokeStyle = hue; g.lineWidth = size * 0.026 * (1 - q) + 1; g.beginPath(); g.ellipse(x, floor, size * (0.12 + 0.55 * q), size * (0.03 + 0.14 * q), 0, 0, 7); g.stroke(); }
      for (let n = 0; n < 14; n++) { const a = (rand(n) - 0.5) * 2, r = size * (0.012 + 0.022 * rand(n + 9)), px = x + a * size * 0.55 * k, py = floor - size * (0.5 + rand(n + 30) * 0.45) * (k - k * k) * 1.6; g.globalAlpha = 1 - k ** 3; g.fillStyle = n % 3 ? '#5a4c3c' : hue; g.beginPath(); g.moveTo(px - r, py); g.lineTo(px, py - r * 1.2); g.lineTo(px + r, py + r * 0.4); g.fill(); }
    }
  } else {
    // 발톱 세 줄, 또는 무기가 그리는 큰 호
    const k = (s + 0.07) / 0.3; if (k > 0 && k < 1) {
      const head = Math.min(1, k / 0.35), tail = Math.max(0, (k - 0.3) / 0.7), claw = how === 'claw', R = size * (claw ? 0.34 : 0.46);
      g.globalCompositeOperation = 'lighter';
      for (const n of claw ? [-1, 0, 1] : [0]) {
        // 위에서 아래로 상대를 지나는 초승달. 가운데가 두껍고 끝이 가늘다
        const at = (p: number, out: number): [number, number] => { const a = -1.15 + 2.1 * p; return [x + dir * (Math.cos(a) * (R + out) - R * 0.72 + n * size * 0.085), y + Math.sin(a) * (R + out) + n * size * 0.02]; }, N = 14, wide = size * (claw ? 0.026 : 0.06), P = (i: number) => tail + (head - tail) * i / N;
        for (const [w, color, alpha] of [[2.4, hue, 0.16], [1.2, hue, 0.38], [0.4, '#fff', 0.7]] as const) {
          g.globalAlpha = alpha * (1 - tail); g.fillStyle = color; g.beginPath();
          for (let i = 0; i <= N; i++) g.lineTo(...at(P(i), wide * w * Math.sin(Math.PI * i / N) / 2));
          for (let i = N; i >= 0; i--) g.lineTo(...at(P(i), -wide * w * Math.sin(Math.PI * i / N) / 2));
          g.fill();
        }
      }
    }
  }
  g.restore();
}
