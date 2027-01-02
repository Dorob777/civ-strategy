/* 영웅 인형: 그림 한 장을 팔, 다리, 몸으로 나누어 겹치고 뼈대(rig.ts)를 따라 휘게 그린다. 전투 장면이 그 그림을 가져다 쓴다 */
import type { Look } from '../core/sim.ts';
import { BONES } from './bones.ts';
import { ease, program } from './paint.ts';
import { ARMS, apply, ball, solve, type Bones, type Dot, type Pose, type Solved } from './rig.ts';

/** img: 영웅 여섯이 3칸 2줄로 선 그림, cell: 그 가운데 몇 번째, arms: 무기 아홉 개를 세로로 쌓은 그림, nock: 활 그림에서 시위를 거는 자리(px. 반대쪽 끝은 좌우 대칭) */
export interface Doll { img: HTMLImageElement; cell: number; bones: Bones; arms: HTMLImageElement; classId: string; nock: Dot }
/** 인형 하나가 차지하는 자리(영웅 그림 한 칸을 1로 본다): 무기를 높이 들어도 잘리지 않는 크기 */
export const VIEW = { x: -0.8, y: -0.95, w: 2.95, h: 2.07 };
/** 거친 종족은 검은 쇠 무기를, 나머지는 은빛 무기를 든다 */
const DARK = ['orc', 'beast', 'demon', 'undead', 'dragon', 'darkelf'];
export const load = (src: string) => new Promise<HTMLImageElement>(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(i); i.src = src; });
/** 이 얼굴의 전신이 있는 그림과 칸. 얼굴 0~5는 a-종족-성별에, 6~8은 a-종족-x(윗줄 남자, 아랫줄 여자)에 있다 */
export const bodyOf = (raceId: string, sex: 'm' | 'f', face: number): { key: string; cell: number } => face < 6 ? { key: `${raceId}-${sex}`, cell: face } : { key: `${raceId}-x`, cell: face - 6 + (sex === 'f' ? 3 : 0) };
/** 이 영웅의 인형. arms: 직업과 다른 무기를 들었을 때 그 무기 */
export async function dollOf({ raceId, sex, face = 0, classId, arms = classId }: Pick<Look, 'raceId' | 'sex' | 'face' | 'classId' | 'arms'>): Promise<Doll> {
  const { key, cell } = bodyOf(raceId, sex, face), dark = DARK.includes(raceId), [img, sheet] = await Promise.all([load(`a-${key}.webp`), load(`arms-${dark ? 'dark' : 'light'}.webp`)]);
  return { img, cell, bones: (BONES[key] ?? BONES['human-m']!)[cell]!, arms: sheet, classId: arms, nock: dark ? [45, 9] : [18, 18] };
}
const KINDS = Object.keys(ARMS), GRID = 36, MASK = 160, LAYERS = 6; // 겹: 0 왼팔, 1 왼다리, 2 오른다리, 3 몸, 4 오른팔, 5 왼손

