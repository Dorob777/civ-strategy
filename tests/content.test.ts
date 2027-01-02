import assert from 'node:assert/strict';
import test from 'node:test';
import { checkContent, type BuildingDef, type BuildingLevel, type Content } from '../src/core/content.ts';

function fixture() {
  const rules = { bandMax: 0, bandShare: 0, bandTown: 0, governorKeep: 0, feast: { cost: {}, seconds: 0 }, rerollFree: 0, rerollGold: 1, marketSeconds: 1, marketSwing: 0, marketFee: 0, buildQueue: 1, buildPerAge: 0, researchQueue: 1, refundStarted: 0.5, startPopulation: 1, village: 2, trainQueue: 1, weatherSeconds: 0, bandChance: 0, foeChance: 0, realmWars: 0, realmWarChance: 0, realmPactChance: 0, realmPactMax: 0, realmRise: 0, daySeconds: 1800, sunBonus: 0, restFrom: 23, restTo: 7, foeMax: 0, foeSeconds: 1, foeRaid: 0, hunterMax: 0, hunterSend: 0, wildCells: 1, wildLevels: 0, foeSite: 0, foeTown: 0, foeShare: 0, raidLoss: 0, wallBase: 100, wallLevel: 0, wallHit: 40, wallHeal: 0, shieldSeconds: 0, lossShare: 0.5, captiveChance: 0, woundShare: 0, healCost: 0, healTime: 0, scoutGold: 0, scoutSpeed: 1, scoutSeconds: 1, scoutMax: 1, slotPrices: { build: [], research: [] }, castleLevel: 0, castleAge: 0, retreat: 0, captureKeep: 0, heroXp: 1, heroMaxLevel: 1, heroRatio: 0, faces: 1, heroesPerCity: 2, foreignSpeed: 0, pleaChance: 0, pleaMax: 0, pleaWait: 1, pleaSeconds: { hunt: 1, avenge: 1 }, pleaFavor: { trade: 0, hunt: 0, avenge: 0, ransom: 0 }, pleaRefuse: 0, pleaFail: 0, tradeFavor: 1, tradeSeconds: 0, proposeFavor: 1, offerFavor: 1, refuseFavor: 0, offerChance: 0, breakFavor: 0, breakChance: 0, fadeSeconds: 1, allyMax: 0, leagueMin: 1, leagueShare: 0, leagueAidMax: 0, leagueAid: 0, vassalShare: 0, vassalAid: 0, vassalAidMax: 0, vassalFavor: 0, siteBack: 1, siteCells: 1, upkeepCity: 0, upkeepFar: 1, upkeepMax: 0, eventChance: 0, realmHeal: 0, rallyMax: 1, bagMax: 1, shopOffers: 1, sellRate: 0, enhanceBonus: 0, enhanceSure: 0, enhanceOdds: [], tavernOffers: 1, tavernSeconds: 1 };
  const wood = { id: 'wood', name: '', icon: '', ageId: 'stone', start: 3 };
  const base = { name: '', icon: '', about: '', startLevel: 0, size: 1, plots: [] as { x: number; y: number; town: number }[] };
  const first: BuildingLevel = {
    cost: { wood: 3 }, time: 1, requires: [{ type: 'population', min: 1 }],
    effects: [{ stat: 'store', value: 4 }, { stat: 'popCap', value: 5 }],
  };
  const second: BuildingLevel = {
    cost: { wood: 6 }, time: 1,
    requires: [{ type: 'age', id: 'stone' }, { type: 'population', min: 5 },
      { type: 'building', id: 'mill', level: 1 }],
    effects: [{ stat: 'popGrow', value: 1 }, { stat: 'buildSpeed', value: 2 }],
  };
  const hall: BuildingDef = { ...base, id: 'hall', levels: [first, second] };
  const mill: BuildingDef = { ...base, id: 'mill', startLevel: 1, plots: [{ x: 0, y: 0, town: 1 }], levels: [{
    cost: {}, time: 1, requires: [],
    effects: [{ stat: 'store', value: 2 }, { stat: 'produce:wood', value: 1 }],
  }] };
  const content: Content = {
    version: '1', rules, jobs: [], recipes: [], weathers: [], ages: [{ id: 'stone', order: 1, name: '' }],
    resources: [wood], buildings: [hall, mill], siteKinds: [], races: [], techs: [], units: [], roles: [], classes: [], itemKinds: [], itemGrades: [], options: [], events: [], bossTitles: [], grades: [], scenarios: [],
  };
  return { content, rules, wood, hall, mill, first, second };
}

