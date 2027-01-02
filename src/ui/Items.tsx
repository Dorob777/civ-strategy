/* 장비: 영웅의 장비 칸, 상점, 대장간 */
import { useState, type ReactNode } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { HeroState } from '../core/hero.ts';
import { armsKind, enhanceStep, fits, itemGrade, itemName, itemPower, kindOf, optionMax, sellPrice, type Item, type OwnedItem } from '../core/item.ts';
import { bag, enhanceBlock, heroItems, stock, type CityState, type GameState } from '../core/sim.ts';
import { Confirm, num, Sheet } from './parts.tsx';

const SLOTS = [['weapon', '무기'], ['helm', '투구'], ['armor', '갑옷'], ['boots', '장화'], ['ring', '반지'], ['amulet', '목걸이']] as const;
const itemArt = (x: Item) => { const k = kindOf(CONTENT, x); return k.classId ? `w-${k.classId}.webp` : `i-${k.id}.webp`; };
const players = (state: GameState) => Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId);

/** 장비 하나의 모든 정보. 옵션 옆에는 그 등급의 최고값을 적는다 */
export function ItemCard({ item, note, children }: { item: Item; note?: string; children?: ReactNode }) {
  const p = itemPower(CONTENT, item), k = kindOf(CONTENT, item);
  return (
    <li className={`item g${item.grade}`}>
      <img src={itemArt(item)} alt="" />
      <div>
        <p><b className="grade">{itemName(CONTENT, item)}</b></p>
        <small>{[p.attack && `영웅 공격 +${p.attack}`, p.defense && `영웅 방어 +${p.defense}`, k.classId && `${armsKind(CONTENT, item)} 무기`, note].filter(Boolean).join(' · ')}</small>
        <p className="options">{CONTENT.options.filter(o => item.options[o.id]).map(o => <span key={o.id}>{o.name} <b>+{item.options[o.id]}{o.unit}</b><small>/{optionMax(CONTENT, o.id, item.grade)}</small></span>)}</p>
      </div>
      {children}
    </li>
  );
}

/** 영웅의 장비 여섯 칸. 누르면 그 자리에 입을 장비를 고르는 창이 뜬다 */
export function Gear({ state, hero, game }: { state: GameState; hero: HeroState; game: Game }) {
  const [slot, setSlot] = useState<string | null>(null);
  const [error, setError] = useState('');
  const worn = heroItems(state, hero.id), away = hero.cityId === null;
  const cityId = Object.values(state.cities).find(c => c.ownerId === hero.ownerId)!.id;
  const equip = (itemId: string, heroId: string | null) => { const r = game.command({ type: 'equip', cityId, itemId, heroId }); setError(r.ok ? '' : r.reason); if (r.ok) setSlot(null); };
  const list = bag(state).filter(x => { const k = kindOf(CONTENT, x); return k.slot === slot && fits(CONTENT, x, hero.classId); }).sort((a, b) => b.grade - a.grade || b.plus - a.plus);
  const now = worn.find(x => kindOf(CONTENT, x).slot === slot);
  return (
    <>
      <div className="slots">
        {SLOTS.map(([id, name]) => {
          const x = worn.find(x => kindOf(CONTENT, x).slot === id);
          return <button key={id} className={x ? `g${x.grade} filled` : ''} aria-pressed={slot === id} onClick={() => { setError(''); setSlot(id); }}>{x ? <img src={itemArt(x)} alt="" /> : <span>＋</span>}<small>{name}{x?.plus ? ` +${x.plus}` : ''}</small></button>;
        })}
      </div>
      {slot && <Sheet title={`${hero.name}의 ${SLOTS.find(([id]) => id === slot)![1]}`} onClose={() => setSlot(null)}>
        {away && <p><small>행군 중에는 장비를 바꿀 수 없습니다.</small></p>}
        <ul className="items">
          {now && <ItemCard item={now} note="입고 있음"><button disabled={away} onClick={() => equip(now.id, null)}>벗기</button></ItemCard>}
          {list.map(x => <ItemCard key={x.id} item={x}><button className="primary" disabled={away} onClick={() => equip(x.id, hero.id)}>{now ? '바꿔 입기' : '입기'}</button></ItemCard>)}
          {!list.length && <li><small>보관함에 이 자리에 맞는 장비가 없습니다. 몬스터를 사냥하거나 상점에서 구하세요.</small></li>}
        </ul>
        <p className="short" role="status">{error}</p>
      </Sheet>}
    </>
  );
}

