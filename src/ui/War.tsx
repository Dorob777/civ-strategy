/* 월드맵 화면: 성과 자원지와 몬스터, 외교, 행군, 전투 기록, 훈련. 규칙은 모두 core에 있다 */
import { useEffect, useState } from 'react';
import type { Game } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { josa } from '../content/lines.ts';
import { unitName, type Amounts, type MonsterDef } from '../core/content.ts';
import type { HeroState } from '../core/hero.ts';
import { realmLevel, realmState } from '../core/realm.ts';
import { allied, friendly, vassals, bounty, campOf, foeHome, garrison, headcount, isNight, lossRate, marchBlock, lordFace, marchTime, breed, monster, monsters as beasts, ownerOf, placeName, position, powers, preyAt, rallyBlock, realm, recallBlock, respawnIn, scenario, seen, siege, siteGone, siteKind, siteLeft, siteSeconds, sunPower, troopCap, armyRace, winChance, type FoeState, type GameState, type March, type Report, type SiteState } from '../core/sim.ts';
import { League, pleaText, Realm, Scout } from './Diplomacy.tsx';
import { Annals } from './Events.tsx';
import { face, Hall, Hero } from './Heroes.tsx';
import { HeroPage } from './HeroPage.tsx';
import { ItemCard } from './Items.tsx';
import { amountText, art, castleArt, duration, num, Pic, Sheet, troopText, Unit, Wall } from './parts.tsx';
import { Amount } from './Train.tsx';
import { heroDoing, heroSpot, World, type Point } from './World.tsx';

