/* 여러 화면이 함께 쓰는 조각 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { art } from './art.ts';
import { josa } from '../content/lines.ts';
import { unitName, type Amounts, type Effect, type Requirement, type ResourceDef, type Step } from '../core/content.ts';
import { realmAge, realmLevel } from '../core/realm.ts';
import { castleBonus, cityAge, cityStats, defence, lanesOf, levelOf, meets, realm, rushBlock, rushCost, seen, siege, slotPrice, stock, taskName, taskTime, type BuildTask, type Slot, type CityState, type GameState, type Task } from '../core/sim.ts';

export const num = (n: number) => n.toLocaleString('ko');
/** 1000이 넘으면 1.2K, 3.4M처럼 줄인다. 가진 것보다 많아 보이지 않게 버림한다 */
export function short(n: number): string {
  const [size, unit] = n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : n >= 1e3 ? [1e3, 'K'] : [1, ''], v = n / size;
  return `${v < 100 ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v)}${unit}`;
}
export function duration(s: number) {
  const parts = [[Math.floor(s / 86400), '일'], [Math.floor(s / 3600) % 24, '시간'], [Math.floor(s / 60) % 60, '분'], [s % 60, '초']] as const;
  const first = parts.findIndex(([n]) => n > 0);
  return first < 0 ? '0초' : parts.slice(first, first + 2).filter(([n]) => n > 0).map(([n, u]) => `${n}${u}`).join(' ');
}

export function Confirm({ label, onYes, ...ask }: { label: string; text: string; yes: string; no: string; onYes: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button onClick={() => setAsking(true)}>{label}</button>;
  return <Ask {...ask} onYes={() => { setAsking(false); onYes(); }} onNo={() => setAsking(false)} />;
}
export function Ask({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return <div className="ask" role="alert"><p>{josa(text)}</p><button className="danger" onClick={onYes}>{yes}</button><button onClick={onNo}>{no}</button></div>;
}

/** 처음 나올 때 다른 창보다 위에 뜨는 창 */
export function useModal() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  return ref;
}
/** 드는 자원을 한 줄로 늘어놓는다. 모자란 것은 붉다 */
export const Price = ({ cost, held, text }: { cost: Amounts; held: Amounts; text: (r: ResourceDef, n: number) => ReactNode }) => CONTENT.resources.filter(r => cost[r.id]).map(r => <span key={r.id} className={(held[r.id] ?? 0) < cost[r.id]! ? 'short' : ''}><Icon of={r} />{text(r, cost[r.id]!)}</span>);
/** 하나에 드는 자원과 count개에 드는 자원 */
export const Bill = ({ cost, held, count, unit }: { cost: Amounts; held: Amounts; count: number; unit: string }) => CONTENT.resources.filter(r => cost[r.id]).map(r => { const n = cost[r.id]!, ok = (held[r.id] ?? 0) >= n * Math.max(1, count); return <li key={r.id} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {r.name} {num(n * count)} <small>(1{unit}에 {n}, 보유 {num(held[r.id] ?? 0)})</small></li>; });
/** 아래에서 올라오는 창. 바깥을 누르면 닫힌다 */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useModal();
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet">
        <div className="title"><h2>{title}</h2><button onClick={onClose}>닫기</button></div>
        {children}
      </div>
    </dialog>
  );
}

export const ageName = (id: string) => `${CONTENT.ages.find(a => a.id === id)!.name} 시대`;
export const building = (id: string) => CONTENT.buildings.find(b => b.id === id)!;

