import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, RotateCcw, Star } from 'lucide-react';
import { DAYS, type Day } from '../data/days';
import { TOOLS, type ToolId } from '../data/tools';
import { sound } from '../utils/sound';
import { ToolChip } from './ToolChip';
import type { DayResult } from './Desk';

export const MUECOS_URL = 'https://lukasroeseler.github.io/MueCOS-Infomodule/';

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="desk scroll-soft h-[100dvh] overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-[640px] flex-col justify-center px-4 py-8">{children}</div>
    </div>
  );
}

function Sheet({ children, tilt = -0.6, className = '' }: { children: ReactNode; tilt?: number; className?: string }) {
  return (
    <div
      className={`sheet-in paper rounded-[3px] px-5 py-6 sm:px-9 sm:py-8 ${className}`}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function Stars({ n, size = 18, animate = false }: { n: number; size?: number; animate?: boolean }) {
  const [shown, setShown] = useState(animate ? 0 : n);
  useEffect(() => {
    if (!animate) return;
    const ts = [0, 1, 2].filter((i) => i < n).map((i) =>
      setTimeout(() => {
        setShown(i + 1);
        sound.playStar(i);
      }, 450 + i * 380)
    );
    return () => ts.forEach(clearTimeout);
  }, [animate, n]);
  return (
    <div className="flex gap-1" aria-label={`${n} von 3 Sternen`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`inline-block ${i < shown && animate ? 'star-pop' : ''}`}>
          <Star
            size={size}
            strokeWidth={2.2}
            fill={i < shown ? '#e8590c' : 'transparent'}
            color={i < shown ? '#e8590c' : '#a89a80'}
          />
        </span>
      ))}
    </div>
  );
}

