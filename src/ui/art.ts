import { CONTENT } from '../content/index.ts';

/** 건물의 그림. 종족과 시대마다 모양이 다르다. 종족이 없으면 숲과 광산이다. 철기의 그림에만 시대가 붙지 않는다. 파일은 public에 있다 */
export function art(id: string, raceId: string, ageId: string): string {
  // 청동기에 처음 짓는 건물은 원시 시대의 그림이 없다
  const early = ageId === 'primitive' && CONTENT.buildings.find(b => b.id === id)?.levels[0]!.requires.some(r => r.type === 'age') ? 'bronze' : ageId;
  return `${id === 'town' ? `c-${raceId}` : `b-${raceId && `${raceId}-`}${id}`}${!early || early === 'iron' ? '' : `-${early}`}.webp`;
}
