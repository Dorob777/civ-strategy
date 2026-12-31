/* 외교: 다른 성과의 동맹, 연합, 속국, 상대가 먼저 건네는 말 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa } from '../content/lines.ts';
import type { RealmDef } from '../core/content.ts';
import { bloc, realmAge, realmLevel, realmState, realmTroops, type Why } from '../core/realm.ts';
import { allied, friendly, leagueBlock, leagueIncome, monster, placeName, proposeBlock, realm, realmHeroes, scoutBlock, scoutStep, seen, siege, tradeBlock, tradeGoods, tribute, vassals, type Command, type GameState, type Plea } from '../core/sim.ts';
import { Happening } from './Events.tsx';
import { ageName, amountText, castleArt, Confirm, duration, effectText, num, Pic, Sheet, sunText, troopText, Wall } from './parts.tsx';

const R = CONTENT.rules;
const raceOf = (def: RealmDef) => CONTENT.races.find(r => r.id === def.raceId)!;
const WHY: Record<Why, string> = { trade: '무역', plea: '부탁을 들어줌', late: '맡은 부탁을 못 해냄', refuse: '부탁을 거절함', attack: '성을 공격함', jilt: '동맹 제안이 거절됨', break: '동맹을 깸', captive: '포로를 돌려주지 않음', fade: '시간이 지나 식음', vassal: '속국이 됨', event: '돌발 사건에서 도움' };

/** 다른 성: 친해져 동맹을 맺거나 공격한다 */
export function Realm({ state, def, game, onGo }: { state: GameState; def: RealmDef; game: Game; onGo: () => void }) {
  const [message, setMessage] = useState('');
  const [name, setName] = useState(placeName(state, CONTENT, def.id));
  const race = raceOf(def), r = realmState(state, def.id), wait = r.giftAt - state.tick, { lords } = state.world, lord = lords[def.id], held = Object.keys(lords).filter(id => lords[id] === def.id), friends = bloc(state, def.id);
  const home = Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, block = proposeBlock(state, CONTENT, def.id);
  const [give, setGive] = useState('food'), [take, setTake] = useState('gold');
  const goods = tradeGoods(state, CONTENT, home, def), tradable = CONTENT.resources.filter(x => goods[x.id]), stuck = tradeBlock(state, CONTENT, home, def, give, take);
  const choose = (label: string, value: string, set: (id: string) => void) => <label>{label} <select value={value} onChange={e => set(e.target.value)}>{tradable.map(x => <option key={x.id} value={x.id}>{x.icon} {x.name} {num(goods[x.id]!)}</option>)}</select></label>;
  const { shield } = siege(state, CONTENT, def.id);
  const run = (cmd: Command, done: () => string) => { const x = game.command(cmd); setMessage(x.ok ? done() : x.reason); };
  return (
    <>
      <div className="realm"><Pic src={castleArt(state, def.id)} /><p><b>{race.name}</b> Lv.{realmLevel(state, def)} · {ageName(realmAge(CONTENT, realmLevel(state, def)))}{r.vassal ? <b className="can"> 내 속국</b> : r.ally && <b className="can"> {state.league ? `${state.league.name} 연합` : '동맹'}</b>}<br /><small>{race.about}<br />{effectText(race.effects)}<br />{sunText(race.id)}</small></p></div>
      {lord && <p>{placeName(state, CONTENT, lord)}에 점령되어 있습니다.</p>}
      {held.length > 0 && <p>차지한 성: {held.map(id => placeName(state, CONTENT, id)).join(', ')}</p>}
      {friends.length > 0 && <p>{friends.length + 1 >= R.leagueMin ? '연합' : '동맹'}: {friends.map(id => placeName(state, CONTENT, id)).join(', ')}</p>}
      {!seen(state, CONTENT, def.id) ? <><p>수비군: 정찰해야 알 수 있습니다.</p><Scout state={state} def={def} game={game} /></> : <p>{state.scouts[def.id] && !friendly(state, def.id) && <small className="can">🔭 정찰병이 {duration(state.scouts[def.id]!.until - state.tick)} 더 지켜봅니다.<br /></small>}수비군: 영웅 {realmHeroes(realmLevel(state, def))}명, 병력 {troopText(realmTroops(state, CONTENT, def), def.raceId)}{r.hurt && r.hurt.until > state.tick && <small className="ready"> · 지난 싸움으로 줄었습니다. {duration(r.hurt.until - state.tick)} 뒤까지 조금씩 회복합니다.</small>}</p>}
      <Wall state={state} id={def.id} />
      <h3>외교</h3>
      <div className="amount"><span>친밀도</span><b>{r.favor}/100</b><progress max={100} value={r.favor} aria-label="친밀도" /></div>
      {r.why.length > 0 && <ul className="why" aria-label="친밀도가 바뀐 까닭">{r.why.map((x, i) => <li key={i}><span>{WHY[x.kind]}</span><b className={x.by > 0 ? 'ready' : 'short'}>{x.by > 0 ? '+' : ''}{x.by}</b><small>{duration(state.tick - x.tick)} 전</small></li>)}</ul>}
      {r.vassal && <p>한 시간마다 <b className="ready">{amountText(tribute(state, CONTENT, [def.id]))}</b> 바칩니다.</p>}
      <div className="trade">{choose('줄 자원', give, id => { if (id === take) setTake(give); setGive(id); })}<span aria-hidden="true">⇄</span>{choose('받을 자원', take, id => { if (id === give) setGive(take); setTake(id); })}</div>
      <button disabled={!!stuck} onClick={() => run({ type: 'trade', cityId: home.id, realmId: def.id, give, take }, () => `무역했습니다. 지금 친밀도는 ${game.state!.realms[def.id]!.favor}입니다.`)}>무역하기 (친밀도 +{R.tradeFavor}){wait > 0 ? ` · ${duration(wait)} 뒤` : stuck ? ` · ${stuck}` : ''}</button>
      {r.vassal
        ? <Confirm label="독립시키기" text="더는 자원을 바치거나 병력을 보태지 않습니다. 친밀도는 그대로입니다. 독립시킬까요?" yes="독립시키기" no="그만두기" onYes={() => run({ type: 'breakPact', realmId: def.id }, () => '독립시켰습니다.')} />
        : r.ally
        ? <Confirm label="동맹 깨기" text="친밀도가 0이 됩니다. 동맹을 깰까요?" yes="깨기" no="그만두기" onYes={() => run({ type: 'breakPact', realmId: def.id }, () => '동맹을 깼습니다.')} />
        : <button className="primary" disabled={!!block} onClick={() => run({ type: 'propose', realmId: def.id }, () => game.state!.realms[def.id]!.ally ? '제안을 받아들였습니다. 이제 동맹입니다.' : `제안을 거절했습니다. 친밀도가 ${R.refuseFavor} 내려갔습니다.`)}>동맹 제안하기 · {block ?? `받아들일 확률 ${r.favor}%`}</button>}
      <p role="status">{message}</p>
      {!r.vassal && <p><small>무역은 값이 같은 자원을 서로 바꾸는 것이라 손해가 없습니다. 동맹끼리는 공격할 수 없습니다. 친밀도가 {R.offerFavor}이 되면 상대가 먼저 제안하기도 합니다. 제안을 거절하면 친밀도가 {R.refuseFavor} 내려갑니다. 동맹의 친밀도는 {duration(R.fadeSeconds)}마다 1씩 식고, {R.breakFavor}보다 낮으면 상대가 동맹을 깰 수 있습니다.</small></p>}
      <h3>공격</h3>
      <p><small>이길 때마다 내구도가 {R.wallHit} 깎이고 자원의 {R.raidLoss}%를 빼앗습니다. 내구도가 0이 되면 함락됩니다. 내구도는 한 시간에 {R.wallHeal}씩 회복합니다. 성을 친 부대는 바로 돌아오고, 빼앗은 자원은 그 부대가 닿을 때 성에 들어갑니다.</small></p>
      <button disabled={friendly(state, def.id) || shield > 0} onClick={onGo}>{r.vassal ? '속국은 공격할 수 없습니다' : r.ally ? '동맹은 공격할 수 없습니다' : shield ? '보호막이 있습니다' : '이곳으로 출정'}</button>
      <form onSubmit={e => { e.preventDefault(); run({ type: 'nameRealm', realmId: def.id, name }, () => '이름을 바꿨습니다.'); }}><label htmlFor="realm-name">성 이름</label><input id="realm-name" value={name} onChange={e => setName(e.target.value)} /><button>바꾸기</button></form>
    </>
  );
}

