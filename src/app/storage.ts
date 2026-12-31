/* 기기 안 저장. 기존 두 게임처럼 localStorage에 상태 전체를 넣되, 두 칸에 번갈아 써서 하나가 깨져도 직전 저장이 남는다 */
import type { Content } from '../core/content.ts';
import { decode, encode } from '../core/save.ts';
import type { GameState } from '../core/sim.ts';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export type Loaded =
  | { kind: 'none' }
  | { kind: 'ok'; state: GameState; savedAt: number; warning?: string }
  | { kind: 'broken'; error: string };

// 같은 주소의 다른 게임과 섞이지 않는 이름
const SLOTS = ['civ-save-a', 'civ-save-b'] as const;

export function createSaver(store: Store, content: Content) {
  let seq = 0;
  let next = 0; // 다음에 쓸 칸. 언제나 가장 최근의 정상 저장이 아닌 쪽이다

  function load(): Loaded {
    let raws: (string | null)[];
    try { raws = SLOTS.map(k => store.getItem(k)); } catch { return { kind: 'broken', error: '저장 공간을 열 수 없습니다' }; }
    const found = raws.flatMap((raw, slot) => raw === null ? [] : [{ raw, slot, d: decode(raw, content) }]);
    if (!found.length) return { kind: 'none' };
    // 새 버전의 저장을 옛 게임이 덮어쓰지 않게 멈춘다
    const newer = found.find(f => !f.d.ok && f.d.newer);
    if (newer && !newer.d.ok) return { kind: 'broken', error: newer.d.error };
    const good = found.flatMap(f => f.d.ok ? [{ ...f, d: f.d }] : []).sort((a, b) => b.d.file.seq - a.d.file.seq)[0];
    const bad = found.find(f => !f.d.ok);
    if (!good) return { kind: 'broken', error: bad && !bad.d.ok ? bad.d.error : '저장을 읽을 수 없습니다' };
    seq = good.d.file.seq;
    next = 1 - good.slot;
    let warning = bad ? '저장 하나가 깨져 있어 남은 저장으로 불러왔습니다' : undefined;
    if (good.d.migratedFrom !== null)
      try { store.setItem(`civ-backup-v${good.d.migratedFrom}`, good.raw); } catch { warning = '이전 버전의 저장을 따로 보관하지 못했습니다'; }
    return { kind: 'ok', state: good.d.file.state, savedAt: good.d.file.savedAt, warning };
  }

  /** 저장에 성공하면 true. 실패해도 직전 저장은 그대로 남는다 */
  function save(state: GameState, savedAt: number): boolean {
    try { store.setItem(SLOTS[next]!, encode({ seq: seq + 1, savedAt, state })); } catch { return false; }
    seq++;
    next = 1 - next;
    return true;
  }

  /** 읽을 수 없는 저장을 버리지 않고 옆에 옮기고 두 칸을 비운다. 비우지 않으면 새 게임을 시작해도 옛 저장이 다시 열린다 */
  function setAside(): boolean {
    try {
      for (const k of SLOTS) { const raw = store.getItem(k); if (raw !== null) store.setItem(`${k}-broken`, raw); }
      for (const k of SLOTS) store.removeItem(k);
      return true;
    } catch { return false; }
  }

  return { load, save, setAside };
}
