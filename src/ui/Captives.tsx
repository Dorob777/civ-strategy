/* 영웅을 맞이하는 장면과 처형 장면, 사로잡은 영웅의 처분 */
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa, oath } from '../content/lines.ts';
import { gradeOf, type Recruit } from '../core/hero.ts';
import { housed, placeName, type CityState, type GameState } from '../core/sim.ts';
import { Fallen } from './Events.tsx';
import { face, Hero } from './Heroes.tsx';
import { Ask, Sheet } from './parts.tsx';

export interface Moment { kind: 'join' | 'death'; hero: Recruit; city: string }

/** 몇 초 동안 화면 전체에 뜨는 장면. 처형은 그림자와 섬광으로만 암시한다 */
export function Cinema({ kind, hero, city, onClose }: Moment & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  const join = kind === 'join', { voice, text } = oath(hero.id, hero.name, city);
  return (
    <dialog ref={ref} className={`cinema ${kind} g${hero.grade}`} aria-label={join ? `${hero.name} 합류` : `${hero.name} 처형`} onClose={onClose}>
      {join ? <i className="rays" /> : <><i className="moon" /><svg className="crows" viewBox="0 0 60 24" aria-hidden="true"><path d="M2 12q8-9 13 0q5-9 13 0M34 7q7-7 11 0q4-7 11 0" /></svg></>}
      <img src={face(hero)} alt="" />
      {!join && <><i className="blade" /><i className="flash" /><i className="night" /></>}
      <div className="say">
        {join ? <p><b className="grade">{hero.name}</b> <small>{gradeOf(CONTENT, hero).name} · Lv.{hero.level} · {voice} 말투</small></p> : <p><b>{hero.name}</b></p>}
        <p>{join ? `“${text}”` : `그날 이후, ${city}에서 이 이름을 다시 부르는 사람은 없었다.`}</p>
        <button className="primary" autoFocus onClick={onClose}>{join ? '환영한다' : '닫기'}</button>
      </div>
    </dialog>
  );
}

/** 이 성에 붙잡혀 있는 영웅들. 능력치를 보고 받아들이거나 처형한다 */
export function Captives({ state, city, game, onMoment }: { state: GameState; city: CityState; game: Game; onMoment: (m: Moment) => void }) {
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const full = housed(state, city.id) >= CONTENT.rules.heroesPerCity;
  const settle = (hero: Recruit, accept: boolean) => {
    const r = game.command({ type: 'captive', cityId: city.id, heroId: hero.id, accept });
    setAsking(null);
    setError(r.ok ? '' : r.reason);
    if (r.ok) onMoment({ kind: accept ? 'join' : 'death', hero, city: city.name });
  };
  const plea = (h: Recruit) => Object.values(state.pleas).find(p => p.kind === 'ransom' && p.targetId === h.id);
  return (
    <>
      <p>{josa(`${city.name}을(를)`)} 지키다 사로잡힌 영웅입니다. 받아들이면 이 성에 머뭅니다.{full && <b className="short"> 이 성의 영웅 자리가 다 찼습니다.</b>}</p>
      <ul className="heroes">
        {city.captives.map(h => (
          <Hero key={h.id} state={state} hero={h}>
            {plea(h) && <><p>“{h.name}, 우리 종족의 영웅입니다. 돌려보내 주십시오.” <small>{placeName(state, CONTENT, plea(h)!.realmId)}의 부탁입니다. 처형하면 친밀도 -{CONTENT.rules.pleaFavor.ransom}</small></p>
              <button onClick={() => { const r = game.command({ type: 'plea', pleaId: plea(h)!.id, accept: true }); setError(r.ok ? '' : r.reason); }}>돌려보내기 (친밀도 +{CONTENT.rules.pleaFavor.ransom})</button></>}
            {asking === h.id
              ? <Ask text={`${h.name}을(를) 처형하면 되돌릴 수 없습니다.`} yes="처형하기" no="그만두기" onYes={() => settle(h, false)} onNo={() => setAsking(null)} />
              : <div className="row2"><button className="primary" disabled={full} onClick={() => settle(h, true)}>받아들이기</button><button className="danger" onClick={() => setAsking(h.id)}>처형하기</button></div>}
          </Hero>
        ))}
      </ul>
      <p className="short" role="status">{error}</p>
    </>
  );
}

/** 성을 함락하고 사로잡은 영웅이 있으면 어느 화면에서든 뜬다. 닫으면 그 성의 영웅 탭에서 정할 수 있다 */
export function Prisoners({ state, game, busy }: { state: GameState; game: Game; busy: boolean }) {
  const [later, setLater] = useState<string[]>([]);
  const [moment, setMoment] = useState<Moment | null>(null);
  const city = Object.values(state.cities).find(c => c.ownerId === state.playerFactionId && c.captives.some(h => !later.includes(h.id)));
  if (moment) return <Cinema {...moment} onClose={() => setMoment(null)} />;
  if (busy) return null;
  return city ? <Sheet key={city.id} title="사로잡은 영웅" onClose={() => setLater(l => [...l, ...city.captives.map(h => h.id)])}><Captives state={state} city={city} game={game} onMoment={setMoment} /></Sheet> : <Fallen state={state} game={game} />;
}