/** 정찰병을 보내는 단추. 이미 보냈으면 남은 시간 */
export function Scout({ state, def, game }: { state: GameState; def: RealmDef; game: Game }) {
  const { cost, time } = scoutStep(state, CONTENT, def), block = scoutBlock(state, CONTENT, def), sent = state.scouts[def.id];
  if (sent) return <small>🔭 {sent.at > state.tick ? `정찰병이 ${duration(sent.at - state.tick)} 뒤에 닿습니다` : '정찰병이 지켜보고 있습니다'}</small>;
  return <><button disabled={!!block} onClick={() => { game.command({ type: 'scout', realmId: def.id }); }}>🔭 정찰 · 금화 {num(cost.gold!)} · {duration(time)}</button>{block && <small className="short">{block}</small>}</>;
}

/** 연합 창설과 연합장이 받는 몫 */
export function League({ state, game }: { state: GameState; game: Game }) {
  const { league } = state, mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId), block = leagueBlock(state, CONTENT);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(league?.name ?? '');
  const [cityId, setCityId] = useState(league?.cityId ?? mine[0]!.id);
  const [error, setError] = useState('');
  return (
    <section className="queue">
      <h2>{league ? `${league.name} 연합` : '동맹과 연합'} <small>동맹 {allied(state).length}/{R.allyMax}곳</small></h2>
      {league
        ? <><p>연합장: {state.cities[league.cityId]!.name} · 연합한 성 {allied(state).length}곳</p><p>한 시간마다 받는 몫: <b className="ready">{amountText(leagueIncome(state, CONTENT))}</b></p></>
        : <p>동맹이 {R.leagueMin}곳 이상이면 연합을 창설할 수 있습니다. 연합장이 된 성은 연합한 성들이 버는 자원의 {R.leagueShare}%를 한 시간마다 더 받습니다.</p>}
      <p><small>{league && '동맹을 맺은 성은 모두 연합에 들어옵니다. '}몫은 내 성들의 창고를 모두 합친 한도까지만 받고, 금화는 한도가 없습니다. 연합의 센 성 {R.leagueAidMax}곳은 보스를 사냥할 때 병력을 보태 줍니다.</small></p>
      {vassals(state).length > 0 && <p>속국 {vassals(state).length}곳이 한 시간마다 바치는 자원: <b className="ready">{amountText(tribute(state, CONTENT))}</b></p>}
      <p><small>성을 함락하면 직접 다스리는 대신 속국으로 삼을 수 있습니다. 속국은 버는 자원의 {R.vassalShare}%를 바치고, 센 속국 {R.vassalAidMax}곳은 연합공격 때 병력을 보탭니다.</small></p>
      {!editing ? <button className={league || block ? '' : 'primary'} disabled={!!block} onClick={() => setEditing(true)}>{league ? '이름과 연합장 바꾸기' : `연합 창설하기${block ? ` · ${block}` : ''}`}</button> : (
        <form onSubmit={e => { e.preventDefault(); const r = game.command({ type: 'league', cityId, name }); setError(r.ok ? '' : r.reason); if (r.ok) setEditing(false); }}>
          <label htmlFor="league-name">연합 이름</label><input id="league-name" value={name} onChange={e => setName(e.target.value)} />
          <label htmlFor="league-city">연합장이 될 성</label><select id="league-city" value={cityId} onChange={e => setCityId(e.target.value)}>{mine.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <button className="primary">{league ? '바꾸기' : '창설하기'}</button>
          <p className="short" role="status">{error}</p>
        </form>
      )}
    </section>
  );
}

