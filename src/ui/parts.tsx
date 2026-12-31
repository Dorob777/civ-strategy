/* 여러 화면이 함께 쓰는 조각 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const num = (n: number) => n.toLocaleString('ko');
export function duration(s: number) {
  const parts = [[Math.floor(s / 86400), '일'], [Math.floor(s / 3600) % 24, '시간'], [Math.floor(s / 60) % 60, '분'], [s % 60, '초']] as const;
  const first = parts.findIndex(([n]) => n > 0);
  return first < 0 ? '0초' : parts.slice(first, first + 2).filter(([n]) => n > 0).map(([n, u]) => `${n}${u}`).join(' ');
}

export function Confirm({ label, onYes, ...ask }: { label: string; text: string; yes: string; no: string; onYes: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button onClick={() => setAsking(true)}>{label}</button>;
  return <Ask {...ask} onYes={() => { setAsking(false); onYes(); }} onNo={() => setAsking(false)} />;
}
export function Ask({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return <div className="ask" role="alert"><p>{text}</p><button className="danger" onClick={onYes}>{yes}</button><button onClick={onNo}>{no}</button></div>;
}

/** 아래에서 올라오는 창. 바깥을 누르면 닫힌다 */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet">
        <div className="title"><h2>{title}</h2><button onClick={onClose}>닫기</button></div>
        {children}
      </div>
    </dialog>
  );
}
