/* 전투 계산. 입력을 바꾸지 않고 결과만 돌려준다. 같은 입력과 난수면 결과도 같다 */
import type { Amounts, UnitDef } from './content.ts';

export type BattleUnit = Pick<UnitDef, 'id' | 'row' | 'attack' | 'defense' | 'hp'>;
/** attack, defense: 부대 전체의 보너스(%). rows: 한 줄에만 더하는 보너스(%) */
export interface Side { troops: Amounts; attack: number; defense: number; rows?: Record<UnitDef['row'], { attack: number; defense: number }> }
/** rounds: 라운드마다 남은 [공격군, 수비군] */
export interface BattleResult { won: boolean; attacker: Amounts; defender: Amounts; rounds: [number, number][]; rng: number }

const MAX_ROUNDS = 50;

/** 0 이상 1 미만의 값과 다음 난수 상태(mulberry32) */
export function nextRandom(rng: number): [value: number, rng: number] {
  rng = (rng + 0x6d2b79f5) >>> 0;
  let t = Math.imul(rng ^ (rng >>> 15), rng | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 2 ** 32, rng];
}

function army(units: BattleUnit[], side: Side) {
  const groups = units.map(({ id, row, attack, hp, defense }) => ({
    id, row, attack: attack * (100 + side.attack + (side.rows?.[row].attack ?? 0)),
    count: Object.hasOwn(side.troops, id) ? side.troops[id]! : 0,
    health: hp * (100 + defense + side.defense + (side.rows?.[row].defense ?? 0)) / 100,
    wounds: 0, // 한 명을 쓰러뜨리지 못하고 남은 피해. 다음 라운드로 이어진다
  }));
  const rows = ['front', 'back'].map(row => groups.filter(g => g.row === row));

  function hit(damage: number) {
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
    size: () => groups.reduce((sum, g) => sum + g.count, 0),
    troops: (): Amounts => Object.fromEntries(groups.filter(g => g.count).map(g => [g.id, g.count])),
    damage: (roll: number) => groups.reduce((sum, g) => sum + g.count * g.attack, 0) / 100 * (0.9 + 0.2 * roll),
  };
}

/** 양쪽이 동시에 때린다. 공격군이 처음의 retreat 비율 이하로 줄면 물러난다. 둘 다 전멸하면 성을 지킨 것이다 */
export function resolveBattle(units: BattleUnit[], attacker: Side, defender: Side, retreat: number, rng: number): BattleResult {
  const a = army(units, attacker), d = army(units, defender);
  const rounds: BattleResult['rounds'] = [];
  let left = a.size(), right = d.size();
  const threshold = left * retreat;

  while (left && right && rounds.length < MAX_ROUNDS) {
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
  return { won: left > 0 && right === 0, attacker: a.troops(), defender: d.troops(), rounds, rng };
}
