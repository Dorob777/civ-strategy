/* 마을 둘레의 풍경 조각을 어디에 세울지 정한다 */
/** 조각마다 그리는 폭(px)과 어울리는 자리. 그림은 v-<종족>-<번호>.webp. hill: 마을 뒤쪽의 큰 지형, tall: 나무, mid: 연못이나 들판, low: 바위와 풀, mark: 종족을 나타내는 것 */
export const PIECES = [{ n: 1, w: 330, at: 'hill' }, { n: 2, w: 330, at: 'hill' }, { n: 3, w: 170, at: 'tall' }, { n: 4, w: 175, at: 'mid' }, { n: 5, w: 92, at: 'low' }, { n: 6, w: 150, at: 'mark' }] as const;

/** flip: 같은 나무와 바위가 되풀이돼 보이지 않게 좌우를 뒤집는다 */
export interface Placed { n: number; x: number; y: number; w: number; flip: boolean }
const CORNER = 2.3; // 마을의 네 모서리는 비어 있어, 이만큼 잘라 낸 자리에도 풍경이 들어온다

/** 조각을 세울 자리(마을 한 변이 side인 좌표). W, H: 거리 1의 화면 크기. 마을을 덮지 않고 서로 겹치지 않는다. 같은 도시는 늘 같은 모습이다. tall: 조각마다 폭에 대한 높이 */
export function scatter(seed: string, side: number, halfW: number, halfH: number, W: number, H: number, tall: (n: number) => number): Placed[] {
  let s = 7; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, out: Placed[] = [];
  const put = (n: number, x: number, y: number, w: number, room = 0) => {
    const r = w / W * 0.42, px = (x - y) * W / 2, py = (x + y - side) * H / 2; // 마을 가운데에서 잰 화면 자리
    if (x > -r && y > -r && x < side + r && y < side + r && Math.min(x, side - x) + Math.min(y, side - y) > CORNER - r) return;
    if (Math.abs(px) > halfW + w / 2 || py < -halfH - 40 || py > halfH + w) return;
    // 앞쪽에 서는 것은 꼭대기가 마을을 가리지 않아야 한다
    const inner = Math.max(0, Math.abs(px) - w / 2), edge = Math.min((side * W / 2 - inner) / 2, (side - CORNER) * H / 2);
    if (edge > 0 && py > 0 && py + r * H / 2 - w * tall(n) < edge - 10) return;
    if (out.some(o => Math.hypot(o.x - x, o.y - y) < (r + o.w / W * 0.42) * 0.95 + room)) return;
    out.push({ n, x, y, w, flip: (n === 3 || n === 5) && rnd() < 0.5 });
  };
  const any = (at: string) => { const l = PIECES.filter(p => p.at === at); return l[Math.floor(rnd() * l.length)]!; };
  // 뒤쪽 두 변을 따라 큰 지형을 먼저 세우고, 종족의 상징은 눈에 띄는 가까운 자리에 둔다
  put(1, -1.7, side * 0.3 - 1.2, 330); put(2, side * 0.3 - 0.6, -2.1, 330);
  put(6, side + 1.5, side * 0.55, 150); put(6, side * 0.1, side + 1.5, 150); put(4, side + 1.1, side + 1.3, 175);
  const reach = (halfW / (W / 2) + halfH / (H / 2)) / 2 + 2;
  for (let i = 0; i < 1400; i++) {
    const x = side / 2 + (rnd() * 2 - 1) * reach, y = side / 2 + (rnd() * 2 - 1) * reach;
    const gap = Math.max(-x, -y, x - side, y - side), back = x + y < side * 0.7, roll = rnd();
    const p = any(gap < 0.9 ? 'low' : back && gap > 1.6 && roll < 0.45 ? 'hill' : roll < 0.62 ? 'tall' : roll < 0.7 ? 'mid' : roll < 0.72 ? 'mark' : 'low');
    put(p.n, x, y, p.w * (0.8 + rnd() * 0.35), back ? 0 : rnd() * 0.9); // 앞쪽은 듬성듬성 세워 땅이 보이게 한다
  }
  return out.sort((a, b) => a.x + a.y - b.x - b.y);
}
