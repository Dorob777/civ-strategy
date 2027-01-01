/* 전투 장면의 싸움. 승패는 이미 정해져 있고, 어떻게 싸웠는지를 작은 시뮬레이션으로 미리 돌려 적어 둔다. 양쪽이 저마다의 시계로 함께 움직인다(초안: 제미나이) */
export const STEP = 1 / 60, CLASH = 2.2, FINISH = 12.6, LAST = 16;
export type Deed = 'idle' | 'run' | 'step' | 'attack' | 'block' | 'dodge' | 'hurt' | 'roar' | 'fall';
export interface Fighter { side: 0 | 1; ranged: boolean; beast: boolean; size: number; reach: number; falls: number }
export interface Frame { x: number; z: number; deed: Deed; since: number; span: number; combo: boolean; foe: number; push: number }
export interface Blow { at: number; by: number; to: number; how: 'hit' | 'block' | 'dodge' | 'clash'; hard: number; last: boolean }
export interface Fight { frames: Frame[][]; blows: Blow[] }
export const contacts = (combo: boolean): number[] => combo ? [0.3, 0.58] : [0.42];

interface St {
  x: number; z: number; homeZ: number; meetX: number; runV: number;
  deed: Deed; since: number; span: number; combo: boolean; foe: number; push: number;
  vxPush: number; cd: number; met: boolean; wantRoar: boolean; finRoar: number;
  atkAt: number; hitIdx: number; prepIdx: number; drive: number; lead: number;
  hurtRun: number; burst: boolean; cntAt: number; sDir: number; zDir: number; justAtk: boolean;
  killFor: number; killAt: number; killStart: number; killSpan: number; isLast: boolean;
}