const seg = (x: number, y: number, a: Dot, b: Dot) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
/** 그림의 이 자리가 각 겹에 얼마나 드는지. 어깨와 골반은 두 겹에 함께 들어 팔다리를 들어도 틈이 없다 */
export function cut(b: Bones, x: number, y: number): number[] {
  const limb = (l: [Dot, Dot, Dot], r: number) => Math.min(seg(x, y, l[0], l[1]), seg(x, y, l[1], l[2])) / r, toe = (l: [Dot, Dot, Dot]): Dot => [l[2][0] + 0.07, b.foot - 0.02], { near, far, neck, hip, top, foot } = b;
  const an = limb(near.arm, 0.06), af = limb(far.arm, 0.055), ln = Math.min(limb(near.leg, 0.065), seg(x, y, near.leg[2], toe(near.leg)) / 0.05), lf = Math.min(limb(far.leg, 0.065), seg(x, y, far.leg[2], toe(far.leg)) / 0.05);
  const body = Math.min(seg(x, y, neck, hip) / 0.11, seg(x, y, [(top[0] + neck[0]) / 2, top[1] + 0.05], neck) / 0.09), legs = Math.min(ln, lf);
  const arm = (d: number, l: [Dot, Dot, Dot]): [number, number, number] => { const mine = ease((Math.min(body, legs) - d) * 3 + 0.5) * ease((2.1 - d) * 3), from = Math.hypot(x - l[0][0], y - l[0][1]); return [Math.max(mine, ease((0.066 - from) / 0.02)), mine * ease((from - 0.045) / 0.025), ease((0.055 - Math.hypot(x - l[2][0], y - l[2][1])) / 0.015)]; };
  const [n, nOnly] = arm(an, near.arm), [f, fOnly, palm] = arm(af, far.arm), line = hip[1] + (foot - hip[1]) * 0.2, own = Math.max(ease((2.4 - legs) * 2), ease((y - foot + 0.12) / 0.03)) * (1 - nOnly) * (1 - fOnly), below = ease((y - line) / 0.014 + 0.5), from = ease((y - hip[1]) / 0.02), split = ease((lf - ln) * 4 + 0.5);
  return [f, own * from * (1 - split), own * from * split, Math.max(0, 1 - Math.max(nOnly, fOnly, own * below)), n, f * palm];
}
/** 각 겹의 이 자리가 따르는 뼈와 그 몫 */
function follow(b: Bones, layer: number, x: number, y: number): [number, number][] {
  const two = (l: [Dot, Dot, Dot], first: number): [number, number][] => { const long = Math.hypot(l[2][0] - l[0][0], l[2][1] - l[0][1]), t = ease((((x - l[1][0]) * (l[2][0] - l[0][0]) + (y - l[1][1]) * (l[2][1] - l[0][1])) / long) / 0.07 + 0.5); return [[first, 1 - t], [first + 1, t]]; };
  /** 팔: 위팔, 아래팔, 손. 손목은 아래팔의 끝 4분의 1에서 꺾인다 */
  const arm = (l: [Dot, Dot, Dot], i: number): [number, number][] => { const [[, u], [, d]] = two(l, i) as [[number, number], [number, number]], dx = l[2][0] - l[1][0], dy = l[2][1] - l[1][1], h = ease((((x - l[1][0]) * dx + (y - l[1][1]) * dy) / (dx * dx + dy * dy) - 0.68) / 0.27); return [[i, u], [i + 1, d * (1 - h)], [i + 2, d * h]]; };
  if (layer === 4) return arm(b.near.arm, 6);
  if (layer === 0 || layer === 5) return arm(b.far.arm, 10);
  if (layer !== 3) { const l = layer === 2 ? b.near.leg : b.far.leg, i = layer === 2 ? 13 : 17, [[, u], [, d]] = two(l, i) as [[number, number], [number, number]], t = Math.max(ease((y - l[2][1]) / 0.035 + 0.5), ease((x - l[2][0] - 0.03) / 0.04) * ease((y - l[2][1] + 0.09) / 0.04)), tip = ease((x - ball(l, b.foot)[0]) / 0.03 + 0.5); return [[i, u], [i + 1, d * (1 - t)], [i + 2, d * t * (1 - tip)], [i + 3, d * t * tip]]; }
  const u = (b.hip[1] - y) / (b.hip[1] - b.neck[1]), wide = ease((0.19 - Math.abs(x - b.neck[0])) / 0.05);
  const belly = ease((u - 0.02) / 0.34), chest = ease((u - 0.34) / 0.34), neck = ease((u - 0.86) / 0.12) * wide, head = ease((u - 0.96) / 0.14) * wide;
  const near = (l: [Dot, Dot, Dot]) => ease((0.11 - Math.hypot(x - l[0][0], y - l[0][1])) / 0.08), trunk = chest * (1 - neck), n = near(b.near.arm), f = near(b.far.arm) * (1 - n);
  return [[0, 1 - belly], [1, belly * (1 - chest)], [2, trunk * (1 - n - f)], [5, trunk * n], [9, trunk * f], [3, chest * neck * (1 - head)], [4, chest * neck * head]];
}

const VERT = `#version 300 es
in vec2 at, uv, cut; out vec2 u, c;
void main() { u = uv; c = cut; gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0., 1.); }`;
const FRAG = `#version 300 es
precision mediump float; uniform sampler2D img, mask; uniform vec4 tint; uniform float dark; in vec2 u, c; out vec4 o;
void main() { vec4 p = mix(texture(img, u), tint, tint.a > 0. ? 1. : 0.); if (c.x >= 0.) p *= texture(mask, c).r; o = vec4(p.rgb * (1. - dark), p.a); }`;