// ───────────────────────── Title ─────────────────────────
export function TitleScreen({
  stars,
  nextDay,
  onPlay,
  onPick,
  onHowTo,
}: {
  stars: Record<number, number>;
  nextDay: number;
  onPlay: () => void;
  onPick: (idx: number) => void;
  onHowTo: () => void;
}) {
  return (
    <Shell>
      <Sheet tilt={-1.4} className="relative overflow-hidden">
        <div className="f-cond text-[12px] text-[#9a8b70]">Uni-Helpdesk · Zimmer 0.17</div>
        <h1 className="m-0 mt-1 text-[clamp(56px,17vw,104px)] font-black uppercase leading-[0.86] tracking-tight text-[var(--ink)] [font-stretch:68%]">
          Open
          <br />
          Desk
        </h1>
        <p className="f-doc mb-0 mt-4 max-w-[30ch] text-[15px] leading-snug text-[#5d523f] sm:text-[16px]">
          Forschende bringen dir ihre Pläne, Daten und Texte. Du machst sie fit für offene Wissenschaft.
        </p>
        <div className="pointer-events-none absolute right-3 top-8 sm:right-8 sm:top-10">
          <div className="imprint-in" style={{ '--d': '0.45s', '--r': '-14deg' } as CSSProperties}>
            <div className="imprint px-3 py-0.5 text-[26px] text-[var(--accent)] sm:text-[34px]">Geöffnet</div>
          </div>
        </div>
      </Sheet>

      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <button className="btn btn-primary flex-1 text-[17px]" onClick={onPlay}>
          {nextDay === 0 && !Object.keys(stars).length ? 'Schicht beginnen' : `Weiter · Tag ${nextDay + 1}`}
          <ArrowRight size={20} />
        </button>
        <button className="btn btn-ghost" onClick={onHowTo}>
          Anleitung
        </button>
      </div>

      <div className="mt-7">
        <div className="f-cond mb-2 text-[12px] text-[#7f8b87]">Tag wählen</div>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {DAYS.map((d, i) => (
            <button
              key={d.id}
              onClick={() => onPick(i)}
              className="group rounded-md bg-white/[0.05] px-1 pb-2 pt-2 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition hover:bg-white/[0.1]"
            >
              <div className="f-cond text-[20px] leading-none text-white sm:text-[24px]">{d.id}</div>
              <div className="mt-1 truncate text-[10.5px] text-[#b8c0bd] sm:text-[12px]">{d.title}</div>
              <div className="mt-1.5 flex justify-center">
                <Stars n={stars[d.id] ?? 0} size={11} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-8 text-center text-[12px] text-[#6f7c78]">
        Inhalte nach den{' '}
        <a className="underline decoration-white/25 underline-offset-2 hover:text-[#cfc7b6]" href={MUECOS_URL} target="_blank" rel="noreferrer">
          MüCOS-Infomodulen
        </a>{' '}
        · Münster Center for Open Science
      </p>
    </Shell>
  );
}

// ───────────────────────── How to play ─────────────────────────
export function HowToScreen({ onGo }: { onGo: () => void }) {
  const Step = ({ n, children, label }: { n: number; children: ReactNode; label: string }) => (
    <div className="grid grid-cols-[28px_1fr] gap-3 border-b-2 border-dashed border-[#ddd1b9] py-4 last:border-0">
      <div className="f-cond text-[28px] leading-none text-[var(--accent)]">{n}</div>
      <div>
        <div className="mb-2 text-[16px] font-bold text-[var(--ink)] sm:text-[17px]">{label}</div>
        {children}
      </div>
    </div>
  );
  return (
    <Shell>
      <Sheet>
        <div className="f-cond text-[13px] text-[#9a8b70]">So geht's</div>
        <Step n={1} label="Werkzeug wählen">
          <div className="flex gap-2">
            <ToolChip id="praereg" small on />
            <ToolChip id="power" small />
            <ToolChip id="plan" small />
          </div>
        </Step>
        <Step n={2} label="Textstelle antippen, die damit besser wird">
          <div className="f-doc text-[15px] leading-relaxed">
            <span className="strike">Wir erheben, bis es signifikant ist.</span>
            <br />
            <span className="text-[var(--pen)]">N = 128 laut Poweranalyse.</span>
          </div>
        </Step>
        <Step n={3} label="Fertig? Stempel nehmen und aufs Papier drücken – wohin du willst.">
          <div className="imprint inline-block -rotate-6 px-3 text-[24px] text-[var(--accent)]">Freigegeben</div>
        </Step>
        <ul className="m-0 mt-2 list-none space-y-1 p-0 text-[13.5px] text-[#5d523f]">
          <li>Nicht alles ist falsch – manches passt schon so.</li>
          <li>Treffer in Serie: bis ×4. Daneben: −25. Übersehen: −50.</li>
          <li className="hidden sm:list-item">PC: Werkzeuge auch ziehen oder Tasten 1–8 · Enter = freigeben.</li>
        </ul>
      </Sheet>
      <button className="btn btn-primary mt-6 text-[17px]" onClick={onGo}>
        Los geht's <ArrowRight size={20} />
      </button>
    </Shell>
  );
}

// ───────────────────────── Day intro ─────────────────────────
export function DayIntro({ day, onGo }: { day: Day; onGo: () => void }) {
  return (
    <Shell>
      <div className="note-in">
        <div className="f-cond text-[14px] text-[#e8590c]">Tag {day.id}</div>
        <h2 className="m-0 text-[clamp(44px,12vw,72px)] font-black uppercase leading-[0.9] text-white [font-stretch:68%]">
          {day.title}
        </h2>
        <div className="mt-1 text-[15px] text-[#9fa9a5]">
          {day.phase} · {day.docs.length} Fälle
        </div>
      </div>

      <div className="mt-7 space-y-2.5">
        {day.tools.map((id: ToolId, i) => (
          <div
            key={id}
            className="note-in flex items-center gap-3.5"
            style={{ '--d': `${0.15 + i * 0.07}s` } as CSSProperties}
          >
            <ToolChip id={id} small />
            <div className="text-[14.5px] leading-snug text-[#d9d2c3] sm:text-[15.5px]">{TOOLS[id].desc}</div>
          </div>
        ))}
      </div>

      <button className="btn btn-primary mt-8 text-[17px]" onClick={onGo}>
        Schicht beginnen <ArrowRight size={20} />
      </button>
    </Shell>
  );
}

// ───────────────────────── Report ─────────────────────────
export const starsFor = (r: DayResult) =>
  r.missed.length === 0 && r.mistakes <= 1 && r.hints === 0 ? 3 : r.missed.length <= 1 && r.mistakes <= 4 ? 2 : 1;

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function ReportScreen({
  result,
  isLast,
  onRetry,
  onNext,
}: {
  result: DayResult;
  isLast: boolean;
  onRetry: () => void;
  onNext: () => void;
}) {
  const stars = starsFor(result);
  const day = DAYS.find((d) => d.id === result.dayId)!;
  const Row = ({ k, v }: { k: string; v: ReactNode }) => (
    <div className="flex items-baseline gap-2">
      <span>{k}</span>
      <span className="flex-1 translate-y-[-3px] border-b-2 border-dotted border-[#cdbf9f]" />
      <span className="tnum font-bold">{v}</span>
    </div>
  );
  return (
    <Shell>
      <Sheet>
        <div className="flex items-start justify-between">
          <div>
            <div className="f-cond text-[13px] text-[#9a8b70]">Schichtbericht · Tag {day.id}</div>
            <div className="mt-0.5 text-[26px] font-black uppercase leading-none text-[var(--ink)] [font-stretch:70%]">
              {day.title}
            </div>
          </div>
          <Stars n={stars} size={26} animate />
        </div>

        <div className="f-doc mt-5 space-y-1.5 text-[15px] sm:text-[16px]">
          <Row k="Verbessert" v={`${result.found} / ${result.total}`} />
          <Row k="Daneben" v={result.mistakes} />
          <Row k="Tipps" v={result.hints} />
          <Row k="Zeit" v={fmtTime(result.seconds)} />
          <Row k="Punkte" v={result.score.toLocaleString('de-DE')} />
        </div>

        {result.missed.length > 0 && (
          <div className="mt-6">
            <div className="f-cond mb-2 text-[12px] text-[var(--red)]">Übersehen</div>
            <div className="space-y-2">
              {result.missed.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <ToolChip id={m.tool} small className="shrink-0" />
                  <div className="f-hand text-[19px] leading-[1.1] text-[var(--pen)]">{m.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Sheet>

      <div className="mt-6 flex gap-2.5">
        <button className="btn btn-ghost" onClick={onRetry}>
          <RotateCcw size={18} /> Nochmal
        </button>
        <button className="btn btn-primary flex-1 text-[17px]" onClick={onNext}>
          {isLast ? 'Feierabend' : `Tag ${day.id + 1}`} <ArrowRight size={20} />
        </button>
      </div>
    </Shell>
  );
}

// ───────────────────────── Ending ─────────────────────────
export function EndScreen({ stars, onHome }: { stars: Record<number, number>; onHome: () => void }) {
  const all = Object.keys(TOOLS) as ToolId[];
  const total = DAYS.reduce((n, d) => n + (stars[d.id] ?? 0), 0);
  return (
    <Shell>
      <Sheet tilt={1}>
        <div className="f-cond text-[13px] text-[#9a8b70]">17:00 Uhr</div>
        <div className="mt-1 text-[clamp(40px,11vw,60px)] font-black uppercase leading-[0.9] text-[var(--ink)] [font-stretch:68%]">
          Feierabend
        </div>
        <p className="f-doc mt-3 text-[15px] text-[#5d523f]">
          {all.length} Open-Science-Werkzeuge, {DAYS.reduce((n, d) => n + d.docs.length, 0)} Fälle,{' '}
          {total} von {DAYS.length * 3} Sternen.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {all.map((id) => (
            <ToolChip key={id} id={id} small />
          ))}
        </div>
        <a
          className="f-hand mt-5 inline-block text-[22px] text-[var(--pen)] underline decoration-1 underline-offset-4"
          href={MUECOS_URL}
          target="_blank"
          rel="noreferrer"
        >
          Alles zum Nachlesen: MüCOS-Infomodule →
        </a>
      </Sheet>
      <button className="btn btn-primary mt-6 text-[17px]" onClick={onHome}>
        Zum Titel
      </button>
    </Shell>
  );
}
