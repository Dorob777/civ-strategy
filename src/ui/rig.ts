/* 전투 장면의 영웅을 움직이는 뼈대. 그림 한 장에 뼈를 심고, 손과 발의 자리만 정하면 팔꿈치와 무릎은 따라 굽는다. 동작은 이어진 곡선이라 어느 순간에도 중간 모습이 있다 */
import { ease } from './paint.ts';
export type Dot = [number, number];
/** 그림 속 관절의 자리(칸의 가로세로를 1로 본 값). top: 정수리, foot: 땅. near: 보는 사람에게 가까운(오른쪽) 팔다리, far: 먼 쪽. arm: 어깨, 팔꿈치, 주먹. leg: 골반, 무릎, 발목 */
export interface Bones { top: Dot; neck: Dot; hip: Dot; foot: number; near: { arm: [Dot, Dot, Dot]; leg: [Dot, Dot, Dot] }; far: { arm: [Dot, Dot, Dot]; leg: [Dot, Dot, Dot] } }

/** 몸짓 하나. 각도는 도(0 앞, 90 아래, -90 위)이고, 길이는 골반에서 땅까지를 1로 본다.
    x, y: 골반이 옮겨 간 거리, lean: 앞으로 숙인 정도, head: 고개, arm, reach: 오른 주먹의 방향과 뻗은 정도(0~1), aim: 무기의 방향, off, far: 왼 주먹의 방향과 뻗은 정도,
    grip: 왼손도 무기를 잡는지(0~1), slide: 왼손이 잡는 자리(오른손에서의 거리), n*, f*: 오른발과 왼발의 자리(골반 아래에서)와 들린 높이와 꺾인 각도, pull: 당긴 시위(0~1), glow: 모인 마력(0~1), swell: 숨을 들이쉬어 부푼 가슴 */
const KEYS = ['x', 'y', 'lean', 'head', 'arm', 'reach', 'aim', 'off', 'far', 'grip', 'slide', 'nx', 'ny', 'nr', 'fx', 'fy', 'fr', 'pull', 'glow', 'swell'] as const;
export type Pose = Record<(typeof KEYS)[number], number>;
type Part = Partial<Pose>;
type Key = [at: number, pose: Part];

const STAND: Pose = { x: 0, y: 0.08, lean: 4, head: 0, arm: 62, reach: 0.62, aim: -48, off: 78, far: 0.62, grip: 0, slide: 0, nx: -0.34, ny: 0, nr: 0, fx: 0.34, fy: 0, fr: 0, pull: 0, glow: 0, swell: 0 };
const LUNGE: Part = { x: 0.2, y: 0.17, lean: 18, nx: -0.55, nr: 14, fx: 0.62 }, BACK: Part = { x: -0.12, y: 0.07, lean: -9, nx: -0.4, fx: 0.3 };

/** 무기마다의 자세와 공격. guard: 겨눈 자세, hit: 한 번 공격(0.42에 닿는다), combo: 잇따른 공격(0.3과 0.58에 닿는다). 쏘는 무기는 그보다 0.14 먼저 놓는다.
    long: 무기의 길이(키를 1로 본다), hold: 무기를 쥔 자리(손잡이 끝에서의 비율), left: 왼손에 쥔다, shot: 쏘아 보내는 것 */
