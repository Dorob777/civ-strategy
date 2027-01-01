/* 높이에서 빛과 그늘을 구하는 셈들 */

/** 노멀 맵 조명: 높이(high)에서 칸마다 표면이 향하는 방향을 구해, (lx, ly) 쪽 위에서 오는 빛을 얼마나 받는지 잰다. 평평한 땅이 0이고 -1(그늘)에서 1(볕)까지다. 가장자리는 반대쪽과 이어진다.
    rough: 칸마다의 거칠기(0 매끈함, 1 거침). 있으면 매끈한 곳에서 빛 쪽으로 기운 면이 더 반짝인다 */
export function lit(high: Float32Array, w: number, h: number, lx: number, ly: number, steep: number, rough?: Float32Array): Float32Array {
  const out = new Float32Array(w * h), lz = Math.sqrt(1 - lx * lx - ly * ly), half = Math.hypot(lx, ly, lz + 1), hz = (lz + 1) / half; // 위에서 내려다보므로 반짝임은 빛과 위쪽의 가운데를 향한 면에서 가장 세다
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = y * w, nx = (high[row + (x + w - 1) % w]! - high[row + (x + 1) % w]!) * steep, ny = (high[(y + h - 1) % h * w + x]! - high[(y + 1) % h * w + x]!) * steep;
    const long = Math.hypot(nx, ny, 1), r = rough?.[row + x] ?? 1, sharp = 4 + 60 * (1 - r) ** 2;
    const shine = r < 1 ? (1 - r) * (Math.max(0, (nx * lx + ny * ly + lz + 1) / long / half) ** sharp - hz ** sharp) : 0;
    out[row + x] = Math.max(-1, Math.min(1, ((nx * lx + ny * ly + lz) / long - lz) / (1 - lz) + shine));
  }
  return out;
}

/** 스스로 빛나는 곳(이미시브)만 남긴다: 불과 용암의 밝은 주황, 마법의 밝은 보라. 햇빛을 받은 짚이나 금처럼 그보다 어두운 노랑은 지운다. from: 빛나기 시작하는 붉은색의 밝기 */
export function emissive(data: Uint8ClampedArray, from = 215): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!, fire = Math.min((r - from) / 30, (r - b - 110) / 40), magic = Math.min((b - 190) / 40, (b - g - 75) / 40);
    data[i + 3] = data[i + 3]! * Math.max(0, Math.min(1, Math.max(fire, magic)));
  }
}

/** 절차적 노이즈. 큰 물결(wave칸)부터 절반씩 줄여 겹친다. 화면이 세로로 절반 눕혀져 있어 세로로 두 배 촘촘하다. 같은 seed는 늘 같다. (ox, oy): 왼쪽 위 칸의 번호. 이어진 땅을 나눠 그릴 때 쓴다 */
export function noise(seed: string, w: number, h: number, size: number, times: number, ox = 0, oy = 0): Float32Array {
  let s = 11; for (const c of seed) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
  const at = (x: number, y: number, o: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(o + s, 1274126177); n = Math.imul(n ^ n >>> 13, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ease = (t: number) => t * t * (3 - 2 * t), high = new Float32Array(w * h);
  for (let o = 0, wave = size, part = 1; o < times; o++, wave /= 2, part *= 0.5) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + ox) / wave, v = (y + oy) * 2 / wave, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j);
    high[y * w + x]! += part * ((at(i, j, o) * (1 - a) + at(i + 1, j, o) * a) * (1 - b) + (at(i, j + 1, o) * (1 - a) + at(i + 1, j + 1, o) * a) * b);
  }
  return high;
}

/** 땅의 굴곡을 왼쪽 위에서 비춘 명암. w x h칸이고 -1(그늘)에서 1(볕)까지다. hills: 함께 비출 지형의 높이 */
export function relief(seed: string, w: number, h: number, hills?: Float32Array, ox = 0, oy = 0): Float32Array {
  const high = noise(seed, w, h, 56, 4, ox, oy);
  if (hills) for (let i = 0; i < high.length; i++) high[i]! += hills[i]! * 1.6;
  const out = lit(high, w, h, -0.55, -0.55, 9), far = 7;
  // 앰비언트 오클루전: 둘레보다 낮은 곳은 하늘빛이 덜 들어 어둡다
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0;
    for (const [dx, dy] of [[far, 0], [-far, 0], [0, far / 2 | 0], [0, -far / 2 | 0]] as const) sum += high[Math.max(0, Math.min(h - 1, y + dy)) * w + Math.max(0, Math.min(w - 1, x + dx))]!;
    out[y * w + x] = Math.max(-1, out[y * w + x]! - Math.max(0, sum / 4 - high[y * w + x]!) * 2.5);
  }
  return out;
}

