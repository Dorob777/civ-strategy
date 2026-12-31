/* 마을에서 건물마다 정해진 자리. 화면에 비스듬히 보이는 VILLAGE x VILLAGE 넓이의 땅에서 (0, 0)이 맨 뒤쪽 모서리다.
   가운데에 중앙성, 그 둘레에 하나씩 짓는 건물, 맨 바깥 뒤쪽에 민가, 앞쪽에 농장이 선다 */
import type { Plot } from '../core/content.ts';

export const VILLAGE = 28;
/** 길의 두 끝 [x1, y1, x2, y2]. 중앙성을 두르고 네 방향으로 나간다 */
export const ROADS = [[9, 9, 19, 9], [19, 9, 19, 19], [19, 19, 9, 19], [9, 19, 9, 9], [14, -3, 14, 9], [14, 19, 14, 31], [-3, 14, 9, 14], [19, 14, 31, 14]] as const;

/** 여러 채를 짓는 건물의 자리가 하나씩 열리는 중앙성 레벨 */
const OPENS = [1, 1, 2, 3, 4, 6, 8, 10];
const one = (x: number, y: number): Plot[] => [{ x, y, town: 1 }];
/** 한 변(line)을 따라 네 채씩, 두 변에 번갈아 늘어놓는다. 길이 지나는 가운데를 비운다 */
const row = (line: number): Plot[] => [9, 17, 5, 21].flatMap(at => [{ x: line, y: at }, { x: at, y: line }]).map((p, i) => ({ ...p, town: OPENS[i]! }));

/** 제재소: 네 모서리 */
const LUMBER: Plot[] = [{ x: 0, y: 24, town: 1 }, { x: 24, y: 0, town: 2 }, { x: 2, y: 26, town: 4 }, { x: 26, y: 2, town: 6 }, { x: 26, y: 26, town: 8 }];

export const PLOTS: Record<string, Plot[]> = {
  town: one(12, 12), lumber: LUMBER,
  // 뒤쪽 두 변
  lab: one(3, 3), warehouse: one(4, 9), market: one(9, 4), tavern: one(4, 16), hospital: one(16, 4),
  // 옆과 앞쪽 두 변
  mine: one(4, 21), workshop: one(21, 4), shop: one(9, 21), smithy: one(21, 9), barracks: one(16, 21), archery: one(21, 16), stable: one(21, 21),
  house: row(0), farm: row(26),
};
