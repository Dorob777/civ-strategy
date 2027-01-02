import { CONTENT } from '../content/index.ts';

/** 건물의 그림. 종족과 시대마다 모양이 다르다. 종족이 없으면 숲과 광산이다. 철기의 그림에만 시대가 붙지 않는다. 파일은 public에 있다 */
export function art(id: string, raceId: string, ageId: string): string {
  // 처음 짓는 시대가 정해진 건물은 그 전 시대의 그림이 없다
  const order = (x: string) => CONTENT.ages.find(a => a.id === x)?.order ?? 0, first = CONTENT.buildings.find(b => b.id === id)?.levels[0]!.requires.find(r => r.type === 'age')?.id;
  const early = first && ageId && order(ageId) < order(first) ? first : ageId;
  return `${id === 'town' ? `c-${raceId}` : `b-${raceId && `${raceId}-`}${id}`}${!early || early === 'iron' ? '' : `-${early}`}.webp`;
}