export function War({ state, game, busy, aim, cityId, fresh, onRead, onEnter, onScene }: { state: GameState; game: Game; busy: boolean; aim: { id: string } | null; cityId: string; fresh: boolean; onRead: () => void; onEnter: (cityId: string) => void; onScene: (r: Report) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<{ id: string; together: boolean } | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [heroId, setHeroId] = useState<string | null>(null);
  const [picked, setPicked] = useState<'hero' | string | null>(null); // 지도 위에 고를 것을 띄운 영웅이나 성이나 몬스터나 적 부대
  const [sheet, setSheet] = useState<'find' | 'news' | 'league' | 'heroes' | null>(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(false); // 고른 영웅의 전체 화면. 영웅 목록 위에 뜬다
  const me = state.playerFactionId;
  const spot = (id: string) => position(state, CONTENT, id);
  const [focus, setFocus] = useState<Point & { n: number }>(() => ({ ...spot(cityId), n: 0 }));
  const look = (p: Point) => setFocus(f => ({ ...p, n: f.n + 1 }));
  const armies = Object.values(state.armies).filter(a => a.ownerId === me);
  const scouts = Object.entries(state.scouts).filter(([, x]) => x.back > state.tick);
  const tasks = Object.values(state.pleas).filter(p => p.state === 'taken');
  const reports = state.reports.filter(r => r.ownerId === me);
  const city = open ? state.cities[open] : undefined, site = open && state.sites[open] && !siteGone(state.sites[open]) ? state.sites[open] : undefined, other = open ? realm(state, CONTENT, open) : undefined, prey = open ? monster(state, CONTENT, open) : undefined, foe = open ? state.foes[open] : undefined;
  const hero = heroId ? state.heroes[heroId] : undefined, castle = picked && state.cities[picked]?.ownerId === me ? state.cities[picked] : undefined;
  const exists = (id: string) => !!(state.cities[id] || (state.sites[id] && !siteGone(state.sites[id])) || state.foes[id] || monster(state, CONTENT, id) || realm(state, CONTENT, id));
  const enemy = picked && picked !== 'hero' && ownerOf(state, picked) !== me && exists(picked) ? picked : null, stop = enemy && attackBlock(state, enemy);
  const attack = (id: string, together = false) => { pick(null); setTarget({ id, together }); };
  const done = () => { setTarget(null); setOpen(null); };
  const pick = (id: string | null) => { setError(''); setPicked(id); };
  const close = () => { setSheet(null); setOpen(null); };
  const touch = (id: string) => { if (state.sites[id] && ownerOf(state, id) === me) { pick(null); setOpen(id); } else { pick(picked === id ? null : id); look(spot(id)); } };
  // 적이 오는 곳을 보여 준다
  useEffect(() => { if (aim && exists(aim.id)) { look(spot(aim.id)); if (state.sites[aim.id]) setOpen(aim.id); else pick(aim.id); } }, [aim]);
  const blocked = hero && recallBlock(state, hero.id);
  const bubble = castle ? {
    at: spot(castle.id), content: <><small>🧱 {siege(state, CONTENT, castle.id).left}/{siege(state, CONTENT, castle.id).max}{siege(state, CONTENT, castle.id).shield > 0 && ` · 🛡️ ${duration(siege(state, CONTENT, castle.id).shield)}`}</small><button className="primary" onClick={() => onEnter(castle.id)}>🚪 들어가기</button>
      {Object.values(state.heroes).some(h => h.ownerId === me && h.cityId !== null && h.cityId !== castle.id) && <button onClick={() => attack(castle.id)}>병력 보내기</button>}</>,
  } : picked === 'hero' && hero ? {
    at: heroSpot(state, hero), content: <><button className="primary" onClick={() => { pick(null); setDetail(true); }}>상태 보기</button>
      {hero.cityId === null && <button disabled={!!blocked} onClick={() => { const r = game.command({ type: 'recall', heroId: hero.id }); if (r.ok) pick(null); else setError(r.reason); }}>{blocked ? '돌아오는 중' : '회군하기'}</button>}{campOf(state, hero.id) && <small>다른 곳을 누르면 이어서 보낼 수 있습니다</small>}{error && <small className="short" role="status">{error}</small>}</>,
  } : enemy ? {
    at: spot(enemy), content: <><b>{placeName(state, CONTENT, enemy)}</b><div className="pick"><button className="primary" disabled={!!stop} onClick={() => attack(enemy)}>공격</button><button className="primary" disabled={!!stop} onClick={() => attack(enemy, true)}>연합공격</button></div>
      {stop && <small className="short">{stop}</small>}{!seen(state, CONTENT, enemy) && <Scout state={state} def={realm(state, CONTENT, enemy)!} game={game} />}<button onClick={() => { pick(null); setOpen(enemy); }}>정보 보기</button></>,
  } : null;

  return (
    <>
      <World state={state} busy={busy} focus={focus} heroId={heroId} bubble={bubble} onClear={() => pick(null)}
        onOpen={touch}
        onHero={h => { setHeroId(h.id); pick('hero'); }}
        tools={<>
          <button className="home" onClick={() => onEnter(cityId)}><span aria-hidden="true">🏰</span>성</button>
          <button aria-label="영웅" onClick={() => setSheet('heroes')}><img src="hero-icon.webp" alt="" /></button>
          <button aria-label="찾아가기" onClick={() => setSheet('find')}>🔍</button>
          <button aria-label={`행군과 전투 기록${fresh ? ', 새 소식 있음' : ''}`} className={fresh ? 'fresh' : ''} onClick={() => { onRead(); setSheet('news'); }}>📜</button>
          <button aria-label="동맹과 연합" onClick={() => setSheet('league')}>🤝</button>
        </>} />

      {sheet === 'news' && (
        <Sheet title="소식" onClose={close}>
          {tasks.length > 0 && <section className="queue">
            <h3>맡은 부탁</h3>
            <ul>{tasks.map(p => <li key={p.id}><span>{placeName(state, CONTENT, p.realmId)}<small>{pleaText(state, p)} · {duration(p.until - state.tick)} 남음</small></span><button onClick={() => { close(); pick(p.targetId); look(spot(p.targetId)); }}>찾아가기</button></li>)}</ul>
          </section>}
          <section className="queue">
            <h3>행군</h3>
            {!armies.length && !scouts.length && <p>지도의 성, 숲, 광산, 몬스터를 눌러 출정하세요. 앱을 꺼 두어도 행군과 전투는 그대로 진행됩니다.</p>}
            <ul>
              {scouts.map(([id, x]) => <li key={id}><span>🔭 정찰병 {x.at > state.tick ? '→' : '←'} {placeName(state, CONTENT, id)}<small>{x.at > state.tick ? `${duration(x.at - state.tick)} 남음` : `확인하고 돌아오는 중 · ${duration(x.back - state.tick)} 남음`}</small></span><button onClick={() => { close(); setOpen(id); }}>보기</button></li>)}
              {armies.map(a => {
                if (a.camped) return <li key={a.id}><span>{heroDoing(state, state.heroes[a.heroId]!)} · {state.heroes[a.heroId]!.name}<small>{troopText(a.troops, armyRace(state, a))}</small></span></li>;
                const total = a.arriveAt - a.departAt, left = Math.max(0, a.arriveAt - state.tick);
                return (
                  <li key={a.id}>
                    <span>{state.heroes[a.heroId]!.name} → {placeName(state, CONTENT, a.toId)}<small>{troopText(a.troops, armyRace(state, a))} · {left ? `${duration(left)} 남음` : '도착'}{a.fightAt > a.arriveAt && ` · 연합이 모이는 ${duration(a.fightAt - state.tick)} 뒤에 공격`}{headcount(a.loot) > 0 && ` · 약탈품: ${amountText(a.loot)}`}</small></span>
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
            <ul>{state.world.news.map((n, i) => <li key={i}><span>{n.kind === 'take' ? '⚔️' : n.kind === 'raid' ? '🔥' : n.kind === 'pact' ? '🤝' : '🏹'} {placeName(state, CONTENT, n.a)}{n.kind === 'pact' ? ' · ' : ' → '}{n.kind === 'hunt' ? breed(state, CONTENT, n.b)!.name : placeName(state, CONTENT, n.b)}{n.kind === 'take' ? ' 점령' : n.kind === 'raid' ? ' 약탈' : n.kind === 'pact' ? ' 동맹' : ' 사냥'}<small>{duration(state.tick - n.tick)} 전</small></span></li>)}</ul>
            <p><small>한국시간 밤 {CONTENT.rules.restFrom - 12}시부터 아침 {CONTENT.rules.restTo}시까지는 다른 성들이 공격, 동맹, 사냥을 하지 않습니다.</small></p>
          </section>
          <Annals state={state} />
        </Sheet>
      )}
      {sheet === 'league' && <Sheet title="동맹과 연합" onClose={close}><League state={state} game={game} /></Sheet>}
      {sheet === 'find' && <Sheet title="찾아가기" onClose={close}><Find state={state} onGo={id => { close(); pick(null); look(spot(id)); }} /></Sheet>}
      {sheet === 'heroes' && <Sheet title="내 영웅" onClose={close}><Hall state={state} onPick={h => { setHeroId(h.id); setDetail(true); }} /></Sheet>}
      {detail && hero && <HeroPage key={hero.id} state={state} hero={hero} game={game} onClose={() => setDetail(false)} onFind={() => { setDetail(false); close(); pick('hero'); look(heroSpot(state, hero)); }} />}

      {site && !target && (
        <Sheet title={placeName(state, CONTENT, site.id)} onClose={() => setOpen(null)}>
          <Site state={state} site={site} game={game} onGo={() => attack(site.id)} />
        </Sheet>
      )}
      {city && !target && (
        <Sheet title={city.name} onClose={() => setOpen(null)}>
          <p>수비군: {troopText(city.troops, city.raceId)}</p>
          <Wall state={state} id={city.id} />
          <button className="primary" disabled={siege(state, CONTENT, city.id).shield > 0} onClick={() => attack(city.id)}>이곳으로 출정</button>
        </Sheet>
      )}
      {other && !target && <Sheet title={placeName(state, CONTENT, other.id)} onClose={() => setOpen(null)}><Realm key={other.id} state={state} def={other} game={game} onGo={() => attack(other.id)} /></Sheet>}
      {prey && !target && <Sheet title={prey.name} onClose={() => setOpen(null)}><Monster state={state} m={prey} onGo={() => attack(prey.id)} /></Sheet>}
      {foe && !target && <Sheet title={foe.name} onClose={() => setOpen(null)}><Foe state={state} foe={foe} onGo={() => attack(foe.id)} /></Sheet>}
      {target && exists(target.id) && (
        <Sheet title={`${ownerOf(state, target.id) !== me ? '출정' : state.sites[target.id] ? '주둔' : '이동'}: ${placeName(state, CONTENT, target.id)}`} onClose={done}>
          {ownerOf(state, target.id) !== me && <div className="pick" role="group" aria-label="공격 방법">{[false, true].map(x => <button key={String(x)} aria-pressed={target.together === x} onClick={() => setTarget({ ...target, together: x })}>{x ? '연합공격' : '공격'}</button>)}</div>}
          {target.together ? <Rally state={state} game={game} toId={target.id} first={heroId} onDone={done} /> : <Send state={state} game={game} toId={target.id} first={heroId} onDone={done} />}
        </Sheet>
      )}
      {report && <Sheet title={`${report.title} 전투`} onClose={() => setReport(null)}>{report.rounds.length > 0 && <button className="primary" onClick={() => { setReport(null); onScene(report); }}>전투 장면 보기</button>}<Battle state={state} r={report} /></Sheet>}
    </>
  );
}

/** 누구를 보내도 지금은 공격할 수 없는 이유 */
function attackBlock(state: GameState, id: string): string | null {
  const prey = monster(state, CONTENT, id), foe = state.foes[id];
  if (prey) return respawnIn(state, id) ? `${duration(respawnIn(state, id))} 뒤에 다시 나타납니다` : null;
  if (state.sites[id]) return null;
  if (foe?.goneAt != null) return '이미 들판을 떠났습니다';
  if (friendly(state, foe?.realmId ?? id)) return realmState(state, foe?.realmId ?? id).vassal ? '내 속국입니다' : '동맹입니다';
  const { shield } = foe ? { shield: 0 } : siege(state, CONTENT, id);
  return shield ? `🛡️ 보호막 ${duration(shield)}` : null;
}

function Monster({ state, m, onGo }: { state: GameState; m: MonsterDef; onGo: () => void }) {
  const left = respawnIn(state, m.id);
  return (
    <>
      <div className="realm"><Pic src={`${m.art}.webp`} /><p>{m.boss > 0 && <><b className="boss-title">{CONTENT.bossTitles[m.boss - 1]}</b> <small>{m.boss}/{CONTENT.bossTitles.length}단계</small><br /></>}Lv.{m.level}{m.count > 1 && ` · ${m.count}마리`}<br /><small>공격 {num(m.attack * m.count)} · 체력 {num(m.hp * m.count)}</small></p></div>
      <p>전리품: 금화 약 {num(m.gold)}, 장비 {m.drops}개, 자재 {m.boss > 0 && '두 가지 '}약 {num(m.spoils)}{m.boss > 0 && '씩'}{m.relic > 0 && <b className="g6 grade"> · 유물 {m.relic}%</b>}</p>
      <p>경험치 {num(m.xp)}{m.boss > 0 && ' (함께 간 영웅마다)'} · 쓰러뜨리면 {duration(m.respawn)} 뒤에 {m.boss ? '다른 곳에' : '다른 곳에 다른 레벨로'} 나타납니다.</p>
      {m.boss > 0 && <p><small>여러 성의 영웅들이 함께 사냥할 수 있습니다{m.minHeroes > 1 && `. 영웅 ${m.minHeroes}명이 모여야 도전할 수 있고, 연합한 성은 돕지 못합니다`}. 지면 보스는 체력을 모두 회복합니다.</small></p>}
      <button className="primary" disabled={left > 0} onClick={onGo}>{left > 0 ? `${duration(left)} 뒤에 다시 나타납니다` : '사냥하러 가기'}</button>
    </>
  );
}

/** 들판을 지나는 다른 성의 영웅 */
function Foe({ state, foe, onGo }: { state: GameState; foe: FoeState; onGo: () => void }) {
  const def = foeHome(state, CONTENT, foe), left = foe.arriveAt - state.tick, raid = state.cities[foe.toId]?.ownerId === state.playerFactionId, ally = friendly(state, foe.realmId), gain = bounty(state, CONTENT, foe);
  return (
    <>
      <div className="realm"><Pic src={face({ raceId: def.raceId, sex: foe.sex, face: lordFace(CONTENT, def.id) })} /><p>{CONTENT.races.find(r => r.id === def.raceId)!.name} {CONTENT.classes.find(c => c.id === foe.classId)!.name} Lv.{foe.level}<br /><small>{placeName(state, CONTENT, def.id)}의 부대 · {troopText(foe.troops, def.raceId)}</small></p></div>
      {foe.goneAt !== null ? <p>들판을 떠났습니다.</p> : raid ? <p className="short">{josa(`${state.cities[foe.toId]!.name}을(를)`)} 공격하러 오고 있습니다. {duration(left)} 뒤에 도착합니다. 막지 못하면 그 성의 자원 {CONTENT.rules.raidLoss}%를 빼앗기고 내구도가 {CONTENT.rules.wallHit} 깎입니다.</p> : <p>{josa(`${placeName(state, CONTENT, foe.toId)}(으)로`)} 가고 있습니다. {duration(left)} 뒤에 도착하면 들판에서 사라집니다.</p>}
      <p>이기면: 금화 약 {num(gain.gold)}, 장비 {gain.drops}개, 자재 약 {num(gain.spoils)}, 경험치 {num(gain.xp)}. 그 성의 수비군도 줄어들어 {duration(CONTENT.rules.realmHeal)}에 걸쳐 회복합니다.</p>
      <button className="primary" disabled={ally || foe.goneAt !== null} onClick={onGo}>{ally ? '우리 편의 부대입니다' : '들판에서 막아서기'}</button>
    </>
  );
}

/** 넓은 지도에서 갈 곳을 고른다. 처음 시작한 곳이 아니라 내 첫 성에서 가까운 순서다 */
function Find({ state, onGo }: { state: GameState; onGo: (id: string) => void }) {
  const mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId), home = position(state, CONTENT, mine[0]!.id);
  const far = (id: string) => { const p = position(state, CONTENT, id); return Math.hypot(p.x - home.x, p.y - home.y); };
  const foes = Object.values(state.foes).filter(f => f.goneAt === null), { realms } = scenario(state, CONTENT), monsters = beasts(state, CONTENT), near = <T extends { id: string }>(list: T[], n: number) => list.map(x => [far(x.id), x] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const row = (id: string, src: string, name: string, about: string) => <li key={id}><button onClick={() => onGo(id)}><Pic src={src} /><span><b>{name}</b><small>{about}</small></span></button></li>;
  const beast = (m: MonsterDef) => row(m.id, `${m.art}.webp`, m.name, `${m.boss ? `${CONTENT.bossTitles[m.boss - 1]} · ` : ''}Lv.${m.level} · ${respawnIn(state, m.id) ? `${duration(respawnIn(state, m.id))} 뒤에 나타남` : `거리 ${Math.round(far(m.id))}`}`);
  return (
    <>
      <h3>내 성</h3>
      <ul className="choices">{mine.map(c => row(c.id, castleArt(state, c.id), c.name, `병력 ${num(headcount(c.troops))}명`))}</ul>
      {allied(state).length > 0 && <><h3>동맹</h3><ul className="choices">{allied(state).map(id => { const r = realm(state, CONTENT, id)!; return row(id, castleArt(state, id), placeName(state, CONTENT, id), `친밀도 ${state.realms[id]!.favor} · Lv.${realmLevel(state, r)}`); })}</ul></>}
      {vassals(state).length > 0 && <><h3>속국</h3><ul className="choices">{vassals(state).map(id => { const r = realm(state, CONTENT, id)!; return row(id, castleArt(state, id), placeName(state, CONTENT, id), `Lv.${realmLevel(state, r)}`); })}</ul></>}
      {foes.length > 0 && <><h3>들판의 다른 영웅</h3><ul className="choices">{foes.map(f => row(f.id, face({ raceId: foeHome(state, CONTENT, f).raceId, sex: f.sex, face: lordFace(CONTENT, f.realmId) }), `${f.name} Lv.${f.level}`, `${placeName(state, CONTENT, f.realmId)}의 부대 ${num(headcount(f.troops))}명${ownerOf(state, f.toId) === state.playerFactionId ? ` · ${duration(f.arriveAt - state.tick)} 뒤 ${state.cities[f.toId]!.name} 공격` : ''}`))}</ul></>}
      <h3>보스(단계마다 가장 가까운 곳)</h3>
      <ul className="choices">{CONTENT.bossTitles.map((_, i) => near(monsters.filter(m => m.boss === i + 1), 1)[0]).map(m => m && beast(m))}</ul>
      <h3>가까운 숲과 광산</h3>
      <ul className="choices">{near(Object.values(state.sites).filter(x => !siteGone(x)), 8).map(x => row(x.id, art(siteKind(state, CONTENT, x.id).id, '', ''), placeName(state, CONTENT, x.id), `Lv.${x.level} · 매장량 ${num(siteLeft(state, CONTENT, x))} · ${x.cityId ? '내 것' : `거리 ${Math.round(far(x.id))}`}`))}</ul>
      <h3>가까운 몬스터</h3>
      <ul className="choices">{near(monsters.filter(m => !m.boss && !respawnIn(state, m.id)), 8).map(beast)}</ul>
      <h3>가까운 성</h3>
      <ul className="choices">{near(realms.filter(r => !state.cities[r.id]), 8).map(r => row(r.id, castleArt(state, r.id), placeName(state, CONTENT, r.id), `${CONTENT.races.find(x => x.id === r.raceId)!.name} · Lv.${realmLevel(state, r)}`))}</ul>
    </>
  );
}

/** 숲이나 광산 한 곳: 레벨, 매장량, 분당 생산과 지키는 몬스터 */
function Site({ state, site, game, onGo }: { state: GameState; site: SiteState; game: Game; onGo: () => void }) {
  const kind = siteKind(state, CONTENT, site.id), { perMinute, reserve } = kind.levels[site.level - 1]!, resource = CONTENT.resources.find(r => r.id === kind.resourceId)!, left = siteLeft(state, CONTENT, site);
  const city = site.cityId ? state.cities[site.cityId]! : null, prey = preyAt(state, CONTENT, site.id)!, guards = garrison(state, CONTENT, site.id);
  return (
    <>
      <div className="realm"><Pic src={art(kind.id, '', '')} /><p><b>{kind.name} Lv.{site.level}</b>{city && <b className="can"> 내 것</b>}<br />매장량 {num(left)}{left < reserve && ` / ${num(reserve)}`}<br />{resource.icon} {resource.name} 1분에 {num(perMinute)}<br /><small>{city ? `${duration(site.until! - state.tick)} 뒤에 모두 캡니다` : `모두 캐는 데 ${duration(siteSeconds(kind, site.level, site.left))}`}</small></p></div>
      {city && <progress max={reserve} value={left} aria-label="남은 매장량" />}
      <p><small>{city ? `${city.name}이 받습니다. 창고가 가득 차도 매장량은 줄어듭니다.` : '차지하면 출정한 성이 저절로 캡니다.'} 모두 캐면 사라지고, 얼마 뒤 월드맵의 다른 곳에 새로 생깁니다.{kind.find && ` ${CONTENT.resources.find(r => r.id === kind.find!.resourceId)!.name}도 한 시간에 ${kind.find.base + kind.find.perLevel * (site.level - 1)}개쯤 나옵니다.`}</small></p>
      {city && <>
        <h3>지키는 부대</h3>
        {guards.length ? <ul className="choices">{guards.map(a => <li key={a.id}><p><b>{state.heroes[a.heroId]!.name} Lv.{state.heroes[a.heroId]!.level}</b><br /><small>{troopText(a.troops, armyRace(state, a))}</small></p><button onClick={() => game.command({ type: 'recall', heroId: a.heroId })}>회군하기</button></li>)}</ul> : <p>없습니다. 적이 오면 싸우지 못하고 빼앗깁니다.</p>}
        <button className="primary" onClick={onGo}>부대 주둔시키기</button>
      </>}
      {!city && <>
        <h3>지키는 몬스터</h3>
        <div className="realm"><Pic src={`${prey.art}.webp`} /><p><b>{prey.name}</b> Lv.{prey.level}{prey.count > 1 && ` · ${prey.count}마리`}<br /><small>공격 {num(prey.attack * prey.count)} · 체력 {num(prey.hp * prey.count)}</small></p></div>
        <button className="primary" onClick={onGo}>차지하러 가기</button>
      </>}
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
/** 승산. 정찰하지 않은 성이면 모른다 */
const Verdict = ({ chance }: { chance: number | null }) => chance === null ? <b>알 수 없음</b> : <b className={chance >= 0.8 ? 'ready' : chance < 0.3 ? 'short' : ''}>{chance >= 0.8 ? '유리' : chance < 0.3 ? '위험' : '접전'}</b>;
/** 도착할 때의 낮밤과 그때 더 강한 쪽 */
function Sky({ state, m }: { state: GameState; m: March[] }) {
  const at = state.tick + Math.max(...m.map(m => marchTime(state, CONTENT, m))), to = m[0]!.toId, foe = state.foes[to];
  const theirs = (foe ? foeHome(state, CONTENT, foe) : realm(state, CONTENT, to))?.raceId ?? state.cities[to]?.raceId ?? '', power = (raceId: string) => raceId ? sunPower(state, CONTENT, raceId, at) : 0;
  return <small> · 도착하면 {isNight(state, CONTENT, at) ? '🌙 밤' : '☀️ 낮'}{[['우리', state.cities[m[0]!.fromCityId]!.raceId], ['상대', theirs]].map(([who, id]) => power(id!) > 0 && ` · ${who} 공격·방어 +${power(id!)}%`)}</small>;
}
/** 이겼을 때 잃을 병력 */
const Toll = ({ state, m }: { state: GameState; m: March | March[] }) => !seen(state, CONTENT, [m].flat()[0]!.toId) ? <p className="short">🔭 아직 정찰하지 않아 상대의 병력과 승산을 알 수 없습니다.</p> : <p><small>이기면 병력의 약 {Math.round(lossRate(state, CONTENT, m) * 100)}%를 잃고, 지면 영웅만 돌아옵니다.</small></p>;
function Versus({ state, m }: { state: GameState; m: March | March[] }) {
  const [ours, theirs] = powers(state, CONTENT, m), known = seen(state, CONTENT, [m].flat()[0]!.toId);
  return (
    <table>
      <thead><tr><th>전투력</th><th>병력</th><th>영웅의 힘</th><th>합계</th><th>상대</th></tr></thead>
      <tbody>{([['attack', '공격'], ['defense', '방어']] as const).map(([k, name]) => <tr key={k}><th>{name}</th><td>{num(ours.base[k])}</td><td>+{num(ours[k] - ours.base[k])}{ours.base[k] > 0 && <small> (+{Math.round((ours[k] / ours.base[k] - 1) * 100)}%)</small>}</td><td><b>{num(ours[k])}</b></td><td>{known ? num(theirs[k]) : '?'}</td></tr>)}</tbody>
    </table>
  );
}

/** 함께 공격할 영웅을 고른다. 들판의 영웅은 이끌던 부대 그대로 가고, 성의 영웅은 데려갈 병력도 고른다 */
function Rally({ state, game, toId, first, onDone }: { state: GameState; game: Game; toId: string; first: string | null; onDone: () => void }) {
  const [ids, setIds] = useState<string[]>(first ? [first] : []);
  const [picks, setPicks] = useState<Record<string, Amounts>>({});
  const [error, setError] = useState('');
  const boss = preyAt(state, CONTENT, toId), least = Math.max(2, boss?.minHeroes ?? 0);
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && (h.cityId !== null || campOf(state, h.id))).sort((a, b) => Number(b.id === first) - Number(a.id === first) || b.level - a.level || b.grade - a.grade);
  const chosen = heroes.filter(h => ids.includes(h.id)), left: Record<string, Amounts> = {}, room: Record<string, Amounts> = {};
  const marches = chosen.map((h): March => {
    const camp = campOf(state, h.id);
    if (camp) return { type: 'march', fromCityId: camp.homeId, toId, heroId: h.id, troops: camp.troops };
    // 같은 성의 병력은 먼저 고른 영웅부터 나눠 데려간다
    const have = left[h.cityId!] ??= { ...state.cities[h.cityId!]!.troops }, mine = picks[h.id], max = room[h.id] = { ...have };
    const troops = mine ? Object.fromEntries(Object.entries(mine).map(([id, n]) => [id, Math.min(n, max[id] ?? 0)])) : fill(have, troopCap(state, CONTENT, h));
    for (const [id, n] of Object.entries(troops)) have[id] = (have[id] ?? 0) - n;
    return { type: 'march', fromCityId: h.cityId!, toId, heroId: h.id, troops };
  });
  const block = marches.length < least ? `함께 갈 영웅을 ${least}명 이상 골라 주세요` : rallyBlock(state, CONTENT, state.playerFactionId, marches);
  const max = CONTENT.rules.rallyMax, toggle = (h: HeroState) => { setError(''); setIds(x => x.includes(h.id) ? x.filter(id => id !== h.id) : [...x, h.id]); };
  const aid = boss?.boss && boss.minHeroes < 2 && state.league ? Math.min(CONTENT.rules.leagueAidMax, allied(state).length) : 0, help = state.foes[toId] || (boss?.minHeroes ?? 0) > 1 ? 0 : Math.min(CONTENT.rules.vassalAidMax, vassals(state).length);
  if (heroes.length < 2) return <p>연합공격에는 성이나 들판에서 쉬고 있는 영웅이 두 명 이상 필요합니다.</p>;
  return (
    <>
      <p>함께 갈 영웅을 고르세요({chosen.length}/{max}명). 저마다 바로 떠나 목표 앞에서 기다리고, 가장 늦는 영웅이 도착하면 함께 공격합니다.</p>
      <button onClick={() => setIds(heroes.slice(0, max).map(h => h.id))}>모두 고르기</button>
      <ul className="choices rally">
        {heroes.map(h => {
          const m = marches.find(m => m.heroId === h.id), on = !!m, cap = troopCap(state, CONTENT, h), have = room[h.id];
          return (
            <li key={h.id}>
              <button className={`g${h.grade}`} aria-pressed={on} disabled={!on && chosen.length >= max} onClick={() => toggle(h)}><img src={face(h)} alt="" /><span><b>{h.name} Lv.{h.level}</b><small>{h.cityId === null ? '들판에서 대기 중' : state.cities[h.cityId]!.name} · {m ? `병력 ${num(headcount(m.troops))}/` : h.cityId === null ? `병력 ${num(headcount(campOf(state, h.id)!.troops))}/` : '한도 '}{num(cap)}명{m && headcount(m.troops) > 0 && ` · ⏱ ${duration(marchTime(state, CONTENT, m))}`}</small></span><b>{on ? '✓' : ''}</b></button>
              {m && have && CONTENT.units.filter(u => have[u.id]).map(u => <Amount key={u.id} pic={<Unit id={u.id} race={state.cities[m.fromCityId]!.raceId} />} label={unitName(CONTENT, state.cities[m.fromCityId]!.raceId, u.id)} value={m.troops[u.id] ?? 0} max={have[u.id]!} onChange={n => setPicks(p => ({ ...p, [h.id]: { ...m.troops, [u.id]: n } }))} />)}
            </li>
          );
        })}
      </ul>
      {!block && <><p>⏱ {duration(Math.max(...marches.map(m => marchTime(state, CONTENT, m))))} 뒤 공격 · 예상 <Verdict chance={seen(state, CONTENT, toId) ? winChance(state, CONTENT, marches) : null} /><Sky state={state} m={marches} />{aid > 0 && <small> · 연합한 성 {aid}곳이 병력을 보탭니다</small>}{help > 0 && <small> · 속국 {help}곳이 병력을 보탭니다</small>}</p><Versus state={state} m={marches} /><Toll state={state} m={marches} /></>}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command({ type: 'rally', marches }); if (r.ok) onDone(); else setError(r.reason); }}>연합공격 떠나기</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Send({ state, game, toId, first, onDone }: { state: GameState; game: Game; toId: string; first: string | null; onDone: () => void }) {
  const heroes = Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId && (campOf(state, h.id)?.homeId ?? h.cityId ?? toId) !== toId);
  const [heroId, setHeroId] = useState(first ?? '');
  const [picked, setPicked] = useState<Amounts | null>(null);
  const [error, setError] = useState('');
  const hero = heroes.find(h => h.id === heroId) ?? heroes[0];
  if (!hero) return <p>보낼 수 있는 영웅이 없습니다. 출정에는 영웅 한 명이 필요합니다.</p>;
  const camp = campOf(state, hero.id), from = state.cities[camp?.homeId ?? hero.cityId!]!, cap = troopCap(state, CONTENT, hero);
  const troops = camp ? camp.troops : picked ?? fill(from.troops, cap);
  const m: March = { type: 'march', fromCityId: from.id, toId, heroId: hero.id, troops };
  const block = marchBlock(state, CONTENT, state.playerFactionId, m);
  const mine = ownerOf(state, toId) === state.playerFactionId;
  const fighting = !block && !mine;
  return (
    <>
      <ul className="heroes">
        {heroes.map(h => <Hero key={h.id} state={state} hero={h}><button aria-pressed={h === hero} onClick={() => { setHeroId(h.id); setPicked(null); }}>{h === hero ? '선택됨' : '선택'}</button></Hero>)}
      </ul>
      <p>{camp ? '들판의 부대가 모두 함께 움직입니다' : `${from.name}에서 출발`} · 병력 {num(headcount(troops))}/{num(cap)}명</p>
      {!camp && CONTENT.units.filter(u => from.troops[u.id]).map(u => <Amount key={u.id} pic={<Unit id={u.id} race={from.raceId} />} label={unitName(CONTENT, from.raceId, u.id)} value={troops[u.id] ?? 0} max={from.troops[u.id] ?? 0} onChange={n => { setHeroId(hero.id); setPicked({ ...troops, [u.id]: n }); }} />)}
      {!block && <p>⏱ {duration(marchTime(state, CONTENT, m))}{fighting && <> · 예상 <Verdict chance={seen(state, CONTENT, toId) ? winChance(state, CONTENT, m) : null} /><Sky state={state} m={[m]} /></>}</p>}
      {fighting && <><Versus state={state} m={m} /><Toll state={state} m={m} /></>}
      <button className="primary" disabled={!!block} onClick={() => { const r = game.command(m); if (r.ok) onDone(); else setError(r.reason); }}>{mine ? state.sites[toId] ? '주둔하러 가기' : '병력 옮기기' : '공격하러 가기'}</button>
      {(error || block) && <p className="short" role="status">{error || block}</p>}
    </>
  );
}

function Battle({ state, r }: { state: GameState; r: Report }) {
  const post = !!r.rival && !!state.sites[r.placeId]; // 내 숲이나 광산을 지키는 싸움
  const field = !r.defend && !!r.rival && r.title === r.rival.name, fell = r.wall?.left === 0, prey = breed(state, CONTENT, Object.keys(r.enemy)[0] ?? '');
  const enemy = (t: Amounts) => prey ? (t[prey.id] ? `${prey.name}${prey.count > 1 ? ` ${t[prey.id]}마리` : ''}` : '없음') : troopText(t, r.rival?.raceId ?? realm(state, CONTENT, r.placeId)?.raceId ?? 'human');
  const rounds: [number, number][] = [[headcount(r.sent), headcount(r.enemy)], ...r.rounds];
  const most = Math.max(1, ...rounds[0]!);
  return (
    <>
      <p><b className={r.won ? 'ready' : 'short'}>{post ? r.won ? '빼앗으러 온 적을 물리쳤습니다. 부대는 그대로 지킵니다.' : r.defend ? '지키는 부대가 없어 이곳을 빼앗겼습니다.' : '지키던 부대가 져서 이곳을 빼앗겼습니다. 병력을 모두 잃고 영웅만 돌아옵니다.' : r.defend ? r.won ? '성을 지켜 냈습니다.' : fell ? '성이 함락됐습니다. 영웅들은 다른 성으로 물러났습니다.' : '성을 지키지 못해 자원을 빼앗겼습니다.' : r.won ? field ? '들판의 싸움에서 이겼습니다. 부대는 성으로 돌아옵니다.' : state.sites[r.placeId] ? '승리. 이곳을 차지해 캐기 시작했습니다. 부대는 성으로 돌아옵니다. 지키려면 이곳을 눌러 주둔시키세요.' : prey ? '사냥에 성공했습니다. 부대는 성으로 돌아옵니다.' : fell ? '성을 함락했습니다. 부대는 돌아가고 성은 비어 있습니다. 보호막이 있는 동안 병력을 보내세요.' : r.wall ? '승리. 약탈한 자원을 들고 돌아옵니다. 성에 도착하면 창고에 들어갑니다.' : '승리. 부대는 성으로 돌아옵니다.' : '패배. 병력을 모두 잃고 영웅만 돌아옵니다.'}</b></p>
      <table>
        <thead><tr><th>병력</th><th>싸우기 전</th><th>남은 병력</th></tr></thead>
        <tbody>
          <tr><th>우리</th><td>{troopText(r.sent, r.raceId ?? state.factions[r.ownerId]!.raceId)}</td><td>{troopText(r.left, r.raceId ?? state.factions[r.ownerId]!.raceId)}</td></tr>
          <tr><th>상대</th><td>{enemy(r.enemy)}</td><td>{enemy(r.enemyLeft)}</td></tr>
        </tbody>
      </table>
      <ol className="rounds" aria-label="라운드마다 남은 병력. 왼쪽이 우리, 오른쪽이 상대">
        {rounds.map(([a, d], i) => <li key={i}><span>{a}</span><i style={{ width: `${a / most * 100}%` }} /><i style={{ width: `${d / most * 100}%` }} /><span>{d}</span></li>)}
      </ol>
      {r.wounded > 0 && <p className="can">🏥 쓰러진 병사 가운데 {num(r.wounded)}명이 부상병으로 살아남아 병원으로 갔습니다.</p>}
      {!r.won && !r.defend && <p>상대에게 남은 체력: {r.health}%</p>}
      {(prey || field) && r.won && <><p>전리품: {amountText(r.loot)}</p><ul className="items">{r.items.map(x => <ItemCard key={x.id} item={x} />)}</ul></>}
      {r.defend && !r.won && !post && <p>빼앗긴 자원: {amountText(r.loot)}</p>}
      <p>{r.heroName || '지키는 영웅이 없었습니다.'}{r.heroName && ` 경험치 +${num(r.xp)}`}{r.levels > 0 && `, 레벨 ${r.levels} 상승. 이끌 수 있는 병력이 늘었습니다.`}</p>
      {r.wall && <p>🧱 {r.defend ? '우리' : '상대'} 성의 내구도: {num(r.wall.left)}/{num(r.wall.max)}</p>}
      {r.won && r.wall && <p>{fell ? '넘겨받은' : '약탈한'} 자원: {amountText(r.loot)}</p>}
    </>
  );
}
