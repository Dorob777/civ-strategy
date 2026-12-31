/* 연구와 시대 발전 화면 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { unitName, type AgeDef, type TechDef } from '../core/content.ts';
import { advanceBlock, cityStats, cityTasks, levelOf, meets, nationTasks, nextAge, researchBlock, troopRace, type CityState, type GameState } from '../core/sim.ts';
import { ageName, building, effectText, Needs, Sheet, Slots, Tasks } from './parts.tsx';

type Props = { state: GameState; city: CityState; game: Game };
/** 지금 나라나 이 도시가 다음 시대로 갈 수 있는지 */
export const canAdvance = (state: GameState, city: CityState) => (['nation', 'age'] as const).some(k => !advanceBlock(state, CONTENT, city, k));

export function Progress({ state, city, game }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const research = nationTasks(state, city.ownerId, 'research');
  const known = state.factions[city.ownerId!]!.techs;
  const lab = levelOf(city, 'lab');
  const tech = CONTENT.techs.find(x => x.id === open);
  const race = CONTENT.races.find(r => r.id === state.factions[city.ownerId!]!.raceId)!;
  const row = (x: TechDef) => <li key={x.id} className="row"><Row def={x} state={state} city={city} onOpen={() => setOpen(x.id)} /></li>;
  // 단계별 연구는 다음에 할 단계 하나만 보여 준다
  const series = [...new Set(CONTENT.techs.flatMap(x => x.series ?? []))].map(name => { const steps = CONTENT.techs.filter(x => x.series === name); return steps.find(x => !known.includes(x.id)) ?? steps.at(-1)!; });
  return (
    <>
      <p>{race.icon} {race.name} <small>{effectText(race.effects)}</small></p>
      <Advance state={state} city={city} game={game} kind="nation" />
      <Advance state={state} city={city} game={game} kind="age" />
      <section className="queue">
        <Slots state={state} city={city} game={game} kind="research" used={cityTasks(state, city.id, 'research').length} />
        <p>{lab ? `배운 기술 ${known.length}/${CONTENT.techs.length}개. 모든 도시가 함께 씁니다. 연구소가 있는 도시마다 칸 수만큼 동시에 연구합니다.` : `${city.name}에 연구소를 지으면 연구할 수 있습니다.`}</p>
        <Tasks state={state} tasks={research} game={game} where />
      </section>
      <section className="queue"><h3>병종 강화</h3><ul>{series.map(row)}</ul></section>
      <section className="queue">
        <h3>종족 연구</h3>
        <p>다른 종족의 연구는 연구 속도가 +{CONTENT.rules.foreignSpeed}% 이상인 성에서 할 수 있습니다. {city.name}은 지금 +{cityStats(state, CONTENT, city).researchSpeed ?? 0}%입니다.</p>
        <ul>{[race, ...CONTENT.races.filter(r => r !== race)].map(r => { const steps = CONTENT.techs.filter(x => x.raceId === r.id); return row(steps.find(x => !known.includes(x.id)) ?? steps.at(-1)!); })}</ul>
      </section>
      {CONTENT.ages.map(a => (
        <section key={a.id} className="queue">
          <h3>{ageName(a.id)}</h3>
          <ul>{CONTENT.techs.filter(x => x.ageId === a.id && !x.series && !x.raceId).map(row)}</ul>
        </section>
      ))}
      {tech && <Sheet title={`${tech.icon} ${tech.name}`} onClose={() => setOpen(null)}><Tech def={tech} state={state} city={city} game={game} onDone={() => setOpen(null)} /></Sheet>}
    </>
  );
}

/** 그 시대가 열리면 새로 생기는 것 */
function unlocks(age: AgeDef, race: string): string {
  const names = [
    ...CONTENT.units.filter(u => u.ageId === age.id).map(u => unitName(CONTENT, race, u.id)),
    ...CONTENT.buildings.filter(b => b.levels[0]!.requires.some(r => r.type === 'age' && r.id === age.id)).map(b => b.name),
    ...CONTENT.buildings.flatMap(b => { const n = b.levels.findIndex(l => l.requires.some(r => r.type === 'age' && r.id === age.id)); return n > 0 ? [`${b.name} Lv.${n + 1}`] : []; }),
  ];
  return `${names.join(', ')}, 연구 ${CONTENT.techs.filter(x => x.ageId === age.id).length}개`;
}

