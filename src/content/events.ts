/* 내 영지에 생기는 돌발 사건. 수치는 임시다 */
import type { EventDef } from '../core/content.ts';

export const events: EventDef[] = [
  { id: 'harvest', icon: '🌾', title: '풍년', text: '들판이 온통 금빛입니다. 창고지기가 거둔 곡식을 어떻게 할지 묻습니다.', choices: [
    { name: '창고에 넣기', gain: { food: 500 }, after: '창고가 곡식 냄새로 가득합니다.' },
    { name: '백성과 잔치 열기', people: 15, after: '소문을 듣고 새 이웃들이 찾아왔습니다.' }] },
  { id: 'merchant', icon: '🐫', title: '떠돌이 상인', text: '먼 길을 온 상인이 성문 앞에 짐을 풀었습니다. 오늘만 머문다고 합니다.', choices: [
    { name: '장비 하나 사기', cost: { gold: 80 }, item: true, after: '상인이 천에 싼 물건을 내밀었습니다.' },
    { name: '자재 사기', cost: { gold: 40 }, gain: { wood: 250, stone: 200 }, after: '수레에서 자재를 내렸습니다.' },
    { name: '그냥 보내기', after: '상인은 손을 흔들고 떠났습니다.' }] },
  { id: 'ruins', icon: '🏛️', title: '유적 발견', text: '우물을 파던 일꾼들이 오래된 돌문을 찾았습니다. 안쪽은 어둡습니다.', choices: [
    { name: '입구만 살피기', gain: { stone: 300 }, after: '잘 다듬은 돌을 실어 왔습니다.' },
    { name: '깊이 들어가기', item: true, chance: 50, after: '먼지 속에서 낡지 않은 장비를 찾았습니다.', fail: '이미 누군가 다녀간 뒤였습니다. 빈손으로 돌아왔습니다.' }] },
  { id: 'refugees', icon: '🏕️', title: '피난민', text: '전쟁을 피해 온 사람들이 성문 앞에서 머물 곳을 찾습니다.', choices: [
    { name: '받아들이기', cost: { food: 200 }, people: 25, after: '빈집마다 불이 켜졌습니다.' },
    { name: '식량을 주어 고향으로 보내기', cost: { food: 100 }, favor: 5, after: '그 이야기가 가까운 성들에 퍼졌습니다.' },
    { name: '돌려보내기', after: '사람들은 다른 성을 찾아 떠났습니다.' }] },
  { id: 'tourney', icon: '🏇', title: '무술 대회', text: '영웅들이 솜씨를 겨루고 싶어 합니다. 백성들도 들떠 있습니다.', choices: [
    { name: '크게 열기', cost: { gold: 60 }, xp: 40, after: '영웅들이 서로에게서 많은 것을 배웠습니다.' },
    { name: '구경 온 이들에게 장터 열기', gain: { gold: 40 }, after: '장터가 밤늦도록 붐볐습니다.' }] },
  { id: 'star', icon: '☄️', title: '별똥별', text: '밤하늘을 가른 별이 성 밖 언덕에 떨어졌습니다. 돌이 아직 따뜻합니다.', choices: [
    { name: '대장간에 보내기', gain: { ore: 2 }, after: '별의 조각에서 강화석을 얻었습니다.' },
    { name: '이웃 성들에 나누기', favor: 6, after: '이웃 성들이 귀한 선물에 고마워합니다.' }] },
];
