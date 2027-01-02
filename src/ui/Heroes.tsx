/* 영웅 카드와 선술집 */
import { useState, type ReactNode } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { STATS } from '../core/content.ts';
import { classOf, gradeOdds, gradeOf, heroPower, heroStats, roleOf, roleStat, type HeroState, type Recruit } from '../core/hero.ts';
import { armsOf, cityHeroes, cityStats, gear, hireCost, housed, rerollCost, stock, troopCap, xpNeeded, type CityState, type GameState } from '../core/sim.ts';
import { Captives, Cinema, type Moment } from './Captives.tsx';
import { HeroPage } from './HeroPage.tsx';
import { amountText, Confirm, duration, effectText, num } from './parts.tsx';
import { heroDoing } from './World.tsx';

export const STAT = { str: '힘', dex: '민첩', vit: '체력', ene: '마력' };
const WORK = { attack: '영웅 공격', defense: '영웅 방어', produce: '머무는 성의 생산', research: '머무는 성의 연구 속도', march: '행군 속도' };
/** 영웅의 얼굴 그림. 0번은 번호가 없다 */
export const face = (h: Pick<Recruit, 'raceId' | 'sex' | 'face'>) => `h-${h.raceId}-${h.sex}${h.face ? `-${h.face}` : ''}.webp`;

/** 병력과 유형의 효과, 장비의 옵션, 경험치 */
export function Perks({ state, hero }: { state: GameState; hero: HeroState | Recruit }) {
  const job = classOf(CONTENT, hero), role = roleOf(CONTENT, hero), worn = gear(state, CONTENT, hero.id);
  return (
    <small>병력 효과: {effectText(job.effects)}<br />{CONTENT.options.some(o => !(o.id in STAT) && worn[o.id]) && <>장비 옵션: {CONTENT.options.filter(o => !(o.id in STAT) && worn[o.id]).map(o => `${o.name} +${worn[o.id]}${o.unit}`).join(' · ')}<br /></>}{role.name}: {(Object.keys(role.effects) as (keyof typeof WORK)[]).map(k => `${WORK[k]} +${roleStat(CONTENT, hero, k)}%`).join(' · ')}
      {'ownerId' in hero && <><br />{hero.level >= CONTENT.rules.heroMaxLevel ? '최고 레벨' : `경험치 ${num(hero.xp)}/${num(xpNeeded(CONTENT, hero.level))}`} · 레벨마다 능력치 합 +{gradeOf(CONTENT, hero).perLevel}</>}</small>
  );
}

/** 영웅 한 명의 모든 정보. children: 고르거나 고용하는 버튼 */
export function Hero({ state, hero, children }: { state: GameState; hero: HeroState | Recruit; children?: ReactNode }) {
  const job = classOf(CONTENT, hero), arms = CONTENT.classes.find(c => c.id === armsOf(state, CONTENT, hero))!, role = roleOf(CONTENT, hero), worn = gear(state, CONTENT, hero.id), stats = heroStats(CONTENT, hero, worn), power = heroPower(CONTENT, hero, worn);
  const cap = troopCap(state, CONTENT, 'ownerId' in hero ? hero : { ...hero, ownerId: state.playerFactionId, cityId: null });
  return (
    <li className={`hero g${hero.grade}`}>
      <img className="portrait" src={face(hero)} alt="" />
      <div>
        <p><b className="grade">{gradeOf(CONTENT, hero).name}</b> <b>{hero.name}</b> Lv.{hero.level}</p>
        <p className="job"><img src={`w-${arms.id}.webp`} alt="" />{job.name} <small>{job.kind} · {arms.weapon} · {role.name}</small></p>
        <p>공격 <b>{num(power.attack)}</b> · 방어 <b>{num(power.defense)}</b> · 병력 {num(cap)}명</p>
      </div>
      <dl>{STATS.map(s => <div key={s}><dt>{STAT[s]}</dt><dd>{stats[s]}</dd></div>)}</dl>
      <Perks state={state} hero={hero} />
      {children}
    </li>
  );
}

