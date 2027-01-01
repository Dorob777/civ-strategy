/* 전투 계산. 입력을 바꾸지 않고 결과만 돌려준다. 같은 입력과 난수면 결과도 같다 */
import type { Amounts, UnitDef } from './content.ts';

export type BattleUnit = Pick<UnitDef, 'id' | 'row' | 'attack' | 'defense' | 'hp'>;
/** attack, defense: 부대 전체의 보너스(%). rows: 한 줄에만 더하는 보너스(%). units: 한 병종의 공격과 체력에 곱하는 보너스(%).
    boost: 성 보너스(%). 병력과 영웅의 공격과 방어 모두에 곱한다.
    hero: 이끄는 영웅의 전투력. 여럿이 함께 지키면 더한 값이다. 병력의 전투력에 (영웅의 전투력 x ratio)%만큼 곱하고, 영웅이 직접 싸우는 몫을 더한다.
    hero.rows: 앞줄과 뒷줄의 공격을 돕는 몫(더해서 2). 없으면 고르게 돕는다 */
export interface Side { troops: Amounts; attack: number; defense: number; rows?: Record<UnitDef['row'], { attack: number; defense: number }>; units?: Amounts; hero?: { attack: number; defense: number; ratio: number; rows?: Record<UnitDef['row'], number> }; boost?: number }
/** rounds: 라운드마다 남은 [공격군, 수비군]. parties: 함께 공격한 부대마다 남은 병력. health: 수비군에게 남은 체력의 비율(0~1) */
export interface BattleResult { won: boolean; attacker: Amounts; parties: Amounts[]; defender: Amounts; health: number; rounds: [number, number][]; rng: number }

const MAX_ROUNDS = 50;
const boosted = (s: Side) => 1 + (s.boost ?? 0) / 100;
const star = (s: Side, id: string) => 1 + (s.units?.[id] ?? 0) / 100;
const heroes = (sides: Side[], key: 'attack' | 'defense') => sides.reduce((n, s) => n + (s.hero?.[key] ?? 0) * boosted(s), 0);

/** 0 이상 1 미만의 값과 다음 난수 상태(mulberry32) */
export function nextRandom(rng: number): [value: number, rng: number] {
  rng = (rng + 0x6d2b79f5) >>> 0;
  let t = Math.imul(rng ^ (rng >>> 15), rng | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 2 ** 32, rng];
}

/** 영웅의 방어 1이 대신 받아 내는 피해 */
const GUARD = 3;

/** 여러 부대가 연합하면 영웅들의 몫을 모두 더하고, 병력은 저마다 자기 영웅의 도움을 받는다 */
function army(units: BattleUnit[], sides: Side[]) {
  const heroAttack = heroes(sides, 'attack'), heroDefense = heroes(sides, 'defense');
  let guard = heroDefense * GUARD; // 다 닳으면 병력이 다친다
  const groups = sides.flatMap((side, party) => { const { attack: heroAttack, defense: heroDefense, ratio } = side.hero ?? { attack: 0, defense: 0, ratio: 0 }; return units.map(({ id, row, attack, hp, defense }) => ({
    id, row, party, attack: attack * (100 + side.attack + (side.rows?.[row].attack ?? 0)) * (1 + heroAttack * ratio * (side.hero?.rows?.[row] ?? 1) / 100) * boosted(side) * star(side, id),
    count: Object.hasOwn(side.troops, id) ? side.troops[id]! : 0,
    health: hp * (100 + defense + side.defense + (side.rows?.[row].defense ?? 0)) / 100 * (1 + heroDefense * ratio / 100) * boosted(side) * star(side, id),
    wounds: 0, // 한 명을 쓰러뜨리지 못하고 남은 피해. 다음 라운드로 이어진다
  })); });
  const rows = ['front', 'back'].map(row => groups.filter(g => g.row === row));

  function hit(damage: number) {
    const soaked = Math.min(guard, damage);
    guard -= soaked;
    damage -= soaked;
    for (const row of rows) {
      // 전멸한 병종에게 남은 피해는 같은 줄에 다시 나누고, 줄이 무너지면 뒷줄로 넘어간다
      while (damage > 0) {
        const total = row.reduce((sum, g) => sum + g.count, 0);
        if (!total) break;
        let excess = 0;
        for (const g of row) {
          if (!g.count) continue;
          g.wounds += damage * g.count / total;
          const killed = Math.min(g.count, Math.floor(g.wounds / g.health));
          g.count -= killed;
          g.wounds -= killed * g.health;
          if (!g.count) excess += g.wounds;
        }
        damage = excess;
      }
    }
  }

  return {
    hit,
    guarded: () => guard > 1e-9,
    size: () => groups.reduce((sum, g) => sum + g.count, 0),
    troops: (): Amounts[] => sides.map((_, i) => Object.fromEntries(groups.filter(g => g.count && g.party === i).map(g => [g.id, g.count]))),
    health: () => groups.reduce((sum, g) => sum + (g.count ? g.count * g.health - g.wounds : 0), 0),
    damage: (roll: number) => (groups.reduce((sum, g) => sum + g.count * g.attack, 0) / 100 + heroAttack) * (0.9 + 0.2 * roll),
    power: { attack: heroAttack + groups.reduce((sum, g) => sum + g.count * g.attack, 0) / 100, defense: heroDefense * GUARD + groups.reduce((sum, g) => sum + g.count * g.health, 0) },
  };
}
/** 화면에 보여 줄 전투력. hero: 영웅이 직접 싸우는 몫, base: 영웅이 없을 때 병력만의 전투력. 공격은 한 라운드의 피해, 방어는 견디는 피해 */
export interface Power { attack: number; defense: number; hero: { attack: number; defense: number }; base: { attack: number; defense: number } }
export const armyPower = (units: BattleUnit[], one: Side | Side[]): Power => {
  const sides = [one].flat();
  const { attack, defense } = army(units, sides).power, base = army(units, sides.map(({ hero: _, ...s }) => s)).power;
  return { attack: Math.round(attack), defense: Math.round(defense), hero: { attack: Math.round(heroes(sides, 'attack')), defense: Math.round(heroes(sides, 'defense') * GUARD) }, base: { attack: Math.round(base.attack), defense: Math.round(base.defense) } };
};

/** 양쪽이 동시에 때린다. 공격군이 처음의 retreat 비율 이하로 줄면 물러난다. 둘 다 전멸하면 성을 지킨 것이다. 병력이 없는 성은 영웅들만으로 버틴다 */
export function resolveBattle(units: BattleUnit[], attackers: Side | Side[], defender: Side, retreat: number, rng: number): BattleResult {
  const a = army(units, [attackers].flat()), d = army(units, [defender]);
  const full = d.health();
  const rounds: BattleResult['rounds'] = [];
  let left = a.size(), right = d.size();
  const threshold = left * retreat;

  while (left && (right || d.guarded()) && rounds.length < MAX_ROUNDS) {
    const [attackRoll, seed] = nextRandom(rng);
    const [defenseRoll, next] = nextRandom(seed);
    rng = next;
    const outgoing = a.damage(attackRoll);
    a.hit(d.damage(defenseRoll));
    d.hit(outgoing);
    left = a.size();
    right = d.size();
    rounds.push([left, right]);
    if (left <= threshold) break;
  }
  const parties = a.troops(), attacker: Amounts = {};
  for (const p of parties) for (const [id, n] of Object.entries(p)) attacker[id] = (attacker[id] ?? 0) + n;
  return { won: left > 0 && right === 0 && !d.guarded(), attacker, parties, defender: d.troops()[0]!, health: full ? d.health() / full : Number(d.guarded()), rounds, rng };
}
