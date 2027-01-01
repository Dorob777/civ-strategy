/* 실제 시간과 규칙을 잇는다: 시계, 꺼 둔 시간, 자동 저장, 백업, 화면에 알리기. DOM을 쓰지 않아 시험에서 그대로 돌린다 */
import type { Content } from '../core/content.ts';
import { decode, encode } from '../core/save.ts';
import { execute, newGame, placeName, runClosed, taskName, tick, type Command, type GameState, type Result, type Task } from '../core/sim.ts';
import { createSaver, type Store } from './storage.ts';

const AUTOSAVE_MS = 15_000;
const AWAY_SECONDS = 60; // 이만큼 비어 있었으면 자리를 비운 것으로 보고 결과를 알린다

export function createGame(content: Content, store: Store, now: () => number, seed: () => number, askRace = false) {
  const saver = createSaver(store, content);
  const listeners = new Set<() => void>();
  let state: GameState | null = null;
  let notice = '';
  let warning = ''; // 저장을 열 때의 경고. 확인할 때까지 돌아온 결과와 함께 보여 준다
  let error = '';
  let saveFailed = false;
  let version = 0;
  // 상태가 어느 실제 시각까지 진행됐는지. 저장에도 이 시각을 적으므로 끊기든 가려지든 꺼지든 빠진 시간이 정확히 한 번 반영된다
  let at = 0;
  let savedAt = 0;

  const changed = () => { version++; for (const f of listeners) f(); };

  /** 게임 속 시각을 기기 시계에 맞춘다. 백업을 불러오거나 시계를 고쳤을 때만 달라진다 */
  const sync = () => { if (state) state.epoch = Math.max(0, Math.floor(at / 1000) - state.tick); };

  function save() {
    if (!state) return;
    savedAt = at;
    const failed = !saver.save(state, at);
    if (failed !== saveFailed) { saveFailed = failed; changed(); }
  }
  function begin(s: GameState) {
    state = s;
    error = notice = warning = '';
    at = now();
    sync();
    save();
    changed();
  }
  const start = (raceId?: string) => begin(newGame(content, content.scenarios[0]!.id, seed(), raceId));

  /** 상태를 지금 시각까지 진행한다 */
  function catchUp() {
    if (!state) return;
    at = Math.min(at, now()); // 기기 시계를 뒤로 돌렸으면 거기서부터 다시 센다
    sync();
    const seconds = Math.floor((now() - at) / 1000);
    if (!seconds) return;
    at += seconds * 1000;
    if (seconds >= AWAY_SECONDS) comeBack(state, seconds);
    else {
      // 연구와 시대 발전은 드물고 새로 할 일이 생기므로 보고 있을 때도 알린다
      const done = finished(state, state => { for (let i = 0; i < seconds; i++) tick(state, content); }, ['research', 'nation', 'age']);
      if (done) notice = [warning, done].filter(Boolean).join('. ');
    }
    if (at < savedAt || at - savedAt >= AUTOSAVE_MS) save();
    changed();
  }

  /** 시간을 보내고(run) 그동안 끝난 내 작업을 알려 줄 말로 돌려준다. 취소되거나 성을 잃은 것은 뺀다 */
  function finished(s: GameState, run: (s: GameState) => void, kinds?: Task['kind'][]): string {
    const mine = (t: { cityId: string }) => s.cities[t.cityId]?.ownerId === s.playerFactionId;
    const tasks = Object.values(s.tasks).filter(t => mine(t) && (!kinds || kinds.includes(t.kind))), dug = Object.values(s.sites).flatMap(x => x.cityId === null ? [] : [{ id: x.id, cityId: x.cityId }]);
    run(s);
    const done = tasks.filter(t => !Object.hasOwn(s.tasks, t.id) && mine(t));
    const empty = dug.filter(x => s.sites[x.id]!.cityId === null && mine(x)).map(x => placeName(s, content, x.id));
    return [done.length ? `완료: ${done.map(t => taskName(s, content, t)).join(', ')}` : '', empty.length ? `매장량이 바닥나 사라짐: ${empty.join(', ')}` : ''].filter(Boolean).join('. ');
  }

  /** 꺼 둔 시간을 반영하고 무엇이 달라졌는지 알린다 */
  function comeBack(s: GameState, seconds: number) {
    const mine = () => Object.values(s.cities).filter(c => c.ownerId === s.playerFactionId);
    const total = (id: string) => mine().reduce((n, c) => n + (c.resources[id] ?? 0), 0);
    const before = content.resources.map(r => total(r.id));
    const last = s.reports[0]?.id, done = finished(s, s => runClosed(s, content, seconds));
    const seen = s.reports.findIndex(r => r.id === last), fought = (seen < 0 ? s.reports : s.reports.slice(0, seen)).filter(r => r.ownerId === s.playerFactionId);
    const raided = fought.filter(r => r.defend && !r.won && !s.sites[r.placeId]).length, robbed = fought.filter(r => !r.won && r.rival && s.sites[r.placeId]).map(r => placeName(s, content, r.placeId));
    const gains = content.resources.flatMap((r, i) => { const n = total(r.id) - before[i]!; return n > 0 ? [`${r.name} +${n.toLocaleString('ko')}`] : []; });
    notice = [
      warning,
      gains.length ? `자리를 비운 동안 ${gains.join(', ')}` : '',
      done,
      fought.length ? `전투 ${fought.length}번: 승리 ${fought.filter(r => r.won).length}번, 패배 ${fought.filter(r => !r.won).length}번` : '',
      raided ? `성이 ${raided}번 약탈당함` : '',
      robbed.length ? `적에게 빼앗김: ${robbed.join(', ')}` : '',
      ...fought.filter(r => r.defend && r.wall?.left === 0).map(r => `${r.title} 함락됨`),
    ].filter(Boolean).join('. ');
  }

  const loaded = saver.load();
  if (loaded.kind === 'ok') { state = loaded.state; at = savedAt = loaded.savedAt; notice = warning = loaded.warning ?? ''; }
  else if (loaded.kind === 'broken') error = loaded.error;
  else if (!askRace) start(); // 화면에서는 종족을 고른 뒤 restart로 시작한다

  return {
    get state() { return state; },
    get notice() { return notice; },
    get error() { return error; },
    get saveFailed() { return saveFailed; },
    subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; },
    version: () => version,
    /** 앱이 가려지거나 닫힐 때도 부른다 */
    save,
    dismiss() { notice = warning = ''; changed(); },
    /** 새 게임. 읽지 못한 저장이 있으면 먼저 따로 보관하고, 보관에 실패하면 시작하지 않는다 */
    restart(raceId?: string): boolean {
      if (error && !saver.setAside()) return false;
      start(raceId);
      return true;
    },
    /** 백업 파일의 내용 */
    exportSave(): string | null { catchUp(); return state && encode({ seq: 0, savedAt: at, state }); },
    /** 백업을 불러온다. 문제가 있으면 지금 진행을 그대로 둔다. 백업한 뒤로 흐른 시간은 더하지 않는다 */
    importSave(raw: string): Result {
      const d = decode(raw, content);
      if (!d.ok) return { ok: false, reason: d.error };
      if (error && !saver.setAside()) return { ok: false, reason: '기존 저장을 따로 보관하지 못했습니다. 저장 공간을 확인해 주세요' };
      begin(d.file.state);
      return { ok: true };
    },
    command(cmd: Command): Result {
      if (!state) return { ok: false, reason: '진행 중인 게임이 없습니다' };
      catchUp();
      const r = execute(state, content, state.playerFactionId, cmd);
      if (r.ok) { save(); changed(); }
      return r;
    },
    /** 화면을 그릴 때마다 부른다 */
    frame: catchUp,
  };
}
export type Game = ReturnType<typeof createGame>;