const STATS: Record<string, [name: string, unit: string]> = {
  store: ['자원별 보관 한도', ''], popCap: ['인구 한도', ''], popGrow: ['인구 증가', '/시간'], heroLuck: ['높은 등급이 올 운', ''], shopLuck: ['높은 등급이 나올 운', ''], enhanceMax: ['강화할 수 있는 단계', ''], beds: ['부상병 자리', '명'],
  happy: ['행복도', ''], craftSpeed: ['가공 속도', '%'], craftMax: ['한 번에 만드는 수', '개'], scoutSpeed: ['정찰병의 빠르기', '%'],
  buildSpeed: ['건설 속도', '%'], researchSpeed: ['연구 속도', '%'], trainSpeed: ['훈련 속도', '%'], attack: ['부대 공격', '%'], defense: ['부대 방어', '%'],
  'front:attack': ['앞줄 공격', '%'], 'front:defense': ['앞줄 방어', '%'], 'back:attack': ['뒷줄 공격', '%'], 'back:defense': ['뒷줄 방어', '%'],
  marchSpeed: ['행군 속도', '%'], cityDefense: ['성을 지킬 때 방어', '%'], troopCap: ['영웅의 병력 한도', '%'], revive: ['전투 뒤 돌아오는 전사자', '%'],
};
for (const r of CONTENT.resources) { STATS[`produce:${r.id}`] = [`${r.name} 생산`, '/시간']; STATS[`boost:${r.id}`] = [`${r.name} 생산`, '%']; STATS[`find:${r.id}`] = [`${r.name} 발견(평균)`, '/시간']; }
for (const b of CONTENT.buildings) STATS[`drill:${b.id}`] = [b.id === 'hospital' ? '치료 속도' : '이곳의 훈련 속도', '%'];
export const troopText = (t: Amounts, race: string) => CONTENT.units.filter(u => t[u.id]).map(u => `${unitName(CONTENT, race, u.id)} ${num(t[u.id]!)}`).join(', ') || '없음';
export const amountText = (t: Amounts) => CONTENT.resources.filter(r => t[r.id]).map(r => `${r.name} ${num(t[r.id]!)}`).join(', ') || '없음';
export const statName = (stat: string) => STATS[stat]?.[0] ?? stat;
export const statValue = (stat: string, n: number) => `${num(n)}${STATS[stat]?.[1] ?? ''}`;
export const effectText = (effects: Effect[]) => effects.filter(e => !e.stat.startsWith('unit:')).map(e => `${statName(e.stat)} ${e.value > 0 ? '+' : ''}${statValue(e.stat, e.value)}`).join(' · ');
/** 이 종족의 대표 병종이면 그 보너스(%), 아니면 0 */
export const star = (race: string, unitId: string): number => CONTENT.races.find(r => r.id === race)?.effects.find(e => e.stat === `unit:${unitId}`)?.value ?? 0;
/** 종족마다 다른 병종의 그림 */
export const Unit = ({ id, race }: { id: string; race: string }) => <img className="unit" src={`u-${race}-${id}.webp`} alt="" />;
/** 병종의 그림 위에 수를 적은 줄 */
export const Troops = ({ troops, race }: { troops: Amounts; race: string }) => {
  const list = CONTENT.units.filter(u => troops[u.id]);
  return list.length ? <ul className="troops">{list.map(u => <li key={u.id}><b>{num(troops[u.id]!)}</b><Unit id={u.id} race={race} /><small>{unitName(CONTENT, race, u.id)}{star(race, u.id) > 0 && <span className="can"> ★</span>}</small></li>)}</ul> : <p>병력이 없습니다.</p>;
};
/** 성의 내구도와 보호막 */
export function Wall({ state, id }: { state: GameState; id: string }) {
  const { left, max, shield } = siege(state, CONTENT, id);
  const power = seen(state, CONTENT, id) ? defence(state, CONTENT, id) : null;
  return <div className="wall"><div className="amount"><span>🧱 내구도</span><b>{num(left)}/{num(max)}</b><progress max={max} value={left} aria-label="성의 내구도" /></div><p>방어 전투력 <b>{power ? `공격 ${num(power.attack)} · 방어 ${num(power.defense)}` : '정찰해야 알 수 있습니다'}</b><br /><small>성 안의 모든 영웅과 병력에 성 보너스 +{castleBonus(state, CONTENT, id)}%(성 레벨과 시대)를 더한 값입니다.</small></p>{shield > 0 && <p className="can">🛡️ 보호막 {duration(shield)} 남음. 그동안 아무도 공격할 수 없습니다.</p>}</div>;
}
export { art };
/** 내 성이나 다른 성의 지금 모습 */
export function castleArt(state: GameState, id: string): string {
  const city = state.cities[id], def = realm(state, CONTENT, id);
  return city ? art('town', city.raceId, cityAge(state, CONTENT, city).id) : art('town', def!.raceId, realmAge(CONTENT, realmLevel(state, def!)));
}
/** 자원의 그림. 아이폰의 동전 이모지는 은색이라 금화만 직접 그린 그림을 쓴다. 그림을 넣을 수 없는 선택 목록에는 icon 글자가 나온다 */
export const Icon = ({ of }: { of: { id: string; icon: string } }) => of.id === 'gold' ? <img className="coin" src="coin.svg" alt="" /> : CONTENT.recipes.some(r => r.id === of.id) ? <img className="coin" src={`i-${of.id}.webp`} alt="" /> : of.icon;
export const Pic = ({ src }: { src: string }) => <img className="pic" src={src} alt="" />;

function requirement(r: Requirement): string {
  switch (r.type) {
    case 'building': return `${building(r.id).name} Lv.${r.level}`;
    case 'age': return ageName(r.id);
    case 'tech': return `${CONTENT.techs.find(x => x.id === r.id)!.name} 연구`;
    case 'population': return `인구 ${num(r.min)}`;
  }
}