/** 영웅이 속한 성. 밖에 나가 있으면 떠나온 성이다 */
const homeOf = (state: GameState, h: HeroState) => h.cityId ?? Object.values(state.armies).find(a => a.heroId === h.id)!.homeId;
/** 내 모든 영웅을 속한 성마다 나란히 늘어놓는다 */
export function Hall({ state, onPick }: { state: GameState; onPick: (h: HeroState) => void }) {
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId).sort((a, b) => b.grade - a.grade || b.level - a.level);
  if (!heroes.length) return <p>아직 영웅이 없습니다. 성의 선술집에서 고용하세요.</p>;
  return Object.values(state.cities).map(c => [c, heroes.filter(h => homeOf(state, h) === c.id)] as const).filter(([, list]) => list.length).map(([c, list]) => (
    <section key={c.id}>
      <h3>{c.name} <small>{list.length}명</small></h3>
      <ul className="hall">{list.map(h => (
        <li key={h.id}><button className={`g${h.grade}`} onClick={() => onPick(h)}>
          <img src={face(h)} alt={gradeOf(CONTENT, h).name} /><b>{h.name}</b><span>Lv.{h.level}</span>
          <small className={h.cityId === null ? 'away' : 'ready'}>{h.cityId !== null ? '대기' : Object.values(state.armies).some(a => a.heroId === h.id && a.camped) ? '주둔' : '파견'}</small>
        </button></li>
      ))}</ul>
    </section>
  ));
}
/** HP는 전투에서 영웅이 버티는 힘(방어)이다. 전투력은 영웅 혼자의 공격과 방어의 합 */
export function Vital({ state, hero }: { state: GameState; hero: HeroState }) {
  const p = heroPower(CONTENT, hero, gear(state, CONTENT, hero.id));
  return <span className="vital">HP <b>{num(p.defense)}</b> · 전투력 <b>{num(p.attack + p.defense)}</b></span>;
}

/** 이 성에 속한 영웅들. 밖에 나가 있어도 떠나온 성에 속한다 */
export function Roster({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [open, setOpen] = useState<string | null>(null);
  const [moment, setMoment] = useState<Moment | null>(null);
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === city.ownerId && homeOf(state, h) === city.id);
  const hero = heroes.find(h => h.id === open);
  return (
    <>
      <p><small>{heroes.length}/{CONTENT.rules.heroesPerCity}명 · 새 영웅은 마을의 선술집에서 고용합니다. 성은 방어가 가장 높은 영웅이 지킵니다.</small></p>
      {!heroes.length && <p>아직 영웅이 없습니다. 선술집에서 고용하세요.</p>}
      <ul className="roster">
        {heroes.map(h => (
          <li key={h.id}><button className={`g${h.grade}`} onClick={() => setOpen(h.id)}>
            <img src={face(h)} alt={gradeOf(CONTENT, h).name} />
            <span><span><b>{h.name}</b> Lv.{h.level}</span><Vital state={state} hero={h} />
              {h.level < CONTENT.rules.heroMaxLevel ? <><small>경험치 {num(h.xp)}/{num(xpNeeded(CONTENT, h.level))}</small><progress max={xpNeeded(CONTENT, h.level)} value={h.xp} aria-label="경험치" /></> : <small>최고 레벨</small>}
              <small className={h.cityId === null ? 'away' : 'ready'}>{heroDoing(state, h)}</small></span>
          </button></li>
        ))}
      </ul>
      {city.captives.length > 0 && <><h3>사로잡은 영웅</h3><Captives state={state} city={city} game={game} onMoment={setMoment} /></>}
      {moment && <Cinema {...moment} onClose={() => setMoment(null)} />}
      {hero && <HeroPage key={hero.id} state={state} hero={hero} game={game} onClose={() => setOpen(null)} />}
    </>
  );
}

