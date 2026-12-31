import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createGame } from '../app/game.ts';
import { CONTENT } from '../content/index.ts';
import { checkContent } from '../core/content.ts';
import { App } from './App.tsx';
import './style.css';

const problems = checkContent(CONTENT);
if (problems.length) throw new Error(problems.join('\n'));

// localStorage를 여는 것 자체가 막힌 환경에서도 오류 화면을 보여 줄 수 있게 부를 때마다 연다
const store = {
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => localStorage.setItem(k, v),
  removeItem: (k: string) => localStorage.removeItem(k),
};
const game = createGame(CONTENT, store, () => Date.now(), () => crypto.getRandomValues(new Uint32Array(1))[0]!, true);

const loop = () => {
  if (!document.hidden) game.frame();
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
addEventListener('pagehide', game.save);

if (import.meta.env.PROD) navigator.serviceWorker?.register('./sw.js').catch(e => console.error('오프라인 준비 실패', e));

createRoot(document.getElementById('root')!).render(<StrictMode><App game={game} /></StrictMode>);
