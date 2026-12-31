/* 돌발 사건, 함락한 성의 처분, 연대기 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa } from '../content/lines.ts';
import { eventScale, scenario, shortage, tribute, upkeep, vassalBlock, type Annal, type GameState } from '../core/sim.ts';
import { ItemCard } from './Items.tsx';
import { amountText, castleArt, duration, num, Pic, Sheet } from './parts.tsx';

/** 내 영지에 생긴 일. 닫으면 다음에 앱을 열 때 다시 묻고, 고르지 않으면 해 없이 지나간다 */
export function Happening({ state, game }: { state: GameState; game: Game }) {
  const [later, setLater] = useState(0);
  const [error, setError] = useState('');
  const e = state.event, def = e && CONTENT.events.find(d => d.id === e.id);
  if (!e || !def || later === e.until) return null;
  const scale = eventScale(state), home = Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, scaled = (x = {}) => Object.fromEntries(Object.entries<number>(x).map(([id, n]) => [id, n * scale]));
  const choose = (choice: number) => { const r = game.command({ type: 'event', choice }); setError(r.ok ? '' : r.reason); };
  /** 얻는 것 */
  const gains = (x: (typeof def.choices)[number]) => [x.gain && amountText(scaled(x.gain)), x.people && `인구 최대 ${num(x.people * scale)}`, x.xp && `모든 영웅 경험치 ${num(x.xp * scale)}`, x.favor && `가까운 세 성의 친밀도 +${x.favor}`, x.item && '장비 1개'].filter(Boolean).join(', ');
  const picked = e.done && def.choices[e.done.choice]!;
  return (
    <Sheet key={e.until + String(!!e.done)} title={`${def.icon} ${def.title}`} onClose={() => { setError(''); if (e.done) choose(0); else setLater(e.until); }}>
      {picked ? (
        <>
          <p>{e.done!.won ? picked.after : picked.fail}</p>
          {e.done!.won && gains(picked) && <p className="can">얻은 것: {gains(picked)}</p>}
          {e.done!.item && <ul className="items"><ItemCard item={e.done!.item} /></ul>}
          <button className="primary" onClick={() => choose(0)}>확인</button>
        </>
      ) : (
        <>
          <p>{def.text}</p>
          <ul className="choices">{def.choices.map((x, i) => {
            const block = shortage(state, CONTENT, home, scaled(x.cost));
            return <li key={i}><button disabled={!!block} onClick={() => choose(i)}><span><b>{x.name}</b><small>{[x.cost && `${amountText(scaled(x.cost))}을 씁니다`, gains(x) && `${x.chance === undefined ? '' : `${x.chance}% 확률로 `}${gains(x)}`].filter(Boolean).join(' → ') || '아무 일도 없습니다'}</small>{block && <small className="short">{block}</small>}</span></button></li>;
          })}</ul>
          <p><small>{duration(Math.max(0, e.until - state.tick))} 안에 고르지 않으면 그냥 지나갑니다. 잃는 것은 없습니다.</small></p>
          <p className="short" role="status">{error}</p>
        </>
      )}
    </Sheet>
  );
}

/** 함락한 성을 직접 다스릴지 속국으로 삼을지 정한다. 닫으면 다음에 앱을 열 때 다시 묻는다 */
export function Fallen({ state, game }: { state: GameState; game: Game }) {
  const [later, setLater] = useState<string[]>([]);
  const [error, setError] = useState('');
  const id = state.fallen.find(id => !later.includes(id)), city = id && state.cities[id], def = id && scenario(state, CONTENT).realms.find(r => r.id === id);
  if (!city || !def) return null;
  const block = vassalBlock(state, CONTENT, city), R = CONTENT.rules, run = (accept: boolean) => { const r = game.command({ type: 'vassal', cityId: city.id, accept }); setError(r.ok ? '' : r.reason); };
  return (
    <Sheet key={city.id} title={`${city.name} 함락`} onClose={() => { setError(''); setLater(l => [...l, city.id]); }}>
      <div className="realm"><Pic src={castleArt(state, city.id)} /><p>{josa(`${city.name}을(를)`)} 어떻게 할까요?</p></div>
      <p><b>직접 다스리기</b><br /><small>내 성이 됩니다. 건물을 짓고 병력과 영웅을 둘 수 있습니다. 비어 있어 지킬 병력을 보내야 하고, 유지비로 이 성의 금화 생산이 {upkeep(state, CONTENT, city)}% 줄어듭니다.</small></p>
      <button className="primary" onClick={() => run(false)}>직접 다스리기</button>
      <p><b>속국으로 삼기</b><br /><small>스스로 지키고 자랍니다. 한 시간마다 {amountText(tribute(state, CONTENT, [def.id]))}을 바치고, 연합공격 때 병력을 보탭니다. 유지비가 없습니다. 이 성의 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮깁니다.{city.captives.length > 0 && ' 아직 처분을 정하지 않은 포로는 풀려납니다.'} 레벨이 높은 속국 {R.vassalAidMax}곳까지 병력의 {R.vassalAid * 100}%씩 돕습니다.</small></p>
      <button className="primary" disabled={!!block} onClick={() => run(true)}>속국으로 삼기</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </Sheet>
  );
}

const ANNAL: Record<Annal['kind'], [icon: string, text: string]> = {
  take: ['⚔️', '점령'], vassal: ['👑', '속국으로 삼음'], free: ['🕊️', '속국을 독립시킴'], lost: ['🔥', '빼앗김'], ally: ['🤝', '동맹'], broke: ['💔', '동맹이 깨짐'], league: ['🏳️', '연합 창설'], boss: ['🐲', '처음으로 쓰러뜨림'], age: ['📜', '시대를 엶'],
};
/** 내 나라의 큰일을 실제 날짜와 함께 보여 준다 */
export function Annals({ state }: { state: GameState }) {
  const day = (tick: number) => new Date((state.epoch + tick) * 1000).toLocaleDateString('ko', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <section className="queue">
      <h3>연대기</h3>
      <ul>
        {state.annals.map((x, i) => <li key={i}><span>{ANNAL[x.kind][0]} {x.a} {ANNAL[x.kind][1]}<small>{day(x.tick)}</small></span></li>)}
        <li><span>🏰 나라를 세움<small>{day(0)}</small></span></li>
      </ul>
    </section>
  );
}