// 시드 기반 결정적 난수 생성기 (Math.random / Date 금지)
const makeRng = (seed: number) => {
  let a = ((Number.isInteger(seed) ? seed : Math.round(seed * 1e6)) | 0) ^ 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const clamp = (v: number, lo: number, hi: number) => v < lo ? lo : v > hi ? hi : v;
const toStep = (t: number) => Math.floor(t / STEP + 1e-6);
const limit = (f: Fighter) => f.ranged ? 2 : 2.1 + (f.beast && f.size > 2.5 ? 0.35 * f.size : 0);
const minSep = (a: Fighter, b: Fighter) => 0.55 + 0.12 * (a.size + b.size);
const effReach = (a: Fighter, b: Fighter) => Math.max(a.reach, minSep(a, b) + 0.18);

export function fight(seed: number, won: boolean, fighters: Fighter[]): Fight {
  const n = fighters.length, steps = Math.round(LAST / STEP);
  const frames: Frame[][] = Array.from({ length: n }, () => []);
  const blows: Blow[] = [];
  if (n === 0) return { frames, blows };

  const rand = makeRng(seed);
  const rng = (a: number, b: number) => a + rand() * (b - a);
  const sides: [number[], number[]] = [[], []];
  for (let i = 0; i < n; i++) {
    const f = fighters[i];
    if (f) sides[f.side].push(i);
  }

  const winSide: 0 | 1 = won ? 0 : 1, loseSide: 0 | 1 = won ? 1 : 0;
  const finishAt = FINISH + 1.7 * 0.42;
  const winners = sides[winSide], losers = sides[loseSide];
  // 피니시 공격자와 마지막 패배자 선정 (근접 생존자 우선, falls가 피니시 시각에 가장 가까운 패배자 우선)
  let finIdx = -1, finTarget = -1;
  for (const i of winners) {
    const f = fighters[i];
    if (!f) continue;
    if (f.falls > FINISH + 1.7 && (finIdx < 0 || (!f.ranged && fighters[finIdx]?.ranged))) finIdx = i;
  }
  if (finIdx < 0 && winners.length > 0) finIdx = winners[0] ?? -1;
  let bestDiff = Infinity;
  for (const i of losers) {
    const f = fighters[i];
    if (!f || f.falls < FINISH - 0.1) continue;
    const d = Math.abs(f.falls - finishAt);
    if (d < bestDiff) { bestDiff = d; finTarget = i; }
  }
  if (finTarget < 0 && losers.length > 0) {
    finTarget = losers.reduce((b, i) => (fighters[i]?.falls ?? -1) > (fighters[b]?.falls ?? -1) ? i : b, losers[0] ?? -1);
  }

  // 초기 배치: 양쪽 바깥(4m + size)에서 달려와 조우하도록 설정
  const st: St[] = [];
  for (let i = 0; i < n; i++) {
    const f = fighters[i]!;
    const dir = f.side === 0 ? 1 : -1;
    const own = sides[f.side], opp = sides[f.side === 0 ? 1 : 0];
    const rank = own.indexOf(i);
    const foe = opp.length > 0 ? (opp[rank % opp.length] ?? i) : i;
    const foeF = fighters[foe];
    const homeZ = own.length <= 1 ? 0.5 : 0.18 + 0.64 * (rank / (own.length - 1));
    const startX = -dir * (4 + f.size + rank * 0.35 + rng(0, 0.25));
    const meetX = -dir * (f.ranged ? (foeF?.ranged ? rng(1.3, 1.45) : rng(1.5, 1.7))
      : f.beast && f.size > 2.5 ? 1.05 + 0.22 * f.size + rng(0, 0.2)
      : 0.85 + rank * 0.22 + rng(0, 0.25));
    const dist = Math.abs(meetX - startX);
    const runV = Math.min(6.1, dist / rng(1.45, 1.72));
    const s: St = {
      x: startX, z: homeZ, homeZ, meetX, runV,
      deed: 'run', since: 0, span: dist / runV, combo: false, foe, push: dir * runV,
      vxPush: 0, cd: rng(0.05, 0.36), met: false, wantRoar: f.beast || rand() < 0.38,
      finRoar: finishAt + rng(0.98, 1.25), atkAt: -9, hitIdx: 0, prepIdx: 0, drive: 0, lead: 0.16,
      hurtRun: 0, burst: false, cntAt: Infinity, sDir: rand() < 0.5 ? 1 : -1, zDir: rand() < 0.5 ? 1 : -1,
      justAtk: false, killFor: -1, killAt: Infinity, killStart: Infinity, killSpan: 0.75, isLast: false,
    };
    st.push(s);
    frames[i]?.push({ x: s.x, z: s.z, deed: s.deed, since: 0, span: s.span, combo: false, foe, push: s.push });
  }

  const hits: [number, number] = [0, 0], totalBlows: [number, number] = [0, 0];
  const pairs = Math.max(1, Math.min(sides[0].length, sides[1].length));
  const decay = 5.5;

  // 넉백 적용: 3m 초과 대형 괴수는 밀리지 않고 상대를 더 멀리 밀어냄
  const applyPush = (victim: number, attacker: number, dist: number) => {
    const fv = fighters[victim], fa = fighters[attacker], sv = st[victim];
    if (!fv || !fa || !sv || fv.size > 3) return;
    const d = dist * (fa.size > 3 ? 1.4 : 1);
    sv.vxPush += (fv.side === 0 ? -1 : 1) * d * decay;
  };

  // 생존한 적 중 가장 가깝고 교전이 덜 몰린 상대 선택
  const pickFoe = (i: number): number => {
    const fi = fighters[i], si = st[i];
    if (!fi || !si) return 0;
    const opp = sides[fi.side === 0 ? 1 : 0];
    let best = si.foe, bestScore = Infinity;
    for (const j of opp) {
      const sj = st[j];
      if (!sj || sj.deed === 'fall') continue;
      let load = 0;
      for (let k = 0; k < n; k++) if (k !== i && st[k]?.deed !== 'fall' && st[k]?.foe === j) load++;
      const score = Math.abs(si.x - sj.x) + load * 1.1;
      if (score < bestScore) { bestScore = score; best = j; }
    }
    return best;
  };

  const startAttack = (i: number, t: number, span: number, combo: boolean, drive: number) => {
    const s = st[i];
    if (!s) return;
    s.deed = 'attack'; s.since = 0; s.span = span; s.combo = combo;
    s.atkAt = t; s.hitIdx = 0; s.prepIdx = 0; s.drive = drive;
    s.lead = rng(0.14, 0.18); s.cntAt = Infinity; s.justAtk = false; s.burst = false;
  };

  const enterFall = (i: number, t: number) => {
    const f = fighters[i], s = st[i];
    if (!f || !s || s.deed === 'fall') return;
    s.deed = 'fall'; s.since = 0; s.span = Math.max(1, LAST - t + 1);
    s.combo = false; s.killFor = -1; s.isLast = false; s.cntAt = Infinity;
    // 쓰러질 때 뒤로 0.35m 미끄러짐 (적분값 0.35 = v0 / decay)
    s.vxPush = (f.side === 0 ? -1 : 1) * 0.35 * decay;
  };

  const prevX = new Array<number>(n).fill(0);
  const fellNow = new Array<boolean>(n).fill(false);

  for (let step = 1; step <= steps; step++) {
    const t = step * STEP;
    for (let i = 0; i < n; i++) {
      const f = fighters[i], s = st[i];
      if (!f || !s) continue;
      prevX[i] = s.x; fellNow[i] = false;
      s.since += STEP;

      // falls 시각에 정확히 쓰러짐 진입
      if (s.deed !== 'fall' && f.falls < LAST && step >= toStep(f.falls)) {
        enterFall(i, t); fellNow[i] = true;
      }
      if (s.deed === 'fall') continue;

      if (st[s.foe]?.deed === 'fall' && s.killFor < 0) s.foe = pickFoe(i);

      // 현재 행동 종료 시 다음 회복/스텝 상태로 전환 (CLASH~FINISH 사이 0.5초 이상 정지 방지)
      if (s.since >= s.span - 1e-6) {
        if (s.deed === 'run' && !s.met) {
          s.met = true;
          if (s.wantRoar && t < CLASH - 0.15) {
            s.deed = 'roar'; s.since = 0; s.span = clamp(CLASH - t - 0.05, 0.28, 0.45); s.wantRoar = false;
          } else {
            s.deed = 'step'; s.since = 0; s.span = rng(0.25, 0.42);
          }
        } else if (s.deed === 'attack') {
          s.deed = 'step'; s.since = 0; s.span = rng(0.2, 0.42); s.justAtk = true;
          const pace = (totalBlows[0] + totalBlows[1]) / Math.max(0.5, t - CLASH);
          const slow = pace > 1.35 * pairs;
          s.cd = f.ranged ? rng(slow ? 0.34 : 0.26, 0.45) : rng(slow ? 0.28 : 0.12, slow ? 0.45 : 0.38);
          s.sDir = rand() < 0.5 ? 1 : -1; s.zDir = rand() < 0.5 ? 1 : -1;
        } else if (s.deed === 'hurt') {
          s.deed = 'step'; s.since = 0; s.span = rng(0.14, 0.3); s.justAtk = false;
          s.cd = s.burst ? 0.05 : rng(0.12, 0.28);
        } else if (s.deed === 'block' || s.deed === 'dodge') {
          s.deed = 'step'; s.since = 0; s.span = rng(0.12, 0.26); s.justAtk = false;
          s.cd = s.cntAt <= t + STEP ? 0 : rng(0.1, 0.28);
          if (s.cntAt <= t + STEP) s.cntAt = Infinity;
        } else if (s.deed === 'roar') {
          s.deed = t > FINISH ? 'idle' : 'step'; s.since = 0; s.span = t > FINISH ? LAST : rng(0.18, 0.34);
        } else {
          s.deed = 'step'; s.since = 0; s.span = rng(0.22, 0.42); s.justAtk = false;
          s.sDir = rand() < 0.5 ? 1 : -1; s.zDir = rand() < 0.5 ? 1 : -1;
        }
      }
    }

    // 처치 공격 예약: 각 fighter의 falls 시점에 맞춰 상대 공격의 contact가 정확히 떨어지도록 조율
    for (let v = 0; v < n; v++) {
      const fv = fighters[v], sv = st[v];
      if (!fv || !sv || sv.deed === 'fall' || fv.falls >= LAST) continue;
      if (v === finTarget && Math.abs(fv.falls - finishAt) <= 0.15) continue;
      if (fv.falls - t > 0.95 || fv.falls - t < 0.15) continue;
      if (st.some(x => x.killFor === v)) continue;
      const opp = sides[fv.side === 0 ? 1 : 0];
      let killer = -1, bestD = Infinity;
      for (const k of opp) {
        const fk = fighters[k], sk = st[k];
        if (!fk || !sk || sk.deed === 'fall' || sk.killFor >= 0 || fk.falls <= fv.falls + 0.1) continue;
        if (fv.falls >= FINISH - 0.6 && k === finIdx) continue;
        const d = Math.abs(sk.x - sv.x) + (sk.foe === v ? 0 : 1);
        if (d < bestD) { bestD = d; killer = k; }
      }
      if (killer >= 0) {
        const fk = fighters[killer]!, sk = st[killer]!;
        const base = fk.size > 3 ? 0.92 : 0.74;
        const kStart = Math.max(t + STEP, Math.round((fv.falls - 0.42 * base) / STEP) * STEP);
        sk.killFor = v; sk.killAt = fv.falls; sk.killStart = kStart;
        sk.killSpan = Math.max(0.45, (fv.falls - kStart) / 0.42); sk.isLast = false; sk.foe = v;
      }
    }

    // 피니시 0.5초 전 긴장감: 양쪽이 한 발 물러서고 FINISH 시각에 대공격 개시
    if (finIdx >= 0 && finTarget >= 0 && step === toStep(FINISH - 0.5)) {
      const sf = st[finIdx], stg = st[finTarget];
      if (sf && stg && sf.deed !== 'fall') {
        sf.killFor = finTarget; sf.killAt = finishAt; sf.killStart = FINISH; sf.killSpan = 1.7; sf.isLast = true; sf.foe = finTarget;
        stg.foe = finIdx;
        for (const id of [finIdx, finTarget]) {
          const s = st[id];
          if (s && s.deed !== 'fall') { s.deed = 'step'; s.since = 0; s.span = 0.55; s.combo = false; }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const fk = fighters[k], sk = st[k];
      if (!fk || !sk || sk.deed === 'fall' || sk.killFor < 0) continue;
      if (step === toStep(sk.killStart)) {
        sk.foe = sk.killFor;
        startAttack(k, t, sk.killSpan, false, fk.ranged ? 0 : (sk.isLast ? 0.52 : 0.45));
      }
    }

    // 사전 방어 판정: 접촉 0.14~0.18초 전에 block/dodge를 시작해 시각적으로 먼저 보이게 함
    for (let a = 0; a < n; a++) {
      const fa = fighters[a], sa = st[a];
      if (!fa || !sa || sa.deed !== 'attack') continue;
      const cs = contacts(sa.combo);
      while (sa.prepIdx < cs.length) {
        const frac = cs[sa.prepIdx] ?? 0.42;
        const tC = sa.isLast ? finishAt : (sa.killFor >= 0 ? sa.killAt : sa.atkAt + frac * sa.span);
        if (tC < CLASH) { sa.prepIdx++; continue; }
        if (t < tC - sa.lead) break;
        sa.prepIdx++;
        const d = sa.foe, fd = fighters[d], sd = st[d];
        if (!fd || !sd || sd.deed === 'fall' || sa.killFor === d) continue;

        // 근접 맞공격 타이밍이 0.16초 이내면 방어 대신 clash 유도
        if (!fa.ranged && !fd.ranged && sd.deed === 'attack' && sd.foe === a) {
          const fdFrac = contacts(sd.combo)[sd.hitIdx];
          if (fdFrac !== undefined && Math.abs(sd.atkAt + fdFrac * sd.span - tC) <= 0.16) continue;
        }
        // 2연타 피격 뒤에는 즉시 회피·반격 버스트로 히트락 차단
        if (sd.hurtRun >= 2 && sd.deed !== 'dodge' && sd.deed !== 'block') {
          sd.deed = 'dodge'; sd.since = 0; sd.span = sa.lead + 0.18; sd.combo = false;
          sd.hurtRun = 0; sd.burst = false; sd.cntAt = tC + 0.12;
          continue;
        }
        if (sd.deed !== 'step' && sd.deed !== 'idle' && sd.deed !== 'run') continue;

        const willMiss = !fa.ranged && Math.abs(sa.x - sd.x) - sa.drive * 0.4 > effReach(fa, fd) + 0.05;
        let blkP = fd.beast ? 0 : 0.27;
        let ddgP = fd.beast ? (fd.size > 3 ? 0.24 : 0.36) : 0.24;
        const diff = hits[winSide] - hits[loseSide];
        const aWin = fa.side === winSide;
        const mul = (aWin && diff >= 2) ? 1.4 : (!aWin && diff <= -1) ? 1.45 : (aWin && diff <= -1) ? 0.65 : 1;
        blkP *= mul; ddgP *= mul;
        if (sd.hurtRun >= 1) ddgP += 0.1;

        const r = rand();
        if (willMiss || (r >= blkP && r < blkP + ddgP)) {
          sd.deed = 'dodge'; sd.since = 0; sd.span = sa.lead + rng(0.16, 0.23); sd.combo = false;
          sd.cntAt = rand() < 0.55 ? tC + rng(0.1, 0.15) : Infinity;
        } else if (r < blkP) {
          sd.deed = 'block'; sd.since = 0; sd.span = sa.lead + rng(0.15, 0.22); sd.combo = false;
          sd.cntAt = rand() < 0.45 ? tC + 0.1 : Infinity;
        }
      }
    }

    // 타격 접촉 판정: clash / block / dodge / trade / hurt 처리
    for (let a = 0; a < n; a++) {
      const fa = fighters[a], sa = st[a];
      if (!fa || !sa || sa.deed !== 'attack') continue;
      const cs = contacts(sa.combo);
      while (sa.hitIdx < cs.length) {
        const frac = cs[sa.hitIdx] ?? 0.42;
        const tC = sa.isLast ? finishAt : (sa.killFor >= 0 ? sa.killAt : sa.atkAt + frac * sa.span);
        if (step < toStep(tC)) break;
        sa.hitIdx++;
        if (tC < CLASH - 1e-6) continue;
        const d = sa.foe, fd = fighters[d], sd = st[d];
        if (!fd || !sd || fd.side === fa.side) continue;

        if (sa.killFor === d) {
          const hard = sa.isLast ? 1 : rng(0.78, 0.95);
          blows.push({ at: tC, by: a, to: d, how: 'hit', hard, last: sa.isLast });
          hits[fa.side]++; totalBlows[fa.side]++;
          if (fd.falls < LAST) enterFall(d, t);
          else { sd.deed = 'hurt'; sd.since = 0; sd.span = 0.45; }
          sa.killFor = -1; sa.isLast = false;
          continue;
        }
        if (sd.deed === 'fall') continue;

        // 맞공격 충돌: 두 근접 타격이 0.16초 이내면 하나의 clash로 합쳐 양쪽 반동
        if (!fa.ranged && !fd.ranged && sd.deed === 'attack' && sd.foe === a && sd.killFor < 0) {
          const fdFrac = contacts(sd.combo)[sd.hitIdx];
          if (fdFrac !== undefined && Math.abs(sd.atkAt + fdFrac * sd.span - tC) <= 0.16) {
            sd.hitIdx++;
            blows.push({ at: tC, by: a, to: d, how: 'clash', hard: rng(0.55, 0.85), last: false });
            applyPush(a, d, rng(0.25, 0.45)); applyPush(d, a, rng(0.25, 0.45));
            for (const id of [a, d]) {
              const sx = st[id]!;
              sx.deed = 'step'; sx.since = 0; sx.span = rng(0.18, 0.27); sx.cd = rng(0.1, 0.24);
              sx.combo = false; sx.hurtRun = 0; sx.burst = false; sx.justAtk = false;
            }
            break;
          }
        }

        if (sd.deed === 'block' && !fd.beast) {
          const hard = rng(0.35, 0.72);
          blows.push({ at: tC, by: a, to: d, how: 'block', hard, last: false });
          totalBlows[fa.side]++; sd.hurtRun = 0;
          applyPush(d, a, 0.12 + hard * 0.14);
          if (sd.cntAt < Infinity) sd.span = Math.min(sd.span, sd.since + 0.1);
          continue;
        }

        const outReach = !fa.ranged && Math.abs(sa.x - sd.x) > effReach(fa, fd) + 0.05;
        if (sd.deed === 'dodge' || outReach) {
          blows.push({ at: tC, by: a, to: d, how: 'dodge', hard: rng(0.25, 0.55), last: false });
          totalBlows[fa.side]++; sd.hurtRun = 0;
          if (sd.deed !== 'dodge' && (sd.deed === 'step' || sd.deed === 'idle' || sd.deed === 'run')) {
            sd.deed = 'dodge'; sd.since = 0; sd.span = 0.22;
          }
          continue;
        }

        const hard = Math.min(0.95, (fa.size > 3 ? rng(0.62, 0.92) : rng(0.35, 0.82)) + (sa.hitIdx > 1 ? 0.1 : 0));
        blows.push({ at: tC, by: a, to: d, how: 'hit', hard, last: false });
        hits[fa.side]++; totalBlows[fa.side]++; sd.hurtRun++;
        if (sd.hurtRun >= 2) sd.burst = true;
        // 공격 초반 피격 시 맞교환(trade) 또는 경직(hurt)
        if (sd.deed === 'attack' && (sd.killFor >= 0 || fd.size > 3 || rand() < 0.42)) {
          applyPush(d, a, 0.18);
        } else {
          sd.deed = 'hurt'; sd.since = 0; sd.span = 0.3 + hard * 0.15; sd.combo = false; sd.cntAt = Infinity;
          applyPush(d, a, 0.3 + hard * 0.4);
        }
      }
    }

    // 예외적인 동시 쓰러짐 시에도 falls 시각의 마무리 타격 보장
    for (let v = 0; v < n; v++) {
      if (!fellNow[v]) continue;
      const fv = fighters[v]!;
      if (blows.some(b => b.to === v && Math.abs(b.at - fv.falls) < 0.06)) continue;
      const opp = sides[fv.side === 0 ? 1 : 0];
      const by = opp.find(k => st[k]?.deed !== 'fall') ?? opp[0];
      if (by !== undefined) {
        const isLast = v === finTarget && Math.abs(fv.falls - finishAt) <= 0.15 && !blows.some(b => b.last);
        blows.push({ at: isLast ? finishAt : fv.falls, by, to: v, how: 'hit', hard: isLast ? 1 : 0.85, last: isLast });
      }
    }

    // 각 전투원의 독립 시계에 따른 공격·추격·승리 포효 결정
    for (let i = 0; i < n; i++) {
      const f = fighters[i], s = st[i];
      if (!f || !s || s.deed === 'fall' || !s.met) continue;
      if (t >= FINISH) {
        if (f.side === winSide && s.finRoar < LAST && t >= s.finRoar && s.deed !== 'attack' && s.killFor < 0) {
          s.deed = 'roar'; s.since = 0; s.span = rng(1.1, 1.5); s.finRoar = LAST + 9;
        }
        continue;
      }
      if (t < CLASH - 0.25 || t >= FINISH - 0.5) continue;
      if (s.deed !== 'step' && s.deed !== 'idle' && s.deed !== 'run') continue;
      if (s.killFor >= 0 && t >= s.killStart - 0.55) continue;
      const fe = fighters[s.foe], se = st[s.foe];
      if (!fe || !se || se.deed === 'fall') continue;

      // 회복 중이거나 피격 중인 상대를 더 적극적으로 압박
      const oppSide: 0 | 1 = f.side === 0 ? 1 : 0;
      let rate = (se.deed === 'hurt' || (se.deed === 'step' && se.justAtk)) ? 2.1 : 1;
      if (totalBlows[f.side] < totalBlows[oppSide] - 1) rate *= 1.3;
      else if (totalBlows[f.side] > totalBlows[oppSide] + 2) rate *= 0.75;
      s.cd -= STEP * rate;

      if (s.cd <= 0 || s.cntAt <= t) {
        const dist = Math.abs(s.x - se.x);
        const er = effReach(f, fe);
        if (!f.ranged && dist > er + 0.35) {
          if (dist > er + 0.85 && s.deed !== 'run') { s.deed = 'run'; s.since = 0; s.span = 0.45; }
          continue;
        }
        const pace = (totalBlows[0] + totalBlows[1]) / Math.max(0.5, t - CLASH);
        const comboP = pace > 1.35 * pairs ? 0.08 : (f.size > 3 ? 0.16 : 0.24);
        const combo = rand() < comboP && t + 1.38 < FINISH - 0.5 && (s.killFor < 0 || t + 1.38 < s.killStart);
        const span = combo ? (f.size > 3 ? rng(1.15, 1.48) : rng(1.05, 1.34))
          : (f.size > 3 ? rng(0.9, 1.28) : rng(0.72, 0.94));
        const c0 = contacts(combo)[0] ?? 0.42;
        if (t + c0 * span < CLASH + 0.02 || t + span > FINISH - 0.46) continue;
        startAttack(i, t, span, combo, f.ranged ? 0 : rng(0.32, 0.56));
      }
    }

    // 이동·전진·원거리 거리유지·중앙 복귀 적분
    for (let i = 0; i < n; i++) {
      const f = fighters[i], s = st[i];
      if (!f || !s) continue;
      const dir = f.side === 0 ? 1 : -1;
      const fe = fighters[s.foe], se = st[s.foe];
      let vx = s.vxPush, vz = 0;

      if (s.deed === 'run' && !s.met) {
        const diff = s.meetX - s.x;
        vx = clamp(diff / STEP, -s.runV, s.runV);
        if (Math.abs(diff) <= 0.05 && t >= 1.2) s.since = s.span;
        vz = (s.homeZ - s.z) * 1.5;
      } else if (s.deed === 'attack' && !f.ranged) {
        // 공격 시 접촉 지점에서 최대가 되도록 앞으로 밟아 들어감
        const u = clamp(s.since / s.span, 0, 1);
        let dv = 0;
        if (!s.combo) {
          dv = u <= 0.42 ? (s.drive / (0.42 * s.span)) * (Math.PI / 2) * Math.sin(Math.PI * (u / 0.42))
            : -0.16 * (s.drive / (0.58 * s.span)) * Math.sin(Math.PI * ((u - 0.42) / 0.58));
        } else {
          dv = u <= 0.3 ? (0.55 * s.drive / (0.3 * s.span)) * (Math.PI / 2) * Math.sin(Math.PI * (u / 0.3))
            : u <= 0.58 ? (0.45 * s.drive / (0.28 * s.span)) * (Math.PI / 2) * Math.sin(Math.PI * ((u - 0.3) / 0.28))
            : -0.14 * (s.drive / (0.42 * s.span)) * Math.sin(Math.PI * ((u - 0.58) / 0.42));
        }
        vx += dir * dv;
        if (se) vz = (se.z - s.z) * 0.3;
      } else if (s.deed === 'dodge') {
        vx += -dir * 1.65; vz = s.zDir * 0.5;
      } else if ((s.deed === 'step' || s.deed === 'run') && fe && se) {
        let tx = s.x;
        if (t >= FINISH - 0.5 && t < FINISH && (i === finIdx || i === finTarget) && finIdx >= 0 && finTarget >= 0) {
          const ff = fighters[finIdx]!, ft = fighters[finTarget]!;
          const tDist = ff.ranged ? 2.6 : clamp(effReach(ff, ft) + 0.22, minSep(ff, ft) + 0.28, effReach(ff, ft) + 0.35);
          const dirFin = ff.side === 0 ? 1 : -1;
          const tgtX = dirFin * Math.min(limit(ft) - 0.15, tDist * 0.5);
          const finX = clamp(tgtX - dirFin * tDist, -limit(ff) + 0.15, limit(ff) - 0.15);
          tx = i === finIdx ? finX : tgtX;
        } else if (t >= FINISH && s.killFor < 0) {
          tx = -dir * Math.min(limit(f) - 0.2, 1.3);
        } else if (f.ranged) {
          // 원거리는 적이 가까워지면 뒤로 물러나며 2.3~2.7m 간격 유지 시도
          const gap = Math.abs(se.x - s.x);
          tx = gap < 2.3 ? -dir * 1.9 : se.x - dir * 2.7;
        } else {
          const er = effReach(f, fe), sep = minSep(f, fe);
          const ideal = s.killFor >= 0 && t >= s.killStart - 0.65 ? Math.max(sep + 0.08, er - 0.05)
            : Math.max(sep + 0.12, er * 0.92 + (s.justAtk ? 0.18 : 0) + s.sDir * 0.14);
          // 한쪽으로 쏠린 교전 쌍을 서서히 중앙으로 되돌림
          const mid = (s.x + se.x) * 0.5;
          tx = se.x - dir * ideal - 0.45 * mid;
        }
        const spd = s.deed === 'run' ? 3.8 : (f.ranged && Math.abs(se.x - s.x) < 2.0 ? 3.1 : 1.75);
        vx += clamp((tx - s.x) * 4, -spd, spd);
        vz = s.zDir * 0.2 + (s.homeZ - s.z) * 0.35;
      }

      s.vxPush *= Math.exp(-decay * STEP);
      const maxDx = s.met ? 0.098 : 0.105;
      s.x += clamp(vx * STEP, -maxDx, maxDx);
      s.z = clamp(s.z + clamp(vz * STEP, -0.015, 0.015), 0.05, 0.95);
      const lim = limit(f);
      if (s.met) s.x = clamp(s.x, -lim, lim);
      else if (t >= 1.9 && Math.abs(s.x) <= lim) s.met = true;
    }

    // 아군끼리는 z 또는 x로 소폭 이격해 겹쳐 서지 않게 함
    for (const sideList of sides) {
      for (let p = 0; p < sideList.length; p++) {
        for (let q = p + 1; q < sideList.length; q++) {
          const i = sideList[p]!, j = sideList[q]!;
          const si = st[i], sj = st[j], fi = fighters[i], fj = fighters[j];
          if (!si || !sj || !fi || !fj || !si.met || !sj.met || si.deed === 'fall' || sj.deed === 'fall') continue;
          if (Math.abs(si.x - sj.x) < 0.55 && Math.abs(si.z - sj.z) < 0.28) {
            const dz = si.z <= sj.z ? -0.008 : 0.008;
            si.z = clamp(si.z + dz, 0.05, 0.95); sj.z = clamp(sj.z - dz, 0.05, 0.95);
            const dx = si.x <= sj.x ? -0.006 : 0.006;
            si.x = clamp(si.x + dx, -limit(fi), limit(fi)); sj.x = clamp(sj.x - dx, -limit(fj), limit(fj));
          }
        }
      }
    }

    // 적대 몸체 최소 간격 강제: 관통 방지 및 스텝당 이동량(<0.12m) 동시 보장
    for (let pass = 0; pass < 2; pass++) {
      for (const i of sides[0]) {
        for (const j of sides[1]) {
          const fi = fighters[i], fj = fighters[j], si = st[i], sj = st[j];
          if (!fi || !fj || !si || !sj) continue;
          const sep = minSep(fi, fj) + 0.005;
          const gap = sj.x - si.x;
          if (gap >= sep) continue;
          const need = sep - gap;
          const roomI = si.met ? Math.max(0, si.x + limit(fi)) : 99;
          const roomJ = sj.met ? Math.max(0, limit(fj) - sj.x) : 99;
          const wI = si.deed === 'fall' && sj.deed !== 'fall' ? 0.05 : (fi.size > 3 ? 0.2 : 1);
          const wJ = sj.deed === 'fall' && si.deed !== 'fall' ? 0.05 : (fj.size > 3 ? 0.2 : 1);
          let pI = Math.min(roomI, need * (wI / (wI + wJ)));
          const pJ = Math.min(roomJ, need - pI);
          if (pI + pJ < need) pI = Math.min(roomI, need - pJ);
          si.x -= pI; sj.x += pJ;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const s = st[i];
      if (!s) continue;
      s.push = (s.x - (prevX[i] ?? s.x)) / STEP;
      frames[i]?.push({
        x: s.x, z: s.z, deed: s.deed, since: s.since, span: s.span, combo: s.combo, foe: s.foe, push: s.push,
      });
    }
  }

  blows.sort((a, b) => a.at - b.at);
  return { frames, blows };
}

export function sample(list: Frame[], t: number): Frame {
  const n = list.length;
  if (n === 0) return { x: 0, z: 0.5, deed: 'idle', since: 0, span: 1, combo: false, foe: 0, push: 0 };
  const f = Number.isFinite(t) ? clamp(t / STEP, 0, n - 1) : 0;
  const i = Math.floor(f), j = Math.min(n - 1, i + 1), u = f - i;
  const a = list[i], b = list[j] ?? a;
  if (!a || !b) return { x: 0, z: 0.5, deed: 'idle', since: 0, span: 1, combo: false, foe: 0, push: 0 };
  // 같은 행동이 이어질 때는 since 선형 보간, 전환 경계에서는 역행하지 않게 경과 시간만 더함
  const same = a.deed === b.deed && b.since >= a.since;
  return {
    x: a.x + (b.x - a.x) * u,
    z: a.z + (b.z - a.z) * u,
    deed: a.deed,
    since: same ? a.since + (b.since - a.since) * u : a.since + u * STEP,
    span: a.span,
    combo: a.combo,
    foe: a.foe,
    push: a.push + (b.push - a.push) * u,
  };
}