interface Ready extends Doll { tex: WebGLTexture; armsTex: WebGLTexture; mask: WebGLTexture; spots: Float32Array; /** 몸에서 먼 머리카락, 날개, 천이 바람에 흔들리는 정도 */ loose: number[]; order: WebGLBuffer; parts: { layer: number; from: number; count: number }[]; weights: [number, number][][] }
export interface Stage { canvas: HTMLCanvasElement; /** 인형들을 그린다. 그림에서 i번째 인형의 자리는 [i * w, 0, w, h], 그림자는 [i * w / 4, h, w / 4, h / 4]이다 */ draw(poses: Pose[], t: number): Solved[]; w: number; h: number; close(): void }

/** WebGL을 못 쓰는 기기면 null */
export function stage(dolls: Doll[]): Stage | null {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, antialias: true }); if (!gl) return null;
  const unit = dolls.length > 2 ? 330 : 512, w = Math.round(VIEW.w * unit / 4) * 4, h = Math.round(VIEW.h * unit / 4) * 4; canvas.width = w * dolls.length; canvas.height = h * 1.25;
  const shader = program(gl, VERT, FRAG); if (!shader) return null;
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  ['at', 'uv', 'cut'].forEach((n, i) => { const l = gl.getAttribLocation(shader, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 24, i * 8); });
  const U = (n: string) => gl.getUniformLocation(shader, n), tint = U('tint'), dark = U('dark'); gl.uniform1i(U('img'), 0); gl.uniform1i(U('mask'), 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const made = new Map<HTMLImageElement, WebGLTexture>();
  const smooth = (mips: boolean) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mips) gl.generateMipmap(gl.TEXTURE_2D); };
  const picture = (i: HTMLImageElement) => { let t = made.get(i); if (!t) { t = gl.createTexture(); made.set(i, t); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (i.naturalWidth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); smooth(true); } return t; };

  const all: Ready[] = dolls.map(d => {
    const pixels = new Uint8Array(MASK * LAYERS * MASK);
    for (let y = 0; y < MASK; y++) for (let x = 0; x < MASK; x++) cut(d.bones, (x + 0.5) / MASK, (y + 0.5) / MASK).forEach((v, l) => { pixels[y * MASK * LAYERS + l * MASK + x] = v * 255; });
    const tex = picture(d.img), armsTex = picture(d.arms), mask = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mask); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, MASK * LAYERS, MASK, 0, gl.RED, gl.UNSIGNED_BYTE, pixels); smooth(false);
    const spots: number[] = [], loose: number[] = [], order: number[] = [], weights: [number, number][][] = [], parts: Ready['parts'] = [], cx = d.cell % 3, cy = Math.floor(d.cell / 3);
    for (let layer = 0; layer < LAYERS; layer++) {
      const from = order.length, seen = new Map<number, number>(); // 이웃한 칸이 함께 쓰는 점은 한 번만 계산한다
      for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
        let most = 0; for (let y = Math.floor(j / GRID * MASK) - 1; y <= (j + 1) / GRID * MASK; y++) for (let x = Math.floor(i / GRID * MASK) - 1; x <= (i + 1) / GRID * MASK; x++) if (x >= 0 && y >= 0 && x < MASK && y < MASK) most = Math.max(most, pixels[y * MASK * LAYERS + layer * MASK + x]!);
        if (most > 3) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]] as const) { const key = (j + b) * (GRID + 1) + i + a, x = (i + a) / GRID, y = (j + b) / GRID; order.push(seen.get(key) ?? weights.length); if (seen.has(key)) continue; seen.set(key, weights.length); spots.push(x, y, (cx + x) / 3, (cy + y) / 2, (layer + Math.max(0.004, Math.min(0.996, x))) / LAYERS, y); weights.push(follow(d.bones, layer, x, y).filter(([, k]) => k)); loose.push(layer === 3 ? Math.max(0, seg(x, y, d.bones.neck, d.bones.hip) - 0.13) : 0); }
      }
      parts.push({ layer, from, count: order.length - from });
    }
    const list = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, list); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    return { ...d, tex, armsTex, mask, spots: new Float32Array(spots), loose, order: list, parts, weights };
  });

  const draw = (poses: Pose[], t: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return all.map((d, n) => {
      const p = poses[n]!, s = solve(d.bones, p, d.classId), arms = ARMS[d.classId] ?? ARMS.sword!, tall = d.bones.foot - d.bones.top[1], put = new Float32Array(d.spots);
      const view = (x: number, y: number): Dot => [(x - VIEW.x) / VIEW.w, (y - VIEW.y) / VIEW.h];
      d.weights.forEach((l, i) => {
        const x = d.spots[i * 6]!, y = d.spots[i * 6 + 1]!; let px = 0, py = 0;
        for (const [b, k] of l) { const q = apply(s.bones[b]!, x, y); px += q[0] * k; py += q[1] * k; }
        const loose = d.loose[i]!;
        const v = view(px + Math.sin(t * 3.1 + y * 9) * loose * 0.1 - p.x * loose * 0.25, py + Math.sin(t * 2.3 + x * 7) * loose * 0.07); put[i * 6] = v[0]; put[i * 6 + 1] = v[1];
      });
      const quad = (a: Dot, b: Dot, half: number, box: [number, number, number, number]): number[] => { const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / long * half, ny = (b[0] - a[0]) / long * half; return [[a, -1, 0, 0], [b, -1, 1, 0], [a, 1, 0, 1], [b, -1, 1, 0], [b, 1, 1, 1], [a, 1, 0, 1]].flatMap(([q, k, u, v]) => { const [x, y] = q as Dot; return [...view(x + nx * (k as number), y + ny * (k as number)), box[0] + (u as number) * box[2], box[1] + (v as number) * box[3], -1, -1]; }); };
      const row = Math.max(0, KINDS.indexOf(d.classId)), bow = !!arms.left, weapon = bow ? [] : quad(s.butt, s.tip, arms.long * tall / 4, [0, (row + 0.004) / 9, 1, 0.992 / 9]), lines: number[] = [];
      if (bow) {
        // 활은 세로로 잘게 나누어 시위를 당긴 만큼 양 끝이 뒤로 휜다. 시위는 늘 활고자에 걸려 있다. 그림 한 칸은 512 x 256px이고 줌통의 가운데는 [256, 176]이다
        const long = arms.long * tall, c = Math.cos(s.aim), i = Math.sin(s.aim), bent = Math.min(1, p.pull);
        const on = (x: number, y: number): Dot => { const k = (x - 256) / 256, along = k / 2 * long * (1 - 0.07 * bent * k * k), front = ((y - 176) / 512 - 0.07 * bent * k * k) * long; return [s.hand[0] + i * along + c * front, s.hand[1] - c * along + i * front]; };
        for (let n = 0; n < 16; n++) for (const [x, y] of [[0, 1], [1, 1], [0, 255], [1, 1], [1, 255], [0, 255]] as const) { const px = (n + x) * 32; weapon.push(...view(...on(px, y)), px / 512, (row + y / 256) / 9, -1, -1); }
        const u = on(...d.nock), v = on(512 - d.nock[0], d.nock[1]), rest: Dot = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], k = Math.min(1, p.pull * 1.4), nock: Dot = [rest[0] + (s.other[0] - rest[0]) * k, rest[1] + (s.other[1] - rest[1]) * k];
        lines.push(...quad(u, nock, 0.0026, [0, 0, 0, 0]), ...quad(nock, v, 0.0026, [0, 0, 0, 0])); if (p.pull > 0.3) lines.push(...quad(nock, [s.hand[0] + c * 0.1, s.hand[1] + i * 0.1], 0.0042, [0, 0, 0, 0]));
      }
      for (const [vx, vy, vw, vh, black] of [[n * w, h / 4, w, h, 0], [n * w / 4, 0, w / 4, h / 4, 1]] as const) {
        gl.viewport(vx, vy, vw, vh); gl.uniform1f(dark, black); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d.mask); gl.activeTexture(gl.TEXTURE0);
        const body = (...layers: number[]) => { gl.bindTexture(gl.TEXTURE_2D, d.tex); gl.uniform4f(tint, 0, 0, 0, 0); gl.bufferData(gl.ARRAY_BUFFER, put, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.order); for (const l of layers) gl.drawElements(gl.TRIANGLES, d.parts[l]!.count, gl.UNSIGNED_SHORT, d.parts[l]!.from * 2); };
        const arm = () => { gl.bindTexture(gl.TEXTURE_2D, d.armsTex); gl.uniform4f(tint, 0, 0, 0, 0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(weapon), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, weapon.length / 6); if (lines.length) { gl.uniform4f(tint, 0.86, 0.82, 0.7, 1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lines), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, lines.length / 6); } };
        if (bow) { arm(); body(0, 1, 2, 3, 4); } else { body(0, 1, 2, 3); arm(); if (p.grip > 0.5) body(5); body(4); }
      }
      return s;
    });
  };
  return { canvas, draw, w, h, close: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}
