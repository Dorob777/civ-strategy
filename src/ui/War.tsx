/* 월드맵 화면: 성과 자원지와 몬스터, 외교, 행군, 전투 기록, 훈련. 규칙은 모두 core에 있다 */
import { useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import type { Amounts, MonsterDef } from '../core/content.ts';
import type { HeroState } from '../core/hero.ts';
import { realmLevel, realmState } from '../core/realm.ts';
import { allied, bounty, foeHome, headcount, isNight, marchBlock, marchTime, monster, ownerOf, placeName, position, powers, rallyBlock, realm, recallBlock, respawnIn, scenario, siteDef, siteKind, sunPower, troopCap, upgradeBlock, winChance, type FoeState, type GameState, type March, type Report, type SiteState } from '../core/sim.ts';
import { League, Realm } from './Diplomacy.tsx';
import { face, Hero, HeroDetail } from './Heroes.tsx';
import { ItemCard } from './Items.tsx';
import { amountText, building, duration, num, Pic, Sheet, statName, statValue, troopText } from './parts.tsx';
import { Amount } from './Train.tsx';
import { Building } from './Village.tsx';
import { heroSpot, World, type Point } from './World.tsx';

export function War({ state, game, busy, cityId, fresh, onRead, onEnter, onScene }: { state: GameState; game: Game; busy: boolean; cityId: string; fresh: boolean; onRead: () => void; onEnter: (cityId: string) => void; onScene: (r: Report) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [heroId, setHeroId] = useState<string | null>(null);
  const [picked, setPicked] = useState<'hero' | string | null>(null); // 지도 위에 고를 것을 띄운 영웅이나 내 성
  const [sheet, setSheet] = useState<'find' | 'news' | 'league' | 'hero' | null>(null);
  const [error, setError] = useState('');
  const me = state.playerFactionId;
  const spot = (id: string) => position(state, CONTENT, id);
  const [focus, setFocus] = useState<Point & { n: number }>(() => ({ ...spot(cityId), n: 0 }));
  const look = (p: Point) => setFocus(f => ({ ...p, n: f.n + 1 }));
  const armies = Object.values(state.armies).filter(a => a.ownerId === me);
  const reports = state.reports.filter(r => r.ownerId === me);
  const city = open ? state.cities[open] : undefined, site = open ? state.sites[open] : undefined, other = open ? realm(state, CONTENT, open) : undefined, prey = open ? monster(state, CONTENT, open) : undefined, foe = open ? state.foes[open] : undefined;
  const hero = heroId ? state.heroes[heroId] : undefined, castle = picked && picked !== 'hero' ? state.cities[picked] : undefined;
  const pick = (id: string | null) => { setError(''); setPicked(id); };
  const close = () => { setSheet(null); setOpen(null); };
  const blocked = hero && recallBlock(state, hero.id);
  const bubble = castle ? {
    at: spot(castle.id), content: <><button className="primary" onClick={() => onEnter(castle.id)}>🚪 들어가기</button>
      {Object.values(state.heroes).some(h => h.ownerId === me && h.cityId !== null && h.cityId !== castle.id) && <button onClick={() => { pick(null); setTarget(castle.id); }}>병력 보내기</button>}</>,
  } : picked === 'hero' && hero ? {
    at: heroSpot(state, hero), content: <><button className="primary" onClick={() => { pick(null); setSheet('hero'); }}>상태 보기</button>
      {hero.cityId === null && <button disabled={!!blocked} onClick={() => { const r = game.command({ type: 'recall', heroId: hero.id }); if (r.ok) pick(null); else setError(r.reason); }}>{blocked ? '돌아오는 중' : '회군하기'}</button>}{error && <small className="short" role="status">{error}</small>}</>,
  } : null;

  return (
    <>
      <World state={state} busy={busy} focus={focus} heroId={heroId} bubble={bubble} onClear={() => pick(null)}
        onOpen={id => { if (state.cities[id]?.ownerId === me) pick(picked === id ? null : id); else { pick(null); setOpen(id); } }}
        onHero={(h, near) => { setHeroId(h.id); pick('hero'); if (!near) look(heroSpot(state, h)); }}
        tools={<>
          <button aria-label="내 성으로" onClick={() => { pick(null); look(spot(cityId)); }}>🏰</button>
          <button aria-label="찾아가기" onClick={() => setSheet('find')}>🔍</button>
          <button aria-label={`행군과 전투 기록${fresh ? ', 새 소식 있음' : ''}`} className={fresh ? 'fresh' : ''} onClick={() => { onRead(); setSheet('news'); }}>📜</button>
          <button aria-label="동맹과 연합" onClick={() => setSheet('league')}>🤝</button>
        </>} />

      {sheet === 'news' && (
        <Sheet title="소식" onClose={close}>
          <section className="queue">
            <h3>행군</h3>
            {!armies.length && <p>지도의 성, 자원지, 몬스터를 눌러 출정하세요. 앱을 꺼 두어도 행군과 전투는 그대로 진행됩니다.</p>}
            <ul>
              {armies.map(a => {
                const total = a.arriveAt - a.departAt, left = a.arriveAt - state.tick, wait = a.departAt - state.tick;
                return (
                  <li key={a.id}>
                    <span>{state.heroes[a.heroId]!.name} → {placeName(state, CONTENT, a.toId)}<small>{troopText(a.troops)} · {wait > 0 ? `연합과 함께 도착하려고 ${duration(wait)} 뒤에 떠납니다` : `${duration(left)} 남음`}</small></span>
                    <progress max={total} value={Math.max(0, total - left)} aria-label="행군 진행" />
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="queue">
            <h3>전투 기록</h3>
            {!reports.length && <p>아직 전투가 없습니다.</p>}
            <ul>
              {reports.map(r => (
                <li key={r.id}>
                  <span><b className={r.won ? 'ready' : 'short'}>{r.won ? '승리' : '패배'}</b> {r.title}{r.defend && ' 방어'}
                    <small>{duration(state.tick - r.tick)} 전 · {r.heroName && `${r.heroName} 경험치 +${num(r.xp)}`}{r.levels > 0 && ` · 레벨 ${r.levels} 상승`}{r.items.length > 0 && ` · 장비 ${r.items.length}개`}</small></span>
                  <button onClick={() => { close(); setReport(r); }}>보기</button>
                </li>
              ))}
            </ul>
          </section>
          <section className="queue">
            <h3>세계 소식</h3>
            {!state.world.news.length && <p>아직 소식이 없습니다.</p>}
            <ul>{state.world.news.map((n, i) => <li key={i}><span>{n.kind === 'take' ? '⚔️' : n.kind === 'pact' ? '🤝' : '🏹'} {placeName(state, CONTENT, n.a)}{n.kind === 'pact' ? ' · ' : ' → '}{placeName(state, CONTENT, n.b)}{n.kind === 'take' ? ' 점령' : n.kind === 'pact' ? ' 동맹' : ' 사냥'}<small>{duration(state.tick - n.tick)} 전</small></span></li>)}</ul>
            <p><small>한국시간 밤 {CONTENT.rules.restFrom - 12}시부터 아침 {CONTENT.rules.restTo}시까지는 다른 성들이 공격, 동맹, 사냥을 하지 않습니다.</small></p>
          </section>
        </Sheet>
      )}
      {sheet === 'league' && <Sheet title="동맹과 연합" onClose={close}><League state={state} game={game} /></Sheet>}
      {sheet === 'find' && <Sheet title="찾아가기" onClose={close}><Find state={state} onGo={id => { close(); pick(null); look(spot(id)); }} /></Sheet>}
      {sheet === 'hero' && hero && <Sheet title={hero.name} onClose={close}><HeroDetail key={hero.id} state={state} hero={hero} game={game} /></Sheet>}

      {site && !target && (
        <Sheet title={placeName(state, CONTENT, site.id)} onClose={() => setOpen(null)}>
          <Site state={state} site={site} game={game} onGo={() => setTarget(site.id)} onDone={() => setOpen(null)} />
        </Sheet>
      )}
      {city && !target && (
        <Sheet title={city.name} onClose={() => setOpen(null)}>
          <p>수비군: {troopText(city.troops)}. 성을 지키는 쪽은 방어가 {CONTENT.rules.cityDefense}% 높습니다.</p>
          <button className="primary" onClick={() => setTarget(city.id)}>이곳으로 출정</button>
        </Sheet>
      )}
      {other && !target && <Sheet title={placeName(state, CONTENT, other.id)} onClose={() => setOpen(null)}><Realm key={other.id} state={state} def={other} game={game} onGo={() => setTarget(other.id)} /></Sheet>}
      {prey && !target && <Sheet title={prey.name} onClose={() => setOpen(null)}><Monster state={state} m={prey} onGo={() => setTarget(prey.id)} /></Sheet>}
      {foe && !target && <Sheet title={foe.name} onClose={() => setOpen(null)}><Foe state={state} foe={foe} onGo={() => setTarget(foe.id)} /></Sheet>}
      {target && (
        <Sheet title={`출정: ${placeName(state, CONTENT, target)}`} onClose={() => { setTarget(null); setOpen(null); }}>
          {monster(state, CONTENT, target)?.boss ? <Rally state={state} game={game} boss={monster(state, CONTENT, target)!} onDone={() => { setTarget(null); setOpen(null); }} /> : <Send state={state} game={game} toId={target} first={heroId} onDone={() => { setTarget(null); setOpen(null); }} />}
        </Sheet>
      )}
      {report && <Sheet title={`${report.title} 전투`} onClose={() => setReport(null)}><button className="primary" onClick={() => { setReport(null); onScene(report); }}>전투 장면 보기</button><Battle state={state} r={report} /></Sheet>}
    </>
  );
}

function Monster({ state, m, onGo }: { state: GameState; m: MonsterDef; onGo: () => void }) {
  const left = respawnIn(state, m.id);
  return (
    <>
      <div className="realm"><Pic src={`${m.art}.webp`} /><p>{m.boss > 0 && <><b className="boss-title">{CONTENT.bossTitles[m.boss - 1]}</b> <small>{m.boss}/{CONTENT.bossTitles.length}단계</small><br /></>}Lv.{m.level}{m.count > 1 && ` · ${m.count}마리`}<br /><small>공격 {num(m.attack * m.count)} · 체력 {num(m.hp * m.count)}</small></p></div>
      <p>전리품: 금화 약 {num(m.gold)}, 장비 {m.drops}개, 자재 {m.boss > 0 && '두 가지 '}약 {num(m.spoils)}{m.boss > 0 && '씩'}{m.relic > 0 && <b className="g6 grade"> · 유물 {m.relic}%</b>}</p>
      <p>경험치 {num(m.xp)}{m.boss > 0 && ' (함께 간 영웅마다)'} · 쓰러뜨리면 {duration(m.respawn)} 뒤에 다시 나타납니다.</p>
      {m.boss > 0 && <p><small>여러 성의 영웅들이 함께 사냥할 수 있습니다{m.minHeroes > 1 && `. 영웅 ${m.minHeroes}명이 모여야 도전할 수 있고, 연합한 성은 돕지 못합니다`}. 지면 보스는 체력을 모두 회복합니다.</small></p>}
      <button className="primary" disabled={left > 0} onClick={onGo}>{left > 0 ? `${duration(left)} 뒤에 다시 나타납니다` : m.boss ? '연합 꾸리기' : '사냥하러 가기'}</button>
    </>
  );
}

/** 들판을 지나는 다른 성의 영웅 */
function Foe({ state, foe, onGo }: { state: GameState; foe: FoeState; onGo: () => void }) {
  const def = foeHome(state, CONTENT, foe), left = foe.arriveAt - state.tick, raid = state.cities[foe.toId]?.ownerId === state.playerFactionId, ally = realmState(state, foe.realmId).ally, gain = bounty(state, CONTENT, foe);
  return (
    <>
      <div className="realm"><Pic src={`h-${def.raceId}-${foe.sex}.webp`} /><p>{CONTENT.races.find(r => r.id === def.raceId)!.name} {CONTENT.classes.find(c => c.id === foe.classId)!.name} Lv.{foe.level}<br /><small>{placeName(state, CONTENT, def.id)}의 부대 · {troopText(foe.troops)}</small></p></div>
      {foe.goneAt !== null ? <p>들판을 떠났습니다.</p> : raid ? <p className="short">{state.cities[foe.toId]!.name}을(를) 공격하러 오고 있습니다. {duration(left)} 뒤에 도착합니다. 막지 못하면 그 성의 자원 {CONTENT.rules.raidLoss}%를 빼앗깁니다.</p> : <p>{placeName(state, CONTENT, foe.toId)}(으)로 가고 있습니다. {duration(left)} 뒤에 도착하면 들판에서 사라집니다.</p>}
      <p>이기면: 금화 약 {num(gain.gold)}, 장비 {gain.drops}개, 자재 약 {num(gain.spoils)}, 경험치 {num(gain.xp)}. {duration(CONTENT.rules.realmHeal)} 동안 그 성의 수비군도 줄어듭니다.</p>
      <button className="primary" disabled={ally || foe.goneAt !== null} onClick={onGo}>{ally ? '동맹의 부대입니다' : '들판에서 막아서기'}</button>
    </>
  );
}

/** 넓은 지도에서 갈 곳을 고른다. 처음 시작한 곳이 아니라 내 첫 성에서 가까운 순서다 */
function Find({ state, onGo }: { state: GameState; onGo: (id: string) => void }) {
  const mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId), home = position(state, CONTENT, mine[0]!.id);
  const far = (id: string) => { const p = position(state, CONTENT, id); return Math.hypot(p.x - home.x, p.y - home.y); };
  const foes = Object.values(state.foes).filter(f => f.goneAt === null), { monsters, realms } = scenario(state, CONTENT), near = <T extends { id: string }>(list: T[], n: number) => list.map(x => [far(x.id), x] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const row = (id: string, src: string, name: string, about: string) => <li key={id}><button onClick={() => onGo(id)}><Pic src={src} /><span><b>{name}</b><small>{about}</small></span></button></li>;
  const beast = (m: MonsterDef) => row(m.id, `${m.art}.webp`, m.name, `${m.boss ? `${CONTENT.bossTitles[m.boss - 1]} · ` : ''}Lv.${m.level} · ${respawnIn(state, m.id) ? `${duration(respawnIn(state, m.id))} 뒤에 나타남` : `거리 ${Math.round(far(m.id))}`}`);
  return (
    <>
      <h3>내 성</h3>
      <ul className="choices">{mine.map(c => row(c.id, `c-${state.factions[c.ownerId!]!.raceId}.webp`, c.name, `병력 ${num(headcount(c.troops))}명`))}</ul>
      {allied(state).length > 0 && <><h3>동맹</h3><ul className="choices">{allied(state).map(id => { const r = realm(state, CONTENT, id)!; return row(id, `c-${r.raceId}.webp`, placeName(state, CONTENT, id), `친밀도 ${state.realms[id]!.favor} · Lv.${realmLevel(state, r)}`); })}</ul></>}
      {foes.length > 0 && <><h3>들판의 다른 영웅</h3><ul className="choices">{foes.map(f => row(f.id, `h-${foeHome(state, CONTENT, f).raceId}-${f.sex}.webp`, `${f.name} Lv.${f.level}`, `${placeName(state, CONTENT, f.realmId)}의 부대 ${num(headcount(f.troops))}명${state.cities[f.toId]?.ownerId === state.playerFactionId ? ` · ${duration(f.arriveAt - state.tick)} 뒤 ${state.cities[f.toId]!.name} 공격` : ''}`))}</ul></>}
      <h3>보스(단계마다 가장 가까운 곳)</h3>
      <ul className="choices">{CONTENT.bossTitles.map((_, i) => near(monsters.filter(m => m.boss === i + 1), 1)[0]).map(m => m && beast(m))}</ul>
      <h3>가까운 몬스터</h3>
      <ul className="choices">{near(monsters.filter(m => !m.boss), 8).map(beast)}</ul>
      <h3>가까운 성</h3>
      <ul className="choices">{near(realms.filter(r => !state.cities[r.id]), 8).map(r => row(r.id, `c-${r.raceId}.webp`, placeName(state, CONTENT, r.id), `${CONTENT.races.find(x => x.id === r.raceId)!.name} · Lv.${realmLevel(state, r)}`))}</ul>
    </>
  );
}

function Site({ state, site, game, onGo, onDone }: { state: GameState; site: SiteState; game: Game; onGo: () => void; onDone: () => void }) {
  const def = siteDef(state, CONTENT, site.id), kind = siteKind(state, CONTENT, site.id);
  const mine = ownerOf(state, site.id) === state.playerFactionId, city = mine ? state.cities[site.cityId!]! : null;
  const [wanted, setWanted] = useState(site.workers);
  const resource = CONTENT.resources.find(r => r.id === kind.resourceId)!;
  if (!city) return (
    <>
      <p>{kind.buildingId ? `차지하면 ${building(kind.buildingId).name}를 지어 ${resource.name}를 얻을 수 있습니다.` : `차지한 뒤 인부를 ${num(def.maxWorkers)}명까지 넣으면 한 명이 시간당 ${resource.name} ${kind.perWorker}을 캡니다.`}{site.level > 0 && ` 빼앗으면 지금 있는 ${building(kind.buildingId!).name}는 무너져 다시 지어야 합니다.`}</p>
      <p>수비군: {troopText(site.troops)}</p>
      <button className="primary" onClick={onGo}>이곳으로 출정</button>
    </>
  );
  if (kind.buildingId) return <><p><small>{city.name}에서 짓고, {resource.name}도 {city.name}이 받습니다.</small></p><Building def={building(kind.buildingId)} level={site.level} block={upgradeBlock(state, CONTENT, city, site.id)} state={state} city={city} game={game} cmd={{ type: 'upgrade', cityId: city.id, at: site.id }} onDone={onDone} /></>;
  const max = Math.min(def.maxWorkers, site.workers + city.population), count = Math.min(wanted, max);
  return (
    <>
      <p>{city.name}의 주민이 {resource.name}를 캡니다. 인부는 인구 한도에 들어가고, 빼면 바로 돌아옵니다.</p>
      <Amount label={`인부 (최대 ${num(def.maxWorkers)}명)`} value={count} max={max} onChange={setWanted} />
      <p>{statName(`produce:${resource.id}`)} <b className="ready">{statValue(`produce:${resource.id}`, count * kind.perWorker!)}</b> <small>종족, 연구, 영웅의 효과는 따로 더해집니다.</small></p>
      {kind.find && <p><small>인부 {kind.find.workers}명마다 한 시간에 {CONTENT.resources.find(r => r.id === kind.find!.resourceId)!.name} 하나쯤을 우연히 찾습니다.</small></p>}
      <button className="primary" disabled={count === site.workers} onClick={() => { if (game.command({ type: 'workers', cityId: city.id, siteId: site.id, count }).ok) onDone(); }}>인부 {num(count)}명으로 맞추기</button>
    </>
  );
}

/** 한도 안에서 새 시대의 병종부터 앞줄과 뒷줄을 고르게 담는다 */
function fill(have: Amounts, cap: number): Amounts {
  const t: Amounts = Object.fromEntries(CONTENT.units.map(u => [u.id, 0]));
  let left = cap;
  for (const age of CONTENT.ages.toSorted((a, b) => b.order - a.order)) for (let more = true; left > 0 && more;) {
    more = false;
    for (const u of CONTENT.units) if (u.ageId === age.id && left > 0 && t[u.id]! < (have[u.id] ?? 0)) { t[u.id]!++; left--; more = true; }
  }
  return t;
}
const Verdict = ({ chance }: { chance: number }) => <b className={chance >= 0.8 ? 'ready' : chance < 0.3 ? 'short' : ''}>{chance >= 0.8 ? '유리' : chance < 0.3 ? '위험' : '접전'}</b>;
/** 도착할 때의 낮밤과 그때 더 강한 쪽 */
function Sky({ state, m }: { state: GameState; m: March[] }) {
  const at = state.tick + Math.max(...m.map(m => marchTime(state, CONTENT, m))), to = m[0]!.toId, foe = state.foes[to], owner = ownerOf(state, to);
  const theirs = (foe ? foeHome(state, CONTENT, foe) : realm(state, CONTENT, to))?.raceId ?? (owner ? state.factions[owner]!.raceId : ''), power = (raceId: string) => raceId ? sunPower(state, CONTENT, raceId, at) : 0;
  return <small> · 도착하면 {isNight(state, CONTENT, at) ? '🌙 밤' : '☀️ 낮'}{[['우리', state.factions[state.playerFactionId]!.raceId], ['상대', theirs]].map(([who, id]) => power(id!) > 0 && ` · ${who} 공격·방어 +${power(id!)}%`)}</small>;
}
function Versus({ state, m }: { state: GameState; m: March | March[] }) {
  const [ours, theirs] = powers(state, CONTENT, m);
  return (
    <table>
      <thead><tr><th>전투력</th><th>영웅</th><th>병력</th><th>합계</th><th>상대</th></tr></thead>
      <tbody>{([['attack', '공격'], ['defense', '방어']] as const).map(([k, name]) => <tr key={k}><th>{name}</th><td>{num(ours.hero[k])}</td><td>{num(ours[k] - ours.hero[k])}</td><td><b>{num(ours[k])}</b></td><td>{num(theirs[k])}</td></tr>)}</tbody>
    </table>
  );
}

/** 보스를 사냥할 연합을 꾸린다. 고른 영웅마다 자기 성의 병력을 한도까지 데려간다 */
function Rally({ state, game, boss, onDone }: { state: GameState; game: Game; boss: MonsterDef; onDone: () => void }) {
  const [ids, setIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && h.cityId !== null).sort((a, b) => b.level - a.level || b.grade - a.grade);
  const picked = heroes.filter(h => ids.includes(h.id)), left: Record<string, Amounts> = {};
  const marches = picked.map((h): March => {
    const have = left[h.cityId!] ??= { ...state.cities[h.cityId!]!.troops }, troops = fill(have, troopCap(state, CONTENT, h));
    for (const [id, n] of Object.entries(troops)) have[id] = (have[id] ?? 0) - n;
    return { type: 'march', fromCityId: h.cityId!, toId: boss.id, heroId: h.id, troops };
  });
  const block = marches.length ? rallyBlock(state, CONTENT, state.playerFactionId, marches) : '함께 갈 영웅을 골라 주세요';
  const max = CONTENT.rules.rallyMax, toggle = (h: HeroState) => { setError(''); setIds(x => x.includes(h.id) ? x.filter(id => id !== h.id) : [...x, h.id]); };
  const aid = boss.minHeroes < 2 && state.league ? Math.min(CONTENT.rules.leagueAidMax, allied(state).length) : 0;
  if (!heroes.length) return <p>성에 있는 영웅이 없습니다.</p>;
  return (
    <>
      <p>함께 갈 영웅을 고르세요({picked.length}/{max}명{boss.minHeroes > 1 && `, ${boss.minHeroes}명 필요`}). 저마다 자기 성의 병력을 한도까지 이끌고 같은 때에 도착합니다.</p>
      <button onClick={() => setIds(heroes.slice(0, max).map(h => h.id))}>강한 영웅부터 모두 고르기</button>
      <ul className="choices rally">
        {heroes.map(h => {
          const m = marches.find(m => m.heroId === h.id), on = !!m;
          return <li key={h.id}><button className={`g${h.grade}`} aria-pressed={on} disabled={!on && picked.length >= max} onClick={() => toggle(h)}><img src={face(h)} alt="" /><span><b>{h.name} Lv.{h.level}</b><small>{state.cities[h.cityId!]!.name} · {m ? `병력 ${num(headcount(m.troops))}/` : '한도 '}{num(troopCap(state, CONTENT, h))}명</small></span><b>{on ? '✓' : ''}</b></button></li>;
        })}
      </ul>
      {!block && <><p>⏱ {duration(Math.max(...marches.map(m => marchTime(state, CONTENT, m))))} · 예상 <Verdict chance={winChance(state, CONTENT, marches)} /><Sky state={state} m={marches} />{aid > 0 && <small> · 연합한 성 {aid}곳이 병력을 보탭니다</small>}</p><Versus state={state} m={marches} /></>}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command({ type: 'rally', marches }); if (r.ok) onDone(); else setError(r.reason); }}>연합 사냥 떠나기</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Send({ state, game, toId, first, onDone }: { state: GameState; game: Game; toId: string; first: string | null; onDone: () => void }) {
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && h.cityId !== null && h.cityId !== toId);
  const [heroId, setHeroId] = useState(first ?? '');
  const [picked, setPicked] = useState<Amounts | null>(null);
  const [error, setError] = useState('');
  const hero = heroes.find(h => h.id === heroId) ?? heroes[0];
  if (!hero) return <p>보낼 수 있는 영웅이 없습니다. 출정에는 영웅 한 명이 필요합니다.</p>;
  const from = state.cities[hero.cityId!]!, cap = troopCap(state, CONTENT, hero);
  const troops = picked ?? fill(from.troops, cap);
  const m: March = { type: 'march', fromCityId: from.id, toId, heroId: hero.id, troops };
  const block = marchBlock(state, CONTENT, state.playerFactionId, m);
  const mine = ownerOf(state, toId) === state.playerFactionId;
  const chance = block || mine ? null : winChance(state, CONTENT, m);
  return (
    <>
      <ul className="heroes">
        {heroes.map(h => <Hero key={h.id} state={state} hero={h}><button aria-pressed={h === hero} onClick={() => { setHeroId(h.id); setPicked(null); }}>{h === hero ? '선택됨' : '선택'}</button></Hero>)}
      </ul>
      <p>{from.name}에서 출발 · 병력 {num(headcount(troops))}/{num(cap)}명</p>
      {CONTENT.units.filter(u => from.troops[u.id]).map(u => <Amount key={u.id} label={`${u.icon} ${u.name}`} value={troops[u.id] ?? 0} max={from.troops[u.id] ?? 0} onChange={n => { setHeroId(hero.id); setPicked({ ...troops, [u.id]: n }); }} />)}
      {!block && <p>⏱ {duration(marchTime(state, CONTENT, m))}{chance !== null && <> · 예상 <Verdict chance={chance} /><Sky state={state} m={[m]} /></>}</p>}
      {chance !== null && <Versus state={state} m={m} />}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command(m); if (r.ok) onDone(); else setError(r.reason); }}>{mine ? '병력 옮기기' : '출정하기'}</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Battle({ state, r }: { state: GameState; r: Report }) {
  const field = !r.defend && !!r.rival && r.title === r.rival.name, city = !field && !r.defend && r.placeId in state.cities, prey = monster(state, CONTENT, r.placeId);
  const enemy = (t: Amounts) => prey ? (t[prey.id] ? `${prey.name}${prey.count > 1 ? ` ${t[prey.id]}마리` : ''}` : '없음') : troopText(t);
  const rounds: [number, number][] = [[headcount(r.sent), headcount(r.enemy)], ...r.rounds];
  const most = Math.max(1, ...rounds[0]!);
  return (
    <>
      <p><b className={r.won ? 'ready' : 'short'}>{r.defend ? r.won ? '성을 지켜 냈습니다.' : '성을 지키지 못해 자원을 빼앗겼습니다. 성은 그대로 우리 것입니다.' : r.won ? field ? '들판의 싸움에서 이겼습니다. 부대는 돌아옵니다.' : prey ? '사냥에 성공했습니다. 부대는 돌아옵니다.' : city ? '승리. 성을 차지했습니다.' : '승리. 이곳을 차지했습니다. 부대는 돌아옵니다.' : '패배. 살아남은 병력이 돌아옵니다.'}</b></p>
      <table>
        <thead><tr><th>병력</th><th>싸우기 전</th><th>남은 병력</th></tr></thead>
        <tbody>
          <tr><th>우리</th><td>{troopText(r.sent)}</td><td>{troopText(r.left)}</td></tr>
          <tr><th>상대</th><td>{enemy(r.enemy)}</td><td>{enemy(r.enemyLeft)}</td></tr>
        </tbody>
      </table>
      <ol className="rounds" aria-label="라운드마다 남은 병력. 왼쪽이 우리, 오른쪽이 상대">
        {rounds.map(([a, d], i) => <li key={i}><span>{a}</span><i style={{ width: `${a / most * 100}%` }} /><i style={{ width: `${d / most * 100}%` }} /><span>{d}</span></li>)}
      </ol>
      {!r.won && !r.defend && <p>상대에게 남은 체력: {r.health}%</p>}
      {(prey || field) && r.won && <><p>전리품: {amountText(r.loot)}</p><ul className="items">{r.items.map(x => <ItemCard key={x.id} item={x} />)}</ul></>}
      {r.defend && !r.won && <p>빼앗긴 자원: {amountText(r.loot)}</p>}
      <p>{r.heroName || '지키는 영웅이 없었습니다.'}{r.heroName && ` 경험치 +${num(r.xp)}`}{r.levels > 0 && `, 레벨 ${r.levels} 상승. 이끌 수 있는 병력이 늘었습니다.`}</p>
      {r.won && city && <p>넘겨받은 자원: {amountText(r.loot)}</p>}
    </>
  );
}
