/* 시장: 자원을 다른 자원으로 바꾼다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { exchangeBlock, marketGain, marketGoods, marketLeft, marketRate, stock, type CityState, type GameState } from '../core/sim.ts';
import { duration, Icon, num } from './parts.tsx';
import { Amount } from './Train.tsx';

export function Market({ state, city, game }: { state: GameState; city: CityState; game: Game }) {
  const [give, setGive] = useState('food'), [take, setTake] = useState('wood'), [wanted, setWanted] = useState(0), [message, setMessage] = useState('');
  const goods = marketGoods(state, CONTENT, city), held = stock(state, city), name = (id: string) => CONTENT.resources.find(r => r.id === id)!.name;
  const max = held[give] ?? 0, amount = Math.min(wanted, max), gain = marketGain(state, CONTENT, give, take, amount), block = exchangeBlock(state, CONTENT, city, give, take, amount);
  const choose = (label: string, value: string, set: (id: string) => void) => <label>{label} <select value={value} onChange={e => { set(e.target.value); setMessage(''); }}>{goods.map(r => <option key={r.id} value={r.id}>{r.icon} {r.name} {num(held[r.id] ?? 0)}</option>)}</select></label>;
  return (
    <>
      <h3>자원 바꾸기</h3>
      <p><small>{duration(marketLeft(state, CONTENT))} 뒤에 비율이 바뀝니다. 수수료 {CONTENT.rules.marketFee}%를 뺀 비율입니다.</small></p>
      <div className="trade">{choose('줄 자원', give, id => { if (id === take) setTake(give); setGive(id); setWanted(0); })}<span aria-hidden="true">→</span>{choose('받을 자원', take, id => { if (id === give) { setGive(take); setWanted(0); } setTake(id); })}</div>
      <table>
        <thead><tr><th>{name(give)} 100을 주면</th><th>받는 양</th></tr></thead>
        <tbody>{goods.filter(r => r.id !== give).map(r => <tr key={r.id}><th><Icon of={r} /> {r.name}</th><td className={r.id === take ? 'ready' : ''}>{num(marketRate(state, CONTENT, give, r.id))}</td></tr>)}</tbody>
      </table>
      <Amount label={name(give)} value={amount} max={max} onChange={n => { setWanted(n); setMessage(''); }} />
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command({ type: 'exchange', cityId: city.id, give, take, amount }); setMessage(r.ok ? `${name(take)} ${num(marketGain(game.state!, CONTENT, give, take, amount))}을(를) 받았습니다.` : r.reason); if (r.ok) setWanted(0); }}>{name(give)} {num(amount)} → {name(take)} {num(gain)}</button>
      <p role="status" className={amount && block ? 'short' : ''}>{message || (amount ? block : '')}</p>
    </>
  );
}