export function Shop({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [buying, setBuying] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const gold = stock(state, city).gold ?? 0, mine = bag(state).sort((a, b) => a.grade - b.grade || a.plus - b.plus);
  const run = (r: ReturnType<Game['command']>, done: string) => { setMessage(r.ok ? done : r.reason); if (r.ok) setBuying(null); };
  return (
    <>
      <div className="row2"><p>금화 <b>{num(gold)}</b></p><button onClick={() => { run(game.command({ type: 'browse', cityId: city.id }), ''); }}>다른 물건 보기</button></div>
      <ul className="items">
        {city.shop.map(x => {
          const { price } = itemGrade(CONTENT, x), buy = (heroId: string | null, who: string) => run(game.command({ type: 'buy', cityId: city.id, itemId: x.id, heroId }), `${itemName(CONTENT, x)}: ${who}`);
          const fit = players(state).filter(h => h.cityId !== null && fits(CONTENT, x, h.classId));
          return (
            <ItemCard key={x.id} item={x}>
              {buying !== x.id ? <button className="primary" disabled={gold < price} onClick={() => setBuying(x.id)}>금화 {num(price)}{gold < price ? ' (부족)' : '으로 사기'}</button> : (
                <div className="ask">
                  <p>누구에게 줄까요?</p>
                  {fit.map(h => <button key={h.id} onClick={() => buy(h.id, `${h.name}에게 주었습니다.`)}>{h.name} Lv.{h.level}</button>)}
                  <button onClick={() => buy(null, '보관함에 넣었습니다.')}>보관함</button><button onClick={() => setBuying(null)}>그만두기</button>
                </div>
              )}
            </ItemCard>
          );
        })}
      </ul>
      {!city.shop.length && <p>모두 팔렸습니다.</p>}
      <p role="status">{message}</p>
      <h3>보관함 {mine.length}/{CONTENT.rules.bagMax}</h3>
      <p><small>가득 차면 사냥에서 얻은 장비를 그 자리에서 팝니다. 유물은 상점에 나오지 않고 보스에게서만 얻습니다.</small></p>
      <ul className="items">
        {mine.map(x => <ItemCard key={x.id} item={x}><Confirm label={`금화 ${num(sellPrice(CONTENT, x))}에 팔기`} text={`${itemName(CONTENT, x)}을(를) 팔까요?`} yes="팔기" no="그만두기" onYes={() => run(game.command({ type: 'sell', cityId: city.id, itemId: x.id }), '팔았습니다.')} /></ItemCard>)}
      </ul>
    </>
  );
}

export function Smithy({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok: boolean; text: string; n: number } | null>(null);
  const have = stock(state, city), all: OwnedItem[] = Object.values(state.items).sort((a, b) => Number(b.heroId !== null) - Number(a.heroId !== null) || b.grade - a.grade || b.plus - a.plus);
  const x = all.find(x => x.id === picked);
  const owner = (x: OwnedItem) => x.heroId ? `${state.heroes[x.heroId]!.name}의 장비` : '보관함';
  const block = x && enhanceBlock(state, CONTENT, city, x), top = CONTENT.rules.enhanceSure + CONTENT.rules.enhanceOdds.length, step = x && x.plus < top ? enhanceStep(CONTENT, x) : null;
  const hit = () => {
    const before = x!.plus, r = game.command({ type: 'enhance', cityId: city.id, itemId: x!.id }), up = r.ok && game.state!.items[x!.id]!.plus > before;
    setResult({ ok: up, n: (result?.n ?? 0) + 1, text: !r.ok ? r.reason : up ? `성공! +${before + 1}이 되었습니다.` : '실패했습니다. 장비는 그대로입니다.' });
  };
  return (
    <>
      <p>금화 <b>{num(have.gold ?? 0)}</b> · 강화석 <b>{num(have.ore ?? 0)}</b></p>
      <p><small>강화석은 월드맵에서 차지한 광산과 도시의 광산에서 가끔 나옵니다. +{CONTENT.rules.enhanceSure}까지는 반드시 성공하고, 그 뒤로는 실패할 수 있습니다. 실패하면 금화와 강화석만 사라집니다.</small></p>
      {x && (
        <div className="anvil">
          <ul className="items"><ItemCard key={`${x.id}${result?.n}`} item={x} note={owner(x)} /></ul>
          {step && <p>+{x.plus} → +{x.plus + 1} · 성공 확률 <b className={step.chance === 100 ? 'ready' : 'short'}>{step.chance}%</b><br /><small>금화 {num(step.cost.gold!)} · 강화석 {num(step.cost.ore!)}</small></p>}
          <button className="primary" disabled={!!block} onClick={hit}>강화하기</button>
          <p key={result?.n} role="status" className={result?.ok ? 'ready struck' : 'short'}>{result?.text}</p>
          {block && block !== result?.text && <p className="short">{block}</p>}
        </div>
      )}
      <h3>강화할 장비 고르기</h3>
      {!all.length && <p>아직 장비가 없습니다. 몬스터를 사냥하거나 상점에서 구하세요.</p>}
      <ul className="items">{all.filter(y => y !== x).map(y => <ItemCard key={y.id} item={y} note={owner(y)}><button onClick={() => { setPicked(y.id); setResult(null); }}>고르기</button></ItemCard>)}</ul>
    </>
  );
}