/** 상대가 먼저 건넨 말. 어느 화면에서든 창으로 뜬다. 닫으면 다음에 앱을 열 때 다시 묻는다 */
export function Word({ state, game }: { state: GameState; game: Game }) {
  const [later, setLater] = useState<string[]>([]);
  const [error, setError] = useState('');
  const id = allWords(state).find(id => !later.includes(id));
  if (!id) return <Pleading state={state} game={game} />;
  const def = realm(state, CONTENT, id)!, r = state.realms[id]!, name = placeName(state, CONTENT, id), offer = r.word === 'offer';
  const answer = (accept: boolean) => { const x = game.command({ type: 'answer', realmId: id, accept }); setError(x.ok ? '' : x.reason); };
  return (
    <Sheet key={id + r.word} title={offer ? '동맹 제안' : '동맹이 깨졌습니다'} onClose={() => { setError(''); if (offer) setLater(l => [...l, id]); else answer(true); }}>
      <div className="realm"><Pic src={castleArt(state, def.id)} /><p><b>{name}</b><br /><small>{raceOf(def).name} · Lv.{realmLevel(state, def)} · 친밀도 {r.favor}</small></p></div>
      {offer ? (
        <>
          <p>{name}에서 동맹을 맺자고 합니다. 거절하면 친밀도가 {R.refuseFavor} 내려갑니다.</p>
          <div className="row2"><button className="primary" onClick={() => answer(true)}>승인하기</button><button className="danger" onClick={() => answer(false)}>거절하기</button></div>
          <p className="short" role="status">{error}</p>
        </>
      ) : <><p>{name}과(와) 친밀도가 낮아져 상대가 동맹을 깼습니다. 다시 친해지면 동맹을 맺을 수 있습니다.</p><button onClick={() => answer(true)}>확인</button></>}
    </Sheet>
  );
}
/** 다른 성이 먼저 보낸 요청과 그 결과. 포로를 돌려 달라는 말은 사로잡은 영웅 창에 함께 나온다 */
function Pleading({ state, game }: { state: GameState; game: Game }) {
  const [later, setLater] = useState<string[]>([]);
  const [error, setError] = useState('');
  const p = Object.values(state.pleas).find(p => p.kind !== 'ransom' && p.state !== 'taken' && !later.includes(p.id)), def = p && realm(state, CONTENT, p.realmId);
  if (!p || !def) return <Happening state={state} game={game} />;
  const asked = p.state === 'asked', answer = (accept: boolean) => { const x = game.command({ type: 'plea', pleaId: p.id, accept }); setError(x.ok ? '' : x.reason); };
  return (
    <Sheet key={p.id + p.state} title={asked ? PLEA[p.kind].title : p.state === 'done' ? '부탁을 들어주었습니다' : '부탁을 들어주지 못했습니다'} onClose={() => { setError(''); if (asked) setLater(l => [...l, p.id]); else answer(true); }}>
      <div className="realm"><Pic src={castleArt(state, def.id)} /><p><b>{placeName(state, CONTENT, p.realmId)}</b><br /><small>{raceOf(def).name} · Lv.{realmLevel(state, def)} · 친밀도 {realmState(state, p.realmId).favor}</small></p></div>
      <p>“{asked ? pleaText(state, p) : p.state === 'done' ? '고맙습니다. 이 은혜는 잊지 않겠습니다.' : '끝내 소식이 없으시더군요. 실망했습니다.'}”</p>
      {asked ? (
        <>
          <p><small>들어주면 친밀도 +{R.pleaFavor[p.kind]}, 거절하면 -{R.pleaRefuse}.{(p.kind === 'hunt' || p.kind === 'avenge') && ` 맡고 ${duration(R.pleaSeconds[p.kind])} 안에 해내지 못하면 -${R.pleaFail}.`}{p.kind === 'avenge' && ' 공격한 성과의 친밀도는 0이 됩니다.'} 답을 {duration(p.until - state.tick)} 동안 기다립니다.</small></p>
          <div className="row2"><button className="primary" onClick={() => answer(true)}>{PLEA[p.kind].yes}</button><button className="danger" onClick={() => answer(false)}>거절하기</button></div>
          <p className="short" role="status">{error}</p>
        </>
      ) : <><p>친밀도 {p.state === 'done' ? `+${R.pleaFavor[p.kind]}` : `-${R.pleaFail}`}</p><button onClick={() => answer(true)}>확인</button></>}
    </Sheet>
  );
}
const PLEA: Record<Plea['kind'], { title: string; yes: string }> = { trade: { title: '무역 요청', yes: '바꾸기' }, hunt: { title: '사냥 부탁', yes: '맡기' }, avenge: { title: '도움 요청', yes: '맡기' }, ransom: { title: '포로 반환 요청', yes: '돌려보내기' } };
export function pleaText(state: GameState, p: Plea): string {
  const goods = p.kind === 'trade' ? tradeGoods(state, CONTENT, Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, realm(state, CONTENT, p.realmId)!) : {}, thing = (id: string) => `${CONTENT.resources.find(r => r.id === id)!.name} ${num(goods[id] ?? 0)}`;
  return p.kind === 'trade' ? `${thing(p.take)}만큼 드릴 테니, ${thing(p.targetId)}만큼 보내 주십시오.`
    : p.kind === 'hunt' ? `가까운 곳에 ${placeName(state, CONTENT, p.targetId)} Lv.${monster(state, CONTENT, p.targetId)!.level} 무리가 나타나 백성들이 떨고 있습니다. 잡아 주십시오.`
    : p.kind === 'avenge' ? josa(`우리를 위협하는 ${placeName(state, CONTENT, p.targetId)}을(를) 한 번 이겨 혼내 주십시오.`) : '붙잡힌 우리 영웅을 돌려보내 주십시오.';
}
const allWords = (state: GameState) => Object.keys(state.realms).filter(id => state.realms[id]!.word && realm(state, CONTENT, id));