export interface Arms { long: number; hold: number; left?: boolean; shot?: 'arrow' | 'bolt' | 'frost' | 'curse'; guard: Part; hit: Key[]; combo: Key[] }
export const ARMS: Record<string, Arms> = {
  // 검: 머리 위에서 내려 베고, 이어서 깊이 찌른다
  sword: { long: 0.66, hold: 0.13, guard: {},
    hit: [[0.21, { ...BACK, arm: -118, reach: 0.75, aim: -168, off: 20, far: 0.7, head: 6 }], [0.31, { x: 0.01, y: 0.14, lean: 3, nx: -0.4, fx: 0.52, arm: -94, reach: 0.9, aim: -158, off: 20, far: 0.75, head: -3, fy: 0.09 }], [0.42, { ...LUNGE, arm: 1, reach: 0.97, aim: 3, off: 140, far: 0.7, head: -8 }], [0.51, { ...LUNGE, x: 0.24, y: 0.22, lean: 24, arm: 54, reach: 0.9, aim: 63, off: 160, far: 0.75, head: -7 }], [0.68, { x: 0.1, lean: 12, arm: 85, reach: 0.54, aim: 26, off: 116, fx: 0.62, nx: -0.49 }]],
    combo: [[0.16, { ...BACK, arm: -118, reach: 0.86, aim: -165, off: 20 }], [0.3, { ...LUNGE, arm: 0, reach: 0.96, aim: 8, off: 140 }], [0.38, { ...LUNGE, arm: 60, reach: 0.85, aim: 60, off: 150 }], [0.48, { x: -0.06, y: 0.12, lean: -2, arm: 120, reach: 0.5, aim: 0, off: 10, far: 0.8 }], [0.58, { ...LUNGE, x: 0.3, lean: 24, arm: -4, reach: 1, aim: -3, off: 165, far: 0.8 }], [0.74, { ...LUNGE, x: 0.2, arm: 10, reach: 0.85, aim: -12 }]] },
  // 창: 두 손으로 당겼다가 몸을 실어 찌르고, 이어서 머리 위로 돌려 내리친다
  spear: { long: 1.22, hold: 0.3, guard: { arm: 112, reach: 0.55, aim: -14, grip: 1, slide: 0.34 },
    hit: [[0.22, { x: -0.18, y: 0.07, lean: -9, nx: -0.4, fx: 0.3, arm: 158, reach: 0.78, aim: -4, grip: 1, slide: 0.42 }], [0.32, { x: -0.06, y: 0.17, lean: 4, nx: -0.4, fx: 0.51, arm: 160, reach: 0.82, aim: -3, grip: 1, slide: 0.42, head: -4, fy: 0.08 }], [0.375, { x: 0.13, y: 0.18, lean: 13, arm: 67, reach: 0.39, aim: -3, slide: 0.27, fx: 0.62, nx: -0.44 }], [0.42, { ...LUNGE, x: 0.3, lean: 22, arm: 8, reach: 0.88, aim: -1, grip: 1, slide: 0.15, head: -9 }], [0.475, { ...LUNGE, x: 0.33, y: 0.21, lean: 25, arm: 9, reach: 0.92, aim: 0, grip: 1, slide: 0.15, head: -9 }], [0.65, { arm: 117, reach: 0.6, aim: -4, grip: 1, slide: 0.32, x: 0.04, y: 0.16, lean: 6, fx: 0.62, nx: -0.51 }]],
    combo: [[0.17, { ...BACK, x: -0.16, arm: 158, reach: 0.78, aim: -4, grip: 1, slide: 0.42 }], [0.3, { ...LUNGE, x: 0.26, arm: 8, reach: 0.96, aim: -1, grip: 1, slide: 0.12 }], [0.38, { ...LUNGE, x: 0.1, arm: 80, reach: 0.6, aim: -40, grip: 1, slide: 0.25 }], [0.47, { ...BACK, arm: -70, reach: 0.75, aim: -128, grip: 1, slide: 0.2 }], [0.58, { ...LUNGE, lean: 24, arm: 18, reach: 0.9, aim: 12, grip: 1, slide: 0.2 }], [0.7, { ...LUNGE, arm: 50, reach: 0.8, aim: 28, grip: 1, slide: 0.24 }]] },
  // 도: 아래에서 위로 걷어 올리고, 이어서 되돌려 내려 벤다
  blade: { long: 0.64, hold: 0.13, guard: { arm: 84, reach: 0.66, aim: 24, off: 48, far: 0.6 },
    hit: [[0.18, { x: -0.12, y: 0.2, lean: 10, nx: -0.4, fx: 0.3, arm: 148, reach: 0.74, aim: 158, off: 30, far: 0.75, head: -6 }], [0.315, { x: -0.03, y: 0.27, lean: 12, nx: -0.4, fx: 0.51, arm: 135, reach: 0.92, aim: 149, off: 30, far: 0.78, head: -7, fy: 0.07 }], [0.42, { ...LUNGE, y: 0.13, lean: 10, arm: 4, reach: 0.98, aim: -6, off: 120, far: 0.7, head: -5 }], [0.515, { ...LUNGE, y: 0.06, lean: -4, arm: -56, reach: 0.95, aim: -102, off: 154, far: 0.8 }], [0.69, { arm: -18, reach: 0.52, aim: -82, x: 0.09, y: 0.12, off: 108, fx: 0.56 }]],
    combo: [[0.16, { ...BACK, y: 0.2, lean: 10, arm: 146, reach: 0.9, aim: 156, off: 30, far: 0.75 }], [0.3, { ...LUNGE, lean: 8, arm: 2, reach: 0.97, aim: -8, off: 120 }], [0.4, { ...LUNGE, y: 0.05, lean: -6, arm: -84, reach: 0.95, aim: -140, off: 130 }], [0.48, { ...LUNGE, x: 0.1, y: 0.06, lean: -6, arm: -92, reach: 0.92, aim: -152, off: 60 }], [0.58, { ...LUNGE, x: 0.28, lean: 22, arm: 6, reach: 0.98, aim: 14, off: 150 }], [0.72, { ...LUNGE, lean: 24, arm: 84, reach: 0.9, aim: 96, off: 160 }]] },
  // 도끼: 뛰어올라 두 손으로 찍는다
  axe: { long: 0.82, hold: 0.34, guard: { arm: 72, reach: 0.6, aim: -42, grip: 1, slide: -0.17 },
    hit: [[0.155, { y: 0.31, lean: 16, arm: 100, reach: 0.6, aim: 10, grip: 1, slide: -0.17, x: -0.08, head: -9 }], [0.275, { x: 0.06, y: -0.3, lean: -14, arm: -87, reach: 0.9, aim: -146, grip: 1, slide: -0.17, nx: -0.34, ny: 0.49, nr: 50, fx: 0.18, fy: 0.34, fr: 10, head: 6 }], [0.35, { x: 0.16, y: -0.12, lean: 6, head: -6, arm: -44, reach: 0.88, aim: -110, nx: -0.42, ny: 0.29, nr: 47, fx: 0.55, fy: 0.16, fr: -8 }], [0.42, { x: 0.2, y: 0.24, lean: 26, nx: -0.55, nr: 22, fx: 0.62, head: -14, arm: 16, reach: 0.95, aim: 19, grip: 1, slide: -0.17 }], [0.505, { ...LUNGE, x: 0.25, y: 0.38, lean: 36, head: -14, arm: 41, reach: 0.93, aim: 51, grip: 1, slide: -0.17 }], [0.715, { ...LUNGE, x: 0.1, y: 0.24, lean: 23, arm: 76, reach: 0.7, aim: 29, grip: 1, slide: -0.17, head: -8 }]],
    combo: [[0.16, { ...BACK, arm: 160, reach: 0.8, aim: 170, grip: 1, slide: -0.15 }], [0.3, { ...LUNGE, arm: 6, reach: 0.95, aim: -4, grip: 1, slide: -0.17 }], [0.37, { ...LUNGE, y: 0.1, lean: 0, arm: -60, reach: 0.9, aim: -96, grip: 1, slide: -0.17 }], [0.47, { ...LUNGE, x: 0.12, y: -0.14, lean: -14, arm: -108, reach: 0.9, aim: -168, grip: 1, slide: -0.17, ny: 0.2, nr: 40, fy: 0.2 }], [0.58, { ...LUNGE, y: 0.32, lean: 34, head: -12, arm: 28, reach: 0.95, aim: 36, grip: 1, slide: -0.17 }], [0.74, { ...LUNGE, y: 0.3, lean: 30, arm: 46, reach: 0.9, aim: 50, grip: 1, slide: -0.17 }]] },
  // 철퇴: 뒤로 크게 돌려 온몸으로 내려친다
  mace: { long: 0.66, hold: 0.16, guard: { arm: 96, reach: 0.72, aim: -20, off: 46, far: 0.62 },
    hit: [[0.16, { x: -0.1, lean: 12, arm: 162, reach: 0.76, aim: 151, off: 10, far: 0.75, y: 0.16 }], [0.255, { x: -0.16, y: 0.07, lean: -6, nx: -0.4, fx: 0.3, arm: 225, reach: 0.95, aim: 200, off: 0, far: 0.8, head: 6 }], [0.345, { x: 0.09, y: 0.12, lean: 8, nx: -0.4, fx: 0.6, arm: 301, reach: 0.96, aim: 265, off: 20, far: 0.8, nr: 14 }], [0.42, { ...LUNGE, y: 0.24, lean: 28, arm: 372, reach: 0.96, aim: 372, off: 170, far: 0.8, head: -12 }], [0.53, { ...LUNGE, x: 0.26, y: 0.26, lean: 32, arm: 404, reach: 0.95, aim: 423, off: 180, far: 0.85, head: -9 }], [0.735, { ...LUNGE, x: 0.1, lean: 14, arm: 458, reach: 0.59, aim: 409, off: 109 }], [1, { arm: 456, aim: 340 }]],
    combo: [[0.1, { x: -0.1, arm: 168, reach: 0.9, aim: 172, off: 10 }], [0.2, { ...BACK, arm: 262, reach: 0.95, aim: 244, off: 20 }], [0.3, { ...LUNGE, lean: 24, arm: 368, reach: 0.96, aim: 378, off: 160 }], [0.4, { ...LUNGE, lean: 20, arm: 462, reach: 0.95, aim: 486, off: 150 }], [0.49, { ...LUNGE, x: 0.12, lean: -6, arm: 606, reach: 0.95, aim: 606, off: 40 }], [0.58, { ...LUNGE, x: 0.3, y: 0.26, lean: 30, arm: 732, reach: 0.97, aim: 744, off: 170 }], [0.76, { ...LUNGE, lean: 24, arm: 776, reach: 0.9, aim: 770 }], [1, { arm: 816, aim: 700 }]] },
  // 활: 시위를 뺨까지 당겼다가 놓는다. 잇따라 쏠 때는 빠르게 두 발
  bow: { long: 0.8, hold: 0.5, left: true, shot: 'arrow', guard: { arm: 70, reach: 0.5, aim: 12, off: 42, far: 0.72 },
    hit: [[0.085, { lean: 0, arm: 4, reach: 0.64, aim: 4, off: 3, far: 0.92 }], [0.22, { x: -0.03, y: 0.07, lean: -5, nx: -0.4, fx: 0.3, arm: -29, reach: 0.26, aim: -3, off: -4, far: 0.98, pull: 1 }], [0.28, { x: -0.03, y: 0.07, lean: -5, nx: -0.4, fx: 0.3, arm: -32, reach: 0.25, aim: -3, off: -4, far: 0.98, pull: 1 }], [0.301, { x: -0.05, lean: -6, arm: 78, reach: 0.09, aim: -2, off: -5, far: 0.98 }], [0.337, { x: -0.07, y: 0.07, lean: -7, nx: -0.4, fx: 0.3, arm: 185, reach: 0.39, aim: -1, off: -5, far: 0.98 }], [0.47, { lean: -4, arm: 168, reach: 0.46, aim: 6, off: 3, far: 0.96 }], [0.71, { arm: 100, reach: 0.5, aim: 22, off: 32, far: 0.85 }]],
    combo: [[0.03, { lean: 0, arm: 12, reach: 0.8, aim: 4, off: 8, far: 0.92 }], [0.1, { ...BACK, lean: -5, arm: -16, reach: 0.3, aim: -3, off: -4, far: 0.98, pull: 1 }], [0.16, { ...BACK, lean: -5, arm: -18, reach: 0.28, aim: -3, off: -4, far: 0.98, pull: 1 }], [0.18, { ...BACK, lean: -7, arm: 176, reach: 0.5, aim: -6, off: -5, far: 0.98 }], [0.26, { arm: 72, reach: 0.41, aim: -2, off: -2, far: 0.95 }], [0.31, { lean: 0, arm: 10, reach: 0.8, aim: -2, off: -2, far: 0.95 }], [0.38, { ...BACK, lean: -6, arm: -17, reach: 0.28, aim: -5, off: -6, far: 0.98, pull: 1 }], [0.44, { ...BACK, lean: -6, arm: -18, reach: 0.28, aim: -5, off: -6, far: 0.98, pull: 1 }], [0.46, { ...BACK, lean: -8, arm: 176, reach: 0.52, aim: -8, off: -7, far: 0.98 }], [0.68, { lean: -4, arm: 165, reach: 0.55, off: -2, far: 0.96, aim: -2 }]] },
  // 석궁: 어깨에 견착해 쏘고, 반동을 받아 낸 뒤 다시 건다
  crossbow: { long: 0.62, hold: 0.28, shot: 'bolt', guard: { arm: 58, reach: 0.52, aim: 14, grip: 1, slide: 0.19 },
    hit: [[0.16, { x: 0, y: 0.13, lean: 9, nx: -0.4, fx: 0.3, head: 2, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.28, { x: 0, y: 0.13, lean: 9, nx: -0.4, fx: 0.3, head: 2, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.319, { x: -0.08, y: 0.1, lean: -3, nx: -0.4, fx: 0.3, arm: -6, reach: 0.42, aim: -11, grip: 1, slide: 0.2, head: 7 }], [0.405, { lean: 5, arm: 14, reach: 0.5, aim: 2, grip: 1, slide: 0.2 }], [0.59, { y: 0.14, lean: 18, head: 10, arm: 50, reach: 0.6, aim: 49, grip: 1, slide: 0.18 }], [0.755, { y: 0.12, lean: 12, head: 8, arm: 64, reach: 0.56, aim: 42, grip: 1, slide: -0.08 }]],
    combo: [[0.08, { y: 0.13, lean: 6, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.16, { y: 0.13, lean: 6, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.19, { ...BACK, lean: -9, arm: -6, reach: 0.42, aim: -19, grip: 1, slide: 0.2 }], [0.28, { lean: 10, arm: 40, reach: 0.55, aim: 40, grip: 1, slide: -0.04 }], [0.36, { y: 0.15, lean: 8, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.44, { y: 0.15, lean: 8, arm: 6, reach: 0.52, aim: -2, grip: 1, slide: 0.2, pull: 1 }], [0.48, { ...BACK, lean: -10, arm: -8, reach: 0.42, aim: -21, grip: 1, slide: 0.2 }], [0.7, { arm: 20, reach: 0.5, aim: 2, grip: 1, slide: 0.2 }]] },
  // 지팡이: 높이 들어 빛을 모으고 앞으로 뻗어 쏜다
  mage: { long: 1.02, hold: 0.5, shot: 'frost', guard: { lean: 1, arm: 40, reach: 0.62, aim: -84, off: 70, far: 0.62 },
    hit: [[0.135, { x: -0.12, y: 0.02, lean: -8, nx: -0.4, fx: 0.3, head: -8, arm: -52, reach: 0.95, aim: -98, off: 14, far: 0.69, glow: 0.7 }], [0.207, { x: -0.045, y: 0.02, lean: -10, nx: -0.4, fx: 0.45, head: -8, arm: -58, reach: 0.96, aim: -104, off: -17, far: 0.85, glow: 1, fy: 0.06 }], [0.28, { ...LUNGE, lean: 12, arm: 2, reach: 0.9, aim: -22, off: 79, far: 0.62, glow: 1, head: -6 }], [0.391, { ...LUNGE, y: 0.21, lean: 21, arm: 17, reach: 0.9, aim: -9, off: 142, far: 0.79, glow: 0.08 }], [0.68, { arm: 56, reach: 0.7, aim: -49, off: 99, far: 0.75, lean: 11 }]],
    combo: [[0.08, { ...BACK, y: 0.02, lean: -8, arm: -52, reach: 0.95, aim: -98, off: -30, far: 0.8, glow: 1 }], [0.16, { ...LUNGE, lean: 10, arm: 2, reach: 0.9, aim: -22, off: 100, far: 0.7, glow: 1 }], [0.27, { x: 0.05, lean: 2, arm: 70, reach: 0.6, aim: -60, off: 150, far: 0.8, glow: 0.4 }], [0.36, { ...BACK, y: -0.02, lean: -12, head: -8, arm: -66, reach: 0.97, aim: -112, off: -40, far: 0.9, glow: 1 }], [0.44, { ...LUNGE, x: 0.26, lean: 16, arm: 2, reach: 0.95, aim: -18, off: -2, far: 1, glow: 1 }], [0.62, { ...LUNGE, arm: 6, reach: 0.9, aim: -24, off: 4, far: 0.95, glow: 0.1 }]] },
  // 보주: 두 팔로 기운을 끌어모아 저주를 던진다
  warlock: { long: 0.28, hold: -0.1, shot: 'curse', guard: { arm: 20, reach: 0.6, aim: -90, off: 60, far: 0.6 },
    hit: [[0.125, { x: -0.12, y: 0.21, lean: 6, nx: -0.4, fx: 0.3, head: -6, arm: 28, reach: 0.42, aim: -90, off: -21, far: 0.62, glow: 0.6 }], [0.215, { x: -0.12, y: 0.07, lean: -14, nx: -0.4, fx: 0.3, head: -10, arm: -58, reach: 0.78, aim: -90, off: 20, far: 0.79, glow: 1 }], [0.28, { ...LUNGE, lean: 20, arm: 0, reach: 0.98, aim: -30, off: 121, far: 0.68, glow: 1, head: -9 }], [0.395, { ...LUNGE, y: 0.23, lean: 25, arm: 21, reach: 0.95, aim: -16, off: 163, far: 0.82, glow: 0.06 }], [0.66, { arm: 54, reach: 0.45, aim: -80, off: 26, far: 0.69 }]],
    combo: [[0.08, { ...BACK, lean: -8, arm: -60, reach: 0.9, aim: -90, off: 170, far: 0.8, glow: 1 }], [0.16, { ...LUNGE, lean: 14, arm: 4, reach: 0.97, aim: -30, off: 120, glow: 1 }], [0.27, { arm: 90, reach: 0.7, aim: -60, off: 90, far: 0.8, glow: 0.5 }], [0.36, { ...BACK, y: -0.02, lean: -16, head: -10, arm: -88, reach: 0.98, aim: -90, off: -32, far: 0.82, glow: 1 }], [0.44, { ...LUNGE, x: 0.28, lean: 24, arm: 2, reach: 1, aim: -30, off: 10, far: 0.96, glow: 1 }], [0.64, { ...LUNGE, arm: 12, reach: 0.9, aim: -40, off: 30, glow: 0.1 }]] },
};
const armsOf = (classId: string) => ARMS[classId] ?? ARMS.sword!;
const full = (classId: string, p: Part = {}): Pose => ({ ...STAND, ...armsOf(classId).guard, ...p });

/** 몸은 한꺼번에 움직이지 않는다: 골반이 먼저 나가고 고개와 빈손이 뒤따른다(동작 길이의 비율) */
const LAG: Partial<Pose> = { x: -0.02, y: -0.02, nx: -0.02, fx: -0.02, ny: -0.02, fy: -0.02, nr: -0.02, fr: -0.02, lean: -0.01, head: 0.025, off: 0.03, far: 0.03 };
function flow(classId: string, keys: Key[], f: number): Pose {
  f = Math.max(0, Math.min(1, f));
  const out = track(classId, keys, f), late = new Map<number, Pose>();
  if (!armsOf(classId).left) for (const k of KEYS) { const d = LAG[k]; if (!d) continue; let p = late.get(d); if (!p) late.set(d, p = track(classId, keys, f - d * Math.sin(f * Math.PI))); out[k] = p[k]; } // 활은 왼손이 겨누므로 늦추지 않는다
  return out;
}
/** 동작 곡선: 열쇠 자세들을 멈추지 않고 부드럽게 지난다. 처음과 끝은 겨눈 자세다 */
function track(classId: string, keys: Key[], f: number): Pose {
  const open = full(classId), last = keys.at(-1)!, list: [number, Pose][] = [[0, open], ...keys.map(([t, p]): [number, Pose] => [t, full(classId, p)]), ...(last[0] < 1 ? [[1, open] as [number, Pose]] : [])];
  f = Math.max(0, Math.min(1, f));
  let i = 0; while (i < list.length - 2 && f > list[i + 1]![0]) i++;
  const [t0, a] = list[i]!, [t1, b] = list[i + 1]!, [tp, p] = list[i - 1] ?? [t0, a], [tn, n] = list[i + 2] ?? [t1, b], d = t1 - t0, u = (f - t0) / d, u2 = u * u, u3 = u2 * u, out = {} as Pose;
  for (const k of KEYS) {
    const step = b[k] - a[k], m = (ends: boolean, slope: number) => !ends || slope * step <= 0 ? 0 : Math.sign(step) * Math.min(Math.abs(slope * d), Math.abs(step) * 3); // 넘치거나 되돌아가지 않게 기울기를 묶는다
    const m0 = m(i > 0 && (a[k] - p[k]) * step > 0, (b[k] - p[k]) / (t1 - tp)), m1 = m(i < list.length - 2 && (n[k] - b[k]) * step > 0, (n[k] - a[k]) / (tn - t0));
    out[k] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1;
  }
  return out;
}

export type Act = { since?: number; kind: 'idle' | 'run' | 'roar' | 'block' | 'dodge' | 'hit' | 'fall' } | { kind: 'attack'; f: number; combo: boolean } | /** far: 지금까지 온 거리, fast: 빠르기(앞으로 +) */ { kind: 'step'; far: number; fast: number };
/** 이 순간의 몸짓. t: 초 */
export function pose(classId: string, act: Act, t: number): Pose {
  const g = full(classId), breath = Math.sin(t * 2.6), { left } = armsOf(classId), two = g.grip ? { grip: 1, slide: g.slide } : {};
  const age = act.kind === 'attack' || act.kind === 'step' ? 0 : act.since ?? (act.kind === 'fall' ? 1 : 0.16);
  const variant = Math.sin((t - age) * 5), pulse = (at: number, width: number) => Math.exp(-(((age - at) / width) ** 2));
  switch (act.kind) {
    case 'attack': return flow(classId, act.combo ? armsOf(classId).combo : armsOf(classId).hit, act.f);
    case 'idle': { const sway = Math.sin(t * 1.3); return { ...g, y: g.y * 0.5 + breath * 0.008 + sway * sway * 0.02, lean: g.lean + breath * 0.7 - sway * 1.6, x: sway * 0.055, head: g.head + Math.sin(t * 0.9 - 0.6) * 3.5 + sway * 1.2, arm: g.arm + Math.sin(t * 2.6 - 0.4) * 2.5, aim: g.aim + Math.sin(t * 2.6 - 0.9) * 3, off: g.off - Math.sin(t * 2.6 - 0.6) * 3 + sway * 4, swell: breath * 0.014 }; }
    case 'step': { const k = Math.min(1, Math.abs(act.fast) / 1.2), q = act.far * 5.5, up = (v: number) => Math.max(0, Math.sin(v)) * 0.13 * k, side = act.fast < 0 ? -1 : 1; return { ...g, y: g.y + 0.03 * k, lean: g.lean + act.fast * 2.5, aim: g.aim + Math.sin(t * 5) * 3, nx: g.nx + Math.cos(q) * 0.17 * k, ny: up(-q * side), fx: g.fx - Math.cos(q) * 0.17 * k, fy: up(q * side) }; }
    case 'run': {
      const p = t * 11, foot = (q: number) => { const s = Math.sin(q), up = Math.max(0, -s); return { x: Math.cos(q) * 0.5, y: up * 0.34, r: up * 62 - Math.max(0, Math.cos(q)) * 14 }; }, n = foot(p), f = foot(p + Math.PI), swing = Math.cos(p);
      return { ...g, x: 0.06, y: 0.05 - Math.abs(Math.sin(p)) * 0.08, lean: 17 + Math.sin(p * 2) * 2, head: -8 - Math.sin(p * 2 - 0.5) * 3, arm: left ? 88 + swing * 46 : 92 - swing * 16, reach: left ? 0.6 : 0.72, aim: left ? 30 : classId === 'mage' || classId === 'spear' ? -24 + swing * 4 : classId === 'warlock' ? -90 : 14 - swing * 8, off: left ? 60 : 82 + swing * 46, far: left ? 0.7 : 0.62, ...two, nx: n.x, ny: n.y, nr: n.r, fx: f.x, fy: f.y, fr: f.r };
    }
    case 'roar': { const w = Math.sin(t * 9) * 4; return { ...g, y: 0.05, lean: -8, head: -14, arm: -74 + w, reach: 0.93, aim: left ? -40 : -82 + w * 1.5, off: left ? -50 : 148, far: left ? 0.92 : 0.8, grip: 0, glow: 0.8 }; }
    case 'block': {
      const k = pulse(0.15, 0.078);
      return { ...g, x: -0.13 * k, y: 0.14 + 0.1 * k, lean: 7 - 17 * k, head: 5, nx: -0.44, ...(left ? { off: -14, far: 0.7, aim: -24, arm: 30, reach: 0.5 } : classId === 'warlock' ? { arm: -8, reach: 0.8, off: -14, far: 0.85, glow: 1 } : { arm: 6 + 12 * variant, reach: 0.77 - 0.23 * k, aim: -62 - 17 * k, off: g.grip ? g.off : 20, far: 0.66, ...two }) };
    }
    case 'dodge': {
      const k = pulse(0.12, 0.115), duck = (1 + variant) / 2;
      return { ...g, x: -0.32 * k, y: 0.12 + (0.08 + duck * 0.19) * k, lean: (-34 + duck * 24) * k, head: 9 * k, arm: 99, reach: 0.69, aim: g.aim + 32 * k, off: 24, far: 0.7, nx: -0.54, fx: 0.34, fy: 0.06 * k, fr: -12 * k };
    }
    case 'hit': {
      const k = pulse(0.055, 0.115), sink = pulse(0.19, 0.1);
      return { ...g, x: -0.18 * k - 0.1 * sink, y: 0.09 + 0.16 * sink, lean: (-27 + variant * 11) * k + 12 * sink, head: -16 * pulse(0.09, 0.08) + sink * 8, arm: g.arm + 44 * k, reach: 0.74, aim: g.aim + 67 * pulse(0.135, 0.13), off: 63 - 49 * k, far: 0.8, nx: -0.49, fy: 0.1 * k, fr: -17 * k };
    }
    case 'fall': {
      // 먼저 무릎이 꺾이고 상체와 고개가 뒤늦게 가라앉는다
      const drop = (start: number) => ease((age - start) / 0.33);
      const k = drop(0), fold = drop(0.15), bounce = pulse(0.41, 0.055);
      return { ...g, x: -0.16 + 0.19 * k, y: 0.11 + 0.53 * k - 0.045 * bounce, lean: -26 + (78 + variant * 7) * fold, head: -12 + 41 * drop(0.23), arm: 117 - 65 * fold, reach: 0.69, aim: g.aim + (45 - g.aim) * fold, off: 20 + 93 * k, far: 0.69, grip: g.grip * (1 - fold), nx: -0.54, nr: 63 * k, fx: 0.34 };
    }
  }
}
/** 여러 순간의 몸짓을 섞는다. 동작이 바뀔 때 끊기지 않는다 */
export function blend(list: Pose[]): Pose { const out = {} as Pose; for (const k of KEYS) out[k] = list.reduce((n, p) => n + p[k], 0) / list.length; return out; }

const rad = Math.PI / 180, gap = (a: Dot, b: Dot) => Math.hypot(b[0] - a[0], b[1] - a[1]), turn = (a: Dot, b: Dot) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** 뼈 하나의 움직임: 그림의 from에 있던 관절을 to로 옮기고 그 둘레로 a만큼 돌린다 */
export interface Move { from: Dot; to: Dot; a: number; /** 크기 */ k?: number }
export const apply = ({ from, to, a, k = 1 }: Move, x: number, y: number): Dot => { const c = Math.cos(a) * k, s = Math.sin(a) * k, dx = x - from[0], dy = y - from[1]; return [to[0] + dx * c - dy * s, to[1] + dx * s + dy * c]; };

/** 그림은 머리가 크고 다리가 짧다. 머리를 줄이고 다리를 늘려, 무릎을 굽혀도 어른의 비율로 보이게 한다 */
const HEAD = 0.74, LEG = 1.13;
/** 발볼의 자리: 발목에서 앞으로, 땅에서 위로 */
export const ball = (l: [Dot, Dot, Dot], foot: number): Dot => [l[2][0] + 0.035, foot - 0.012];
/** 뼈의 순서: 0 골반, 1 배, 2 가슴, 3 목, 4 머리, 오른팔 5 어깨 6 위팔 7 아래팔 8 손, 왼팔 9~12, 오른다리 13 넓적다리 14 정강이 15 발 16 발끝, 왼다리 17~20. hand: 무기를 쥔 자리, other: 다른 손, aim: 무기의 각도(라디안) */
export interface Solved { bones: Move[]; hand: Dot; other: Dot; aim: number; tip: Dot; butt: Dot }
/** 몸짓을 그림의 뼈대에 맞춰 푼다. 손과 발의 자리에서 팔꿈치와 무릎을 구한다 */
export function solve(b: Bones, p: Pose, classId: string): Solved {
  const leg = b.foot - b.hip[1], tall = b.foot - b.top[1], lean = p.lean * rad, { long, hold, left } = armsOf(classId);
  const pelvis: Move = { from: b.hip, to: [b.hip[0] + p.x * leg, b.hip[1] + (p.y + 1 - LEG) * leg], a: lean * 0.35 };
  const spine = (u: number): Dot => [b.hip[0] + (b.neck[0] - b.hip[0]) * u, b.hip[1] + (b.neck[1] - b.hip[1]) * u], joint = (on: Move, at: Dot, a: number, k?: number): Move => ({ from: at, to: apply(on, ...at), a, ...(k ? { k } : {}) });
  const belly = joint(pelvis, spine(0.22), lean * 0.72), chest = joint(belly, spine(0.52), lean * 1.08, 1 + p.swell), neck = joint(chest, spine(0.92), lean * 0.75 + p.head * 0.45 * rad), head = joint(neck, b.neck, lean * 0.45 + p.head * rad, HEAD);
  /** 두 마디를 굽혀 끝이 to에 닿게 한다. side: 굽는 쪽 */
  const reach = ([r, m, e]: [Dot, Dot, Dot], root: Dot, to: Dot, side: 1 | -1, k = 1): [Move, Move] => {
    const u = gap(r, m) * k, l = gap(m, e) * k, d = Math.max(Math.abs(u - l) + 1e-4, Math.min(u + l - 1e-4, gap(root, to))), way = turn(root, to), a = way + side * Math.acos(Math.max(-1, Math.min(1, (u * u + d * d - l * l) / (2 * u * d))));
    const mid: Dot = [root[0] + Math.cos(a) * u, root[1] + Math.sin(a) * u], end: Dot = [root[0] + Math.cos(way) * d, root[1] + Math.sin(way) * d];
    return [{ from: r, to: root, a: a - turn(r, m), k }, { from: m, to: mid, a: turn(mid, end) - turn(m, e), k }];
  };
  const size = (l: [Dot, Dot, Dot]) => gap(l[0], l[1]) + gap(l[1], l[2]), polar = (at: Dot, deg: number, r: number): Dot => [at[0] + Math.cos(deg * rad) * r, at[1] + Math.sin(deg * rad) * r];
  /** 팔을 뻗으면 어깨도 그쪽으로 따라 나간다 */
  const shrug = (at: Dot, way: number, r: number, l: [Dot, Dot, Dot]): Dot => polar(at, way, size(l) * 0.1 * ease((r - 0.45) / 0.55));
  const fs = apply(chest, ...b.far.arm[0]), ns = shrug(apply(chest, ...b.near.arm[0]), p.arm, p.reach, b.near.arm);
  // 보조 손의 팔 길이를 넘으면 주먹과 자루를 함께 당긴다
  const target = polar(ns, p.arm, size(b.near.arm) * p.reach), center = polar(fs, p.aim, -p.slide * tall);
  // 아래로 휘두를 때 손을 먼저 들어 수직을 지나는 순간 날이 튀지 않게 한다
  const floor = b.foot - Math.max(0, Math.sin(p.aim * rad)) * long * tall * (1 - hold);
  if (!left) target[1] = Math.min(target[1], floor);
  const excess = Math.max(0, gap(center, target) - size(b.far.arm) + 0.0001);
  const handle = polar(target, turn(target, center) / rad, excess * p.grip);
  if (!left) handle[1] = Math.min(handle[1], floor);
  const near = reach(b.near.arm, ns, handle, 1), fist = apply(near[1], ...b.near.arm[2]);
  const aim = p.aim * rad;
  const free = polar(fs, p.off, size(b.far.arm) * p.far), held: Dot = [fist[0] + Math.cos(aim) * p.slide * tall, fist[1] + Math.sin(aim) * p.slide * tall], goal: Dot = [free[0] + (held[0] - free[0]) * p.grip, free[1] + (held[1] - free[1]) * p.grip], fr = shrug(fs, turn(fs, goal) / rad, gap(fs, goal) / size(b.far.arm), b.far.arm), far = reach(b.far.arm, fr, goal, 1), palm = apply(far[1], ...b.far.arm[2]);
  const walk = (l: [Dot, Dot, Dot], x: number, y: number, r: number): [Move, Move, Move, Move] => { const sole = b.foot - l[2][1], ankle: Dot = [b.hip[0] + x * leg, b.foot - Math.max(0, y) * leg - sole * (Math.cos(r * rad) + Math.abs(Math.sin(r * rad)) * 1.25)], [t, s] = reach(l, apply(pelvis, ...l[0]), ankle, -1, LEG); const flat: Move = { from: l[2], to: apply(s, ...l[2]), a: r * rad }; return [t, s, flat, joint(flat, ball(l, b.foot), r * rad * (r > 0 ? 1 - 0.7 * ease(1 - y / 0.12) : 1))]; }; // 뒤꿈치를 들면 발끝은 땅에 남는다
  /** 손목은 쥔 무기 쪽으로, 빈손은 아래로 조금 꺾인다 */
  const wrist = (l: [Dot, Dot, Dot], fore: Move, want: number, much: number): Move => { const now = fore.a + turn(l[1], l[2]), d = Math.atan2(Math.sin(want - now), Math.cos(want - now)) * much; return { from: l[2], to: apply(fore, ...l[2]), a: fore.a + Math.max(-0.4, Math.min(0.4, d)) }; };
  const nh = wrist(b.near.arm, near[1], left ? turn(ns, fist) : aim + 1, 0.35), fh = wrist(b.far.arm, far[1], left ? aim : Math.PI / 2, left ? 0.35 : 0.2 * (1 - p.grip)), clav = (l: [Dot, Dot, Dot], to: Dot): Move => ({ from: l[0], to, a: chest.a });
  const hand = left ? palm : fist, along = (k: number): Dot => { const a = left ? aim - Math.PI / 2 : aim; return [hand[0] + Math.cos(a) * long * tall * k, hand[1] + Math.sin(a) * long * tall * k]; };
  return { bones: [pelvis, belly, chest, neck, head, clav(b.near.arm, ns), ...near, nh, clav(b.far.arm, fr), ...far, fh, ...walk(b.near.leg, p.nx, p.ny, p.nr), ...walk(b.far.leg, p.fx, p.fy, p.fr)], hand, other: left ? fist : palm, aim, tip: along(1 - hold), butt: along(-hold) };
}