test('starting supplies and population unlock storage and production-funded upgrades', () => {
  assert.deepEqual(checkContent(fixture().content), []);
});

const cases: [string, string, (f: ReturnType<typeof fixture>) => void][] = [
  ['resource ID', 'Wood', f => f.wood.id = 'Wood'],
  ['duplicate resource', 'wood', f => f.content.resources.push(f.wood)],
  ['building ID', 'Hall', f => f.hall.id = 'Hall'],
  ['duplicate building', 'hall', f => f.content.buildings.push(f.hall)],
  ['resource age', 'wood', f => f.wood.ageId = 'lost'],
  ['negative start', 'wood', f => f.wood.start = -1],
  ['fractional start', 'wood', f => f.wood.start = 3.5],
  ['empty levels', 'hall', f => f.hall.levels = []],
  ['unknown cost', 'gold', f => f.first.cost.gold = 1],
  ['zero cost', 'hall', f => f.first.cost.wood = 0],
  ['fractional cost', 'hall', f => f.first.cost.wood = 1.5],
  ['zero time', 'hall', f => f.first.time = 0],
  ['fractional time', 'hall', f => f.first.time = 1.5],
  ['missing building', 'hut', f => f.first.requires.push({ type: 'building', id: 'hut', level: 1 })],
  ['missing age', 'lost', f => f.first.requires.push({ type: 'age', id: 'lost' })],
  ['population minimum', 'hall', f => f.first.requires.push({ type: 'population', min: 0 })],
  ['unknown stat', 'speed', f => f.first.effects.push({ stat: 'speed', value: 1 })],
  ['unknown product', 'gold', f => f.first.effects.push({ stat: 'produce:gold', value: 1 })],
  ['zero effect', 'hall', f => f.first.effects.push({ stat: 'store', value: 0 })],
  ['fractional effect', 'hall', f => f.first.effects.push({ stat: 'store', value: 0.5 })],
];
for (const n of [-1, 0.5, 3]) {
  cases.push(['startLevel ' + n, 'hall', f => f.hall.startLevel = n]);
}
for (const level of [0, 0.5, 2]) {
  cases.push(['required level ' + level, 'mill', f =>
    f.first.requires.push({ type: 'building', id: 'mill', level })]);
}
for (const key of ['buildQueue', 'refundStarted', 'startPopulation'] as const) {
  for (const n of key === 'refundStarted' ? [-0.1, 1.1, NaN] : [key === 'buildQueue' ? 0 : -1, 1.5]) {
    cases.push([key + ' ' + n, key, f => f.rules[key] = n]);
  }
}
for (const [name, id, change] of cases) {
  test(name, () => {
    const f = fixture();
    change(f);
    const errors = checkContent(f.content);
    assert.ok(errors.some(e => e.includes(id)), errors.join('\n'));
    assert.ok(!errors.some(e => e.includes('도달')));
  });
}

for (const reason of ['storage', 'production', 'population', 'cycle']) {
  test('dead end from ' + reason, () => {
    const { content, mill, first, second } = fixture();
    if (reason === 'storage') second.cost.wood = 7;
    if (reason === 'production') mill.levels[0]!.effects.pop();
    if (reason === 'population') second.requires.push({ type: 'population', min: 6 });
    if (reason === 'cycle') first.requires.push({ type: 'building', id: 'hall', level: 2 });
    const errors = checkContent(content);
    assert.equal(errors.length, reason === 'cycle' ? 2 : 1);
    assert.match(errors.at(-1)!, /hall Lv\.2/);
    if (reason === 'cycle') assert.match(errors[0]!, /hall Lv\.1/);
  });
}
