import assert from 'node:assert/strict';
import test from 'node:test';
import { checkContent, type BuildingDef, type BuildingLevel, type Content } from '../src/core/content.ts';

function fixture() {
  const rules = { buildQueue: 1, researchQueue: 1, refundStarted: 0.5, closedSeconds: 0, startPopulation: 1, land: 2, landPrices: [], trainQueue: 1, cityDefense: 0, retreat: 0, captureKeep: 0, heroXp: 1, heroMaxLevel: 1, heroRatio: 0, heroesPerCity: 2, tavernOffers: 1, tavernSeconds: 1 };
  const wood = { id: 'wood', name: '', icon: '', ageId: 'stone', start: 3 };
  const base = { name: '', icon: '', about: '', startLevel: 0, size: 1, many: false };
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
  const mill: BuildingDef = { ...base, id: 'mill', startLevel: 1, levels: [{
    cost: {}, time: 1, requires: [],
    effects: [{ stat: 'store', value: 2 }, { stat: 'produce:wood', value: 1 }],
  }] };
  const content: Content = {
    version: '1', rules, ages: [{ id: 'stone', order: 1, name: '' }],
    resources: [wood], buildings: [hall, mill], siteKinds: [], races: [], techs: [], units: [], roles: [], classes: [], grades: [], scenarios: [],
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
for (const key of ['buildQueue', 'refundStarted', 'closedSeconds', 'startPopulation'] as const) {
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
