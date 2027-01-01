/* 영웅만 쓰는 장비: 만들기, 옵션, 강화. 상태를 바꾸지 않고 결과만 돌려준다 */
import { nextRandom } from './battle.ts';
import type { Amounts, Content, ItemKindDef } from './content.ts';

/** 상점에 있거나 주운 장비. grade: 1부터. plus: 강화 단계. options: 옵션 ID → 값. 같은 종류와 등급이어도 옵션이 다르다 */
export interface Item { id: string; kindId: string; grade: number; plus: number; options: Amounts }
/** heroId가 null이면 보관함에 있다 */
export interface OwnedItem extends Item { heroId: string | null }

export const kindOf = (content: Content, x: Item): ItemKindDef => content.itemKinds.find(k => k.id === x.kindId)!;
/** 무기의 계열(근거리, 원거리, 마법). 무기가 아니면 undefined */
export const armsKind = (content: Content, x: Item): string | undefined => content.classes.find(c => c.id === kindOf(content, x).classId)?.kind;
/** 이 직업이 쓸 수 있는 장비인지 */
export const fits = (content: Content, x: Item, classId: string): boolean => { const kind = armsKind(content, x); return !kind || kind === content.classes.find(c => c.id === classId)!.kind; };
export const itemGrade = (content: Content, x: Item) => content.itemGrades[x.grade - 1]!;
export const itemName = (content: Content, x: Item): string => `${itemGrade(content, x).name} ${kindOf(content, x).name}${x.plus ? ` +${x.plus}` : ''}`;
export const sellPrice = (content: Content, x: Item): number => Math.floor(itemGrade(content, x).price * content.rules.sellRate);

/** 장비가 더하는 영웅의 전투력. 등급과 강화로 커진다 */
export function itemPower(content: Content, x: Item): { attack: number; defense: number } {
  const k = kindOf(content, x), scale = itemGrade(content, x).power / 100 * (100 + content.rules.enhanceBonus * x.plus) / 100;
  return { attack: Math.round(k.attack * scale), defense: Math.round(k.defense * scale) };
}
/** 이 등급의 옵션 하나가 가질 수 있는 가장 큰 값 */
export const optionMax = (content: Content, optionId: string, grade: number): number =>
  Math.max(1, Math.round(content.options.find(o => o.id === optionId)!.max * content.itemGrades[grade - 1]!.option / 100));

/** 입은 장비의 합. 옵션은 영웅 한 명의 상한(cap)을 넘지 않는다. power:attack, power:defense는 장비 자체의 전투력 */
export function gearSum(content: Content, items: Item[]): Amounts {
  const sum: Amounts = {};
  for (const x of items) {
    const p = itemPower(content, x);
    sum['power:attack'] = (sum['power:attack'] ?? 0) + p.attack;
    sum['power:defense'] = (sum['power:defense'] ?? 0) + p.defense;
    for (const [id, n] of Object.entries(x.options)) sum[id] = (sum[id] ?? 0) + n;
  }
  for (const o of content.options) if (sum[o.id]) sum[o.id] = Math.min(o.cap, sum[o.id]!);
  return sum;
}

/** 다음 강화의 값과 성공 확률(%) */
export function enhanceStep(content: Content, x: Item): { cost: Amounts; chance: number } {
  const { enhanceSure, enhanceOdds } = content.rules;
  return {
    cost: { gold: itemGrade(content, x).enhance * (x.plus + 1), ore: Math.ceil((x.plus + 1) / 3) },
    chance: x.plus < enhanceSure ? 100 : enhanceOdds[x.plus - enhanceSure]!,
  };
}

/** 등급마다 나올 비율(합이 100). luck: 상점의 효과 */
export function itemOdds(content: Content, luck: number): number[] {
  const weights = content.itemGrades.map(g => Math.max(0, g.shop.base + g.shop.perLevel * luck)), sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => w / sum * 100);
}

/** 장비 하나를 만든다. odds: 등급마다의 비율 */
export function rollItem(content: Content, id: string, odds: number[], rng: number): [Item, rng: number] {
  const random = () => { const [v, next] = nextRandom(rng); rng = next; return v; };
  let roll = random() * odds.reduce((a, b) => a + b, 0);
  const grade = Math.max(1, odds.findIndex(o => (roll -= o) < 0) + 1);
  const kindId = content.itemKinds[Math.floor(random() * content.itemKinds.length)]!.id;
  const left = content.options.map(o => o.id), options: Amounts = {};
  for (let n = content.itemGrades[grade - 1]!.options; n > 0 && left.length; n--) {
    const [optionId] = left.splice(Math.floor(random() * left.length), 1);
    options[optionId!] = Math.max(1, Math.round(optionMax(content, optionId!, grade) * (0.4 + 0.6 * random())));
  }
  return [{ id, kindId, grade, plus: 0, options }, rng];
}