/** 비용, 조건, 걸리는 시간. 채우지 못한 것과 자원이 모이는 때를 함께 보여 준다 */
export function Needs({ state, city, step, kind }: { state: GameState; city: CityState; step: Step; kind: Task['kind'] }) {
  // 자원은 나라의 모든 성이 함께 쓰므로 한도와 생산도 모두 더해서 본다
  const held = stock(state, city), all = Object.values(state.cities).filter(c => c.ownerId === city.ownerId).map(c => cityStats(state, CONTENT, c)), sum = (stat: string) => all.reduce((n, s) => n + (s[stat] ?? 0), 0);
  const wait = (id: string, cost: number) => {
    const rate = sum(`produce:${id}`);
    if (cost > sum('store') && !CONTENT.resources.find(r => r.id === id)!.unlimited) return '보관 한도 부족';
    return rate ? `약 ${duration(Math.ceil((cost - (held[id] ?? 0)) / rate * 60) * 60)} 뒤` : '생산 건물 없음';
  };
  return (
    <ul className="needs">
      {CONTENT.resources.filter(r => step.cost[r.id]).map(r => {
        const cost = step.cost[r.id]!, have = held[r.id] ?? 0, ok = have >= cost;
        return <li key={r.id} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {r.name} {num(cost)}{!ok && <small> (보유 {num(have)}, {wait(r.id, cost)})</small>}</li>;
      })}
      {step.requires.map(r => {
        const ok = meets(state, CONTENT, city, r);
        return <li key={requirement(r)} className={ok ? '' : 'short'}>{ok ? '✓' : '✗'} {requirement(r)}</li>;
      })}
      <li>⏱ {duration(taskTime(state, CONTENT, city, kind, step.time))}</li>
    </ul>
  );
}

/** 진행 중이거나 기다리는 작업들. 취소할 수 있다. where: 작업이 있는 도시의 이름도 보여 줄지 */
export function Tasks({ state, tasks, game, where }: { state: GameState; tasks: Task[]; game: Game; where?: boolean }) {
  return (
    <ul>
      {tasks.map(t => {
        const active = t.finishAt !== null;
        const total = active ? t.finishAt! - t.startedAt! : 1, left = active ? t.finishAt! - state.tick : 1;
        const back = active ? `자원의 ${CONTENT.rules.refundStarted * 100}%만 돌려받습니다.` : '자원을 모두 돌려받습니다.';
        return (
          <li key={t.id}>
            <span>{taskName(state, CONTENT, t)}<small>{where && `${state.cities[t.cityId]!.name} · `}{active ? `${duration(left)} 남음` : '순서 대기'}</small></span>
            <Confirm label="취소" text={`${back}${t.kind === 'train' ? t.from ? ' 병력은 옛 병종으로 돌아옵니다.' : ' 인구는 모두 돌아옵니다.' : t.kind === 'heal' ? ' 부상병은 병원에 남습니다.' : ''} 취소할까요?`} yes="취소하기" no="계속하기"
              onYes={() => { game.command({ type: 'cancelTask', taskId: t.id }); }} />
            {active && t.kind === 'build' && !t.rushed && <Rush state={state} task={t} game={game} />}
            {active && <progress max={total} value={total - left} aria-label="진행" />}
          </li>
        );
      })}
    </ul>
  );
}

/** 자재 투입: 판자와 벽돌을 내고 남은 건설 시간을 줄인다. 가공소가 있을 때만 보인다 */
function Rush({ state, task, game }: { state: GameState; task: BuildTask; game: Game }) {
  const city = state.cities[task.cityId]!, cost = rushCost(CONTENT, task), held = stock(state, city), block = rushBlock(state, CONTENT, task);
  if (!levelOf(city, 'mill')) return null;
  return <button className="rush" disabled={!!block} onClick={() => game.command({ type: 'rush', taskId: task.id })}>자재 투입 <small>남은 시간 -25% · <Price cost={cost} held={held} text={(_, n) => `${num(n)} `} /></small></button>;
}

/** 동시에 할 수 있는 건설이나 연구의 수와, 칸을 늘리는 단추 */
export function Slots({ state, city, game, kind, used }: { state: GameState; city: CityState; game: Game; kind: Slot; used: number }) {
  const many = lanesOf(state, CONTENT, city, kind), after = kind === 'build' ? CONTENT.ages.find(a => a.order > cityAge(state, CONTENT, city).order) : undefined, more = after && ageName(after.id).replace(' 시대', ''), price = slotPrice(CONTENT, city, kind), gold = stock(state, city).gold ?? 0, name = kind === 'build' ? '건설' : '연구';
  return (
    <div className="slots-line">
      <h2>{name} {used}/{many}{more && <small> · {more} 시대에 {many + CONTENT.rules.buildPerAge}개</small>}</h2>
      {price && <Confirm key={city.slots[kind]} label={`${name} 칸 늘리기`} text={`${city.name}에서 ${kind === 'build' ? '건설을' : '연구를'} 동시에 ${many + 1}개 할 수 있게 됩니다. 금화 ${num(price.gold!)} (보유 ${num(gold)}${gold < price.gold! ? ', 부족' : ''})`} yes="늘리기" no="그만두기" onYes={() => { game.command({ type: 'slot', cityId: city.id, kind }); }} />}
    </div>
  );
}
/** 이 종족이 힘을 더 내는 때 */
export const sunText = (raceId: string) => {
  const best = CONTENT.units.filter(u => star(raceId, u.id));
  return `${CONTENT.races.find(r => r.id === raceId)!.sun === 'day' ? '☀️ 낮' : '🌙 밤'}에 공격·방어 +${CONTENT.rules.sunBonus}%${best.length ? ` · ★ 대표 병종 ${best.map(u => unitName(CONTENT, raceId, u.id)).join(', ')}` : ''}`;
};
