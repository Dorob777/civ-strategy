import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONTENT } from '../src/content/index.ts'
import { rowShare } from '../src/core/sim.ts'
import { armyPower, nextRandom, resolveBattle } from '../src/core/battle.ts'
import type { BattleUnit, Side } from '../src/core/battle.ts'
import type { Amounts as Troops } from '../src/core/content.ts'

const units: BattleUnit[] = [
  { id: 'bow', row: 'back', attack: 1, defense: 0, hp: 1 },
  { id: 'foot', row: 'front', attack: 1, defense: 0, hp: 10 },
  { id: 'guard', row: 'front', attack: 1, defense: 50, hp: 10 },
  { id: 'tank', row: 'front', attack: 1, defense: 0, hp: 1000 },
]

function side(troops: Troops, attack = 0, defense = 0): Side {
  return { troops, attack, defense }
}

function fight(a: Side, d: Side, retreat = 0) {
  return resolveBattle(units, a, d, retreat, 0)
}

test('난수와 동시 공격', () => {
  assert.deepEqual(nextRandom(0), [0.26642920868471265, 1831565813])
  const army = side({ bow: 100 })
  assert.deepEqual(fight(army, army, 0.1), {
    won: false, attacker: { bow: 10 }, parties: [{ bow: 10 }], defender: { bow: 5 }, health: 0.04671415826305747,
    rounds: [[10, 5]], rng: 3663131626,
  })
})

test('빈 부대와 빈 성', () => {
  for (const [a, d] of [[0, 0], [0, 1], [1, 0]] as const) {
    const attacker: Troops = a ? { bow: a } : {}
    const defender: Troops = d ? { bow: d } : {}
    assert.deepEqual(resolveBattle(units, side(attacker), side(defender), 0, 42),
      { won: !!a, attacker, parties: [attacker], defender, health: d, rounds: [], rng: 42 })
  }
})

test('동시 전멸과 승리 우선', () => {
  const army = side({ bow: 10 }, 100)
  const tie = fight(army, army)
  assert.deepEqual(tie.rounds, [[0, 0]])
  assert.equal(tie.won, false)
  const win = fight(army, side({ bow: 10 }), 0.5)
  assert.deepEqual(win.rounds, [[1, 0]])
  assert.equal(win.won, true)
})

test('비례 배분과 공방 보너스', () => {
  const result = fight(side({ bow: 100 }, 100), side({ foot: 10, guard: 30 }, 0, 50), 1)
  assert.deepEqual(result.defender, { foot: 7, guard: 23 })
})

test('전열 보호와 초과 피해', () => {
  const city = side({ bow: 30, foot: 1, guard: 5 })
  assert.deepEqual(fight(side({ bow: 80 }), city, 1).defender, { bow: 30, guard: 1 })
  assert.deepEqual(fight(side({ bow: 100 }), city, 1).defender, { bow: 20 })
})

test('피해 누적과 라운드 제한', () => {
  const duel = fight(side({ tank: 1 }), side({ foot: 1 }))
  assert.equal(duel.won, true)
  assert.ok(duel.rounds.length >= 10 && duel.rounds.length <= 12)
  const tank = side({ tank: 1 })
  const draw = fight(tank, tank)
  assert.equal(draw.won, false)
  assert.deepEqual(draw.rounds, Array(50).fill([1, 1]))
})

test('같은 병종의 수적 우세', () => {
  for (let seed = 0; seed < 100; seed++) {
    assert.ok(resolveBattle(units, side({ foot: 20 }), side({ foot: 10 }), 0, seed).won)
  }
})

test('무작위 전투 불변식', () => {
  let seed = 123
  function random(n: number) {
    const [roll, next] = nextRandom(seed)
    seed = next
    return Math.floor(roll * n)
  }
  function army() {
    const troops: Troops = {}
    for (const { id } of units) {
      if (random(2)) troops[id] = 1 + random(100)
    }
    return side(troops, random(200), random(100))
  }
  function reverse(s: Side) {
    return { ...s, troops: Object.fromEntries(Object.entries(s.troops).reverse()) }
  }
  function total(t: Troops) {
    return Object.values(t).reduce((sum, n) => sum + n, 0)
  }
  for (let i = 0; i < 3000; i++) {
    const a = army()
    const d = army()
    const retreat = random(10) / 10
    const before = structuredClone([units, a, d])
    const result = resolveBattle(units, a, d, retreat, seed)
    assert.deepEqual([units, a, d], before)
    assert.deepEqual(resolveBattle(units, reverse(a), reverse(d), retreat, seed), result)
    assert.ok(result.rounds.length <= 50)
    let left = total(a.troops)
    let right = total(d.troops)
    let rng = seed
    for (const [x, y] of result.rounds) {
      assert.ok(left && right)
      assert.ok(Number.isInteger(x) && x >= 0 && x <= left)
      assert.ok(Number.isInteger(y) && y >= 0 && y <= right)
      left = x
      right = y
      rng = nextRandom(nextRandom(rng)[1])[1]
    }
    assert.equal(result.rng, rng)
    assert.equal(left, total(result.attacker))
    assert.equal(right, total(result.defender))
    assert.equal(result.won, left > 0 && !right)
    assert.ok(!right || left <= total(a.troops) * retreat || result.rounds.length === 50)
    for (const [start, end] of [[a.troops, result.attacker], [d.troops, result.defender]] as const) {
      for (const [id, n] of Object.entries(end)) {
        assert.ok(Number.isInteger(n) && n > 0 && n <= (start[id] ?? 0))
      }
    }
  }
})

test('영웅의 능력치는 병종의 힘을 곱으로 올린다: 힘이 센 영웅은 앞줄을, 날랜 영웅은 뒷줄을 더 돕는다', () => {
  assert.deepEqual(rowShare(CONTENT, []), {});
  const strong = rowShare(CONTENT, [{ str: 40, dex: 10, ene: 0 }]).rows!, quick = rowShare(CONTENT, [{ str: 10, dex: 40, ene: 0 }]).rows!;
  assert(strong.front > strong.back && quick.back > quick.front && Math.abs(strong.front + strong.back - 2) < 1e-9);
  const power = (hero: number, n: number) => armyPower(CONTENT.units, { troops: { clubman: n }, attack: 0, defense: 0, hero: { attack: hero, defense: hero, ratio: CONTENT.rules.heroRatio } });
  const gain = (n: number) => power(100, n).attack - power(0, n).attack;
  assert(gain(1000) > gain(100) * 5, '병력이 많을수록 같은 영웅이 더 많이 올린다');
  assert(power(100, 1000).attack > power(0, 1000).attack * 2);
});