function Advance({ state, city, game, kind }: Props & { kind: 'nation' | 'age' }) {
  const [asked, setAsked] = useState(false);
  const nation = kind === 'nation', now = nation ? state.factions[city.ownerId!]!.ageId : city.ageId;
  const next = nextAge(CONTENT, now);
  const tasks = nation ? nationTasks(state, city.ownerId, 'nation') : cityTasks(state, city.id, 'age');
  const block = advanceBlock(state, CONTENT, city, kind);
  return (
    <section className="queue">
      <h2>{nation ? '나라' : city.name}: {ageName(now)}</h2>
      {tasks.length > 0 ? <Tasks state={state} tasks={tasks} game={game} where={nation} />
        : !next ? <p>지금 만들어진 마지막 시대입니다. 다음 시대는 업데이트로 이어집니다.</p>
        : <button className={block ? '' : 'primary'} onClick={() => setAsked(true)}>{ageName(next.id)}로 발전{block ? ' 조건 보기' : '하기'}</button>}
      {asked && next && (
        <Sheet title={`${nation ? '나라' : city.name}의 ${ageName(next.id)}`} onClose={() => setAsked(false)}>
          <p>{nation ? '나라가 새 시대를 열면 도시마다 그 시대로 발전시킬 수 있습니다.' : '이 도시에서 새 시대의 것을 쓸 수 있게 됩니다.'}</p>
          <p>새로 열리는 것: {unlocks(next, troopRace(state, city.ownerId))}</p>
          <p><small>비용과 조건은 {city.name}의 것으로 봅니다.</small></p>
          <Needs state={state} city={city} step={nation ? next.nation! : next.city!} kind={kind} />
          <button className="primary" disabled={!!block} onClick={() => { if (game.command({ type: 'advance', cityId: city.id, kind }).ok) setAsked(false); }}>발전 시작</button>
          {block && <p className="short" role="status">{block}</p>}
        </Sheet>
      )}
    </section>
  );
}

function Row({ def, state, city, onOpen }: { def: TechDef; state: GameState; city: CityState; onOpen: () => void }) {
  const known = meets(state, CONTENT, city, { type: 'tech', id: def.id });
  const block = researchBlock(state, CONTENT, city, def.id);
  const status = known ? '배움' : !block ? '연구 가능' : nationTasks(state, city.ownerId, 'research').some(t => t.techId === def.id) ? '연구 중' : '보기';
  return (
    <>
      <span>{def.icon} {def.name}<small>{effectText(def.effects)}</small></span>
      <button className={known || !block ? 'ready' : ''} onClick={onOpen} aria-label={`${def.name} ${status}`}>{status}</button>
    </>
  );
}

function Tech({ def, state, city, game, onDone }: Props & { def: TechDef; onDone: () => void }) {
  const block = researchBlock(state, CONTENT, city, def.id);
  const known = meets(state, CONTENT, city, { type: 'tech', id: def.id });
  const opens = CONTENT.techs.filter(x => x.requires.some(r => r.type === 'tech' && r.id === def.id)).map(x => `${x.name} 연구`)
    .concat(CONTENT.ages.filter(a => a.nation?.requires.some(r => r.type === 'tech' && r.id === def.id)).map(a => ageName(a.id)));
  return (
    <>
      <p>{def.about}</p>
      <p>모든 도시와 부대: <b className="ready">{effectText(def.effects)}</b></p>
      {opens.length > 0 && <p><small>이어지는 것: {opens.join(', ')}</small></p>}
      {!known && <>
        <Needs state={state} city={city} step={def} kind="research" />
        <button className="primary" disabled={!!block} onClick={() => { if (game.command({ type: 'research', cityId: city.id, techId: def.id }).ok) onDone(); }}>{city.name}에서 연구하기</button>
      </>}
      {block && <p className={known ? 'ready' : 'short'} role="status">{block}</p>}
      {!known && !levelOf(city, 'lab') && <p><small>{building('lab').name}는 도시 화면에서 지을 수 있습니다.</small></p>}
    </>
  );
}