export function Tavern({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [error, setError] = useState('');
  const [moment, setMoment] = useState<Moment | null>(null);
  const mine = cityHeroes(state, city.id), max = CONTENT.rules.heroesPerCity, count = housed(state, city.id), full = count >= max;
  const held = stock(state, city);
  const again = rerollCost(state, CONTENT, city), poor = (held.gold ?? 0) < (again.gold ?? 0);
  const odds = gradeOdds(CONTENT, cityStats(state, CONTENT, city).heroLuck ?? 0);
  const last = Object.values(state.heroes).filter(h => h.ownerId === city.ownerId).length < 2;
  return (
    <>
      <h3>찾아온 영웅</h3>
      {city.tavern
        ? <p><small>{duration(city.tavern.until - state.tick)} 뒤에 새 영웅들로 바뀝니다. 고용하기 전에 능력치를 모두 볼 수 있습니다.{state.freeHire && <b className="can"> 첫 영웅은 무료입니다. 한 명을 고르세요.</b>}</small></p>
        : <p><small>아직 찾아온 영웅이 없습니다.</small></p>}
      {city.tavern && <>
        <button disabled={poor} onClick={() => { const r = game.command({ type: 'reroll', cityId: city.id }); setError(r.ok ? '' : r.reason); }}>🎲 다시 뽑기 · {state.freeRerolls ? `무료 ${state.freeRerolls}번 남음` : amountText(again)}{poor && ' (부족)'}</button>
        <p><small>지금 있는 영웅은 떠나고 새 영웅 {CONTENT.rules.tavernOffers}명이 옵니다. {!state.freeRerolls && '뽑을 때마다 값이 두 배가 되고, 새 영웅들로 바뀌는 때가 되면 처음 값으로 돌아갑니다.'}</small></p>
      </>}
      {full && <p className="short">이 성의 영웅 자리가 다 찼습니다({count}/{max}명).</p>}
      <ul className="heroes">
        {city.tavern?.offers.map(h => {
          const cost = hireCost(state, CONTENT, h), short = CONTENT.resources.filter(r => (held[r.id] ?? 0) < (cost[r.id] ?? 0));
          return (
            <Hero key={h.id} state={state} hero={h}>
              <button className="primary" disabled={full || short.length > 0} onClick={() => { const r = game.command({ type: 'hire', cityId: city.id, heroId: h.id }); setError(r.ok ? '' : r.reason); if (r.ok) setMoment({ kind: 'join', hero: h, city: city.name }); }}>
                {state.freeHire ? '무료로 고용' : <>{amountText(cost)}{short.length ? ' (부족)' : '으로 고용'}</>}
              </button>
            </Hero>
          );
        })}
      </ul>
      {moment && <Cinema {...moment} onClose={() => setMoment(null)} />}
      {city.tavern && !city.tavern.offers.length && <p>모두 고용했습니다.</p>}
      <p className="short" role="status">{error}</p>
      <p><small>등급이 올 확률: {CONTENT.grades.map((g, i) => `${g.name} ${odds[i]!.toFixed(1)}%`).join(' · ')}</small></p>
      <h3>이 성의 영웅 {count}/{max}</h3>
      {count > mine.length && <p><small>행군 중인 영웅 {count - mine.length}명의 자리도 셉니다.</small></p>}
      <ul className="heroes">
        {mine.map(h => (
          <Hero key={h.id} state={state} hero={h}>
            {!last && <Confirm label="내보내기" text={`${h.name}을(를) 내보내면 다시 부를 수 없습니다. 장비는 보관함에 남습니다. 내보낼까요?`} yes="내보내기" no="그만두기" onYes={() => { const r = game.command({ type: 'dismiss', cityId: city.id, heroId: h.id }); setError(r.ok ? '' : r.reason); }} />}
          </Hero>
        ))}
      </ul>
    </>
  );
}
