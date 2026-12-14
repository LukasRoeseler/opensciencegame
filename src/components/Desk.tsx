import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, CircleHelp, House, Lightbulb, Stamp, Volume2, VolumeX, X } from 'lucide-react';
import { issueCount, type Day, type Doc, type Seg } from '../data/days';
import { TOOLS, confusionNote, type ToolId } from '../data/tools';
import { sound } from '../utils/sound';
import { ToolChip, ToolGuide } from './ToolChip';

export interface MissedItem {
  kind: string;
  original: string;
  to: string;
  note: string;
  tool: ToolId;
}

export interface DayResult {
  dayId: number;
  score: number;
  found: number;
  total: number;
  mistakes: number;
  hints: number;
  missed: MissedItem[];
  seconds: number;
}

interface Props {
  day: Day;
  tutorial: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onDone: (r: DayResult) => void;
  onTutorialDone: () => void;
}

type Stage = 'work' | 'stamped' | 'review';
interface StampHit {
  x: number;
  y: number;
  rot: number;
  missed: number;
  id: number;
}
/** ms from pressing until the rubber hits the paper (matches .stamp-press keyframes) */
const IMPACT = 150;
interface Pop {
  id: number;
  x: number;
  y: number;
  text: string;
  bad?: boolean;
}

const GENERIC_OK = ['Hier ist alles in Ordnung.', 'Das passt schon so.', 'Kein Handlungsbedarf.'];
const vibrate = (p: number | number[]) => {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(p);
};
const keyOf = (pi: number, si: number) => `${pi}.${si}`;
const segAt = (doc: Doc, key: string): Seg | undefined => {
  const [pi, si] = key.split('.').map(Number);
  return doc.body[pi]?.segs[si];
};
const tiltFor = (id: string) => ((id.charCodeAt(0) * 7 + id.charCodeAt(1) * 13) % 21) / 10 - 1; // -1 … +1 deg

export function Desk({ day, tutorial, muted, onToggleMute, onExit, onDone, onTutorialDone }: Props) {
  const [docIdx, setDocIdx] = useState(0);
  const doc = day.docs[docIdx];

  const [fixed, setFixed] = useState<Record<string, true>>({});
  const [missedKeys, setMissedKeys] = useState<string[]>([]);
  const [fixNotes, setFixNotes] = useState<Record<number, { key: string; text: string }[]>>({});
  const [err, setErr] = useState<{ pi: number; text: string; id: number } | null>(null);
  const [armed, setArmed] = useState<ToolId | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [lastFixed, setLastFixed] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>('work');
  const [thump, setThump] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [pops, setPops] = useState<Pop[]>([]);
  const [drag, setDrag] = useState<{ tool: ToolId; x: number; y: number } | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);
  const [tut, setTut] = useState(tutorial ? 0 : -1);
  const [stampArmed, setStampArmed] = useState(false);
  const [stampAt, setStampAt] = useState<StampHit | null>(null);
  const [stampHover, setStampHover] = useState<{ x: number; y: number } | null>(null);
  const [stampDrag, setStampDrag] = useState<{ x: number; y: number } | null>(null);
  const [hit, setHit] = useState(false);
  const [help, setHelp] = useState(false);

  const stats = useRef({ found: 0, mistakes: 0, hints: 0, missed: [] as MissedItem[], start: Date.now() });
  const docStart = useRef(Date.now());
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const segEls = useRef<Record<string, HTMLSpanElement | null>>({});
  const dragRef = useRef<{ tool: ToolId; sx: number; sy: number; moved: boolean } | null>(null);
  const popId = useRef(0);
  const articleRef = useRef<HTMLElement | null>(null);
  const stampDragRef = useRef<{ sx: number; sy: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const issues = useMemo(() => {
    const out: string[] = [];
    doc.body.forEach((para, pi) => para.segs.forEach((sg, si) => sg.fix && out.push(keyOf(pi, si))));
    return out;
  }, [doc]);
  const openCount = issues.filter((k) => !fixed[k]).length;
  const allFixed = openCount === 0;

  // reset per document
  useEffect(() => {
    setFixed({});
    setMissedKeys([]);
    setFixNotes({});
    setErr(null);
    setArmed(null);
    setPicked(null);
    setHintKey(null);
    setLastFixed(null);
    setStage('work');
    setThump(false);
    setLeaving(false);
    setStampArmed(false);
    setStampAt(null);
    setStampHover(null);
    setHit(false);
    docStart.current = Date.now();
    scrollRef.current?.scrollTo({ top: 0 });
    sound.playPaper();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docIdx]);

  useEffect(() => {
    if (tut === 2 && allFixed) setTut(3);
  }, [tut, allFixed]);

  const pop = (key: string | null, text: string, bad = false, fallback?: { x: number; y: number }) => {
    const el = key ? segEls.current[key] : null;
    const r = el?.getBoundingClientRect();
    const x = r ? Math.min(Math.max(r.left + r.width / 2, 50), window.innerWidth - 50) : fallback?.x ?? window.innerWidth / 2;
    const y = r ? r.top : fallback?.y ?? window.innerHeight / 2;
    const id = ++popId.current;
    setPops((p) => [...p, { id, x, y, text, bad }]);
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 1100);
  };

  const apply = (tool: ToolId, key: string) => {
    if (stage !== 'work' || fixed[key]) return;
    const seg = segAt(doc, key);
    if (!seg) return;
    const pi = Number(key.split('.')[0]);
    setPicked(null);

    if (seg.fix && seg.fix.tools.includes(tool)) {
      const nc = combo + 1;
      const mult = Math.min(nc, 4);
      const gain = 100 * mult;
      setCombo(nc);
      setScore((s) => s + gain);
      stats.current.found += 1;
      setFixed((m) => ({ ...m, [key]: true }));
      setLastFixed(key);
      setFixNotes((n) => ({ ...n, [pi]: [...(n[pi] ?? []), { key, text: seg.fix!.note }] }));
      if (err?.pi === pi) setErr(null);
      if (hintKey === key) setHintKey(null);
      pop(key, mult > 1 ? `+${gain}  ×${mult}` : `+${gain}`);
      sound.playMarker();
      setTimeout(() => sound.playSuccessStep(nc), 110);
      vibrate(12);
      if (tut >= 0 && tut < 2) setTut(2);
    } else {
      setCombo(0);
      setScore((s) => Math.max(0, s - 25));
      stats.current.mistakes += 1;
      const text = seg.fix
        ? confusionNote(tool, seg.fix.tools[0])
        : seg.ok ?? GENERIC_OK[Math.floor(Math.random() * GENERIC_OK.length)];
      setErr({ pi, text, id: Date.now() });
      setShakeKey(key);
      setTimeout(() => setShakeKey((k) => (k === key ? null : k)), 400);
      pop(key, '−25', true);
      sound.playNudge();
      vibrate([18, 40, 18]);
    }
  };

  // error note fades after a while
  useEffect(() => {
    if (!err) return;
    const t = setTimeout(() => setErr((e) => (e?.id === err.id ? null : e)), 3400);
    return () => clearTimeout(t);
  }, [err]);

  const finishDay = () => {
    const s = stats.current;
    onDone({
      dayId: day.id,
      score,
      found: s.found,
      total: day.docs.reduce((n, d) => n + issueCount(d), 0),
      mistakes: s.mistakes,
      hints: s.hints,
      missed: s.missed,
      seconds: Math.round((Date.now() - s.start) / 1000),
    });
  };

  const nextDoc = () => {
    if (docIdx + 1 < day.docs.length) {
      setLeaving(true);
      sound.playPaper();
      setTimeout(() => setDocIdx((i) => i + 1), 360);
    } else finishDay();
  };

  /** article-relative point, clamped so the imprint stays on the sheet */
  const toPaper = (cx: number, cy: number) => {
    const a = articleRef.current;
    if (!a) return null;
    const r = a.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    const half = Math.min(115, r.width / 2);
    return {
      x: Math.min(Math.max(cx - r.left, half), r.width - half),
      y: Math.min(Math.max(cy - r.top, 40), r.height - 34),
    };
  };

  const defaultSpot = () => {
    const a = articleRef.current;
    if (!a) return { x: 200, y: 200 };
    const r = a.getBoundingClientRect();
    const top = Math.max(r.top, 60);
    const bottom = Math.min(r.bottom, window.innerHeight - 190);
    return { x: r.width / 2, y: Math.max(40, (top + bottom) / 2 - r.top) };
  };

  const pressStamp = (pos?: { x: number; y: number }) => {
    if (stage !== 'work') return;
    const spot = pos ?? defaultSpot();
    const open = issues.filter((k) => !fixed[k]);
    const perfect = open.length === 0;
    setStage('stamped');
    setArmed(null);
    setPicked(null);
    setHintKey(null);
    setStampArmed(false);
    setStampHover(null);
    setStampAt({ ...spot, rot: -15 + Math.random() * 17, missed: open.length, id: Date.now() });
    sound.playStampDown();
    if (tut >= 0) {
      setTut(-1);
      onTutorialDone();
    }

    const r = articleRef.current?.getBoundingClientRect();
    const at = r ? { x: r.left + spot.x, y: r.top + spot.y - 40 } : undefined;

    setTimeout(() => {
      sound.playStampHit(perfect);
      vibrate(perfect ? [35, 30, 20] : 60);
      setThump(true);
      setHit(true);
      setTimeout(() => setHit(false), 300);
      if (!perfect) setMissedKeys(open);
    }, IMPACT);

    if (perfect) {
      const secs = (Date.now() - docStart.current) / 1000;
      const bonus = Math.min(200, Math.max(0, Math.round(((100 - secs) * 2) / 10) * 10));
      if (bonus > 0) {
        setScore((s) => s + bonus);
        setTimeout(() => pop(null, `Tempo +${bonus}`, false, at), IMPACT + 260);
      }
      setTimeout(nextDoc, 1550);
    } else {
      const penalty = 50 * open.length;
      setScore((s) => Math.max(0, s - penalty));
      setCombo(0);
      setTimeout(() => pop(null, `−${penalty}`, true, at), IMPACT + 260);
      open.forEach((k) => {
        const sg = segAt(doc, k)!;
        stats.current.missed.push({ kind: doc.kind, original: sg.t, to: sg.fix!.to, note: sg.fix!.note, tool: sg.fix!.tools[0] });
      });
      setTimeout(() => setStage('review'), IMPACT + 650);
    }
  };

  const onBigStamp = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (stage === 'review') {
      sound.playClick();
      nextDoc();
      return;
    }
    if (stage !== 'work') return;
    if (stampArmed) {
      pressStamp();
      return;
    }
    sound.playStampLift();
    setStampArmed(true);
    setArmed(null);
    setPicked(null);
  };

  const bigStampHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (stage !== 'work') return;
      stampDragRef.current = { sx: e.clientX, sy: e.clientY, moved: false };
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* synthetic events */
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = stampDragRef.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) {
        d.moved = true;
        sound.playStampLift();
        setArmed(null);
        setPicked(null);
      }
      if (d.moved) {
        setStampDrag({ x: e.clientX, y: e.clientY });
        setStampHover(toPaper(e.clientX, e.clientY));
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = stampDragRef.current;
      stampDragRef.current = null;
      if (!d?.moved) return;
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 80);
      setStampDrag(null);
      setStampHover(null);
      const p = toPaper(e.clientX, e.clientY);
      if (p) pressStamp(p);
    },
    onPointerCancel: () => {
      stampDragRef.current = null;
      setStampDrag(null);
      setStampHover(null);
    },
  };

  const takeHint = () => {
    if (stage !== 'work') return;
    const k = issues.find((i) => !fixed[i]);
    if (!k) return;
    sound.playClick();
    if (hintKey !== k) {
      stats.current.hints += 1;
      setScore((s) => Math.max(0, s - 50));
      pop(k, '−50 Tipp', true);
    }
    setHintKey(k);
    segEls.current[k]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const onToolTap = (tool: ToolId) => {
    if (stage === 'review') return;
    sound.playClick();
    setStampArmed(false);
    setStampHover(null);
    if (picked) {
      apply(tool, picked);
      return;
    }
    setArmed((a) => (a === tool ? null : tool));
    if (tut === 0) setTut(1);
  };

  const onSegTap = (key: string) => {
    if (stage !== 'work' || fixed[key] || stampArmed) return;
    if (armed) {
      apply(armed, key);
    } else {
      sound.playPaper();
      setPicked((p) => (p === key ? null : key));
      if (tut === 0) setTut(1);
    }
  };

  // ── drag & drop of tools ─────────────────────────────
  const segUnder = (x: number, y: number) =>
    (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('[data-seg]')?.getAttribute('data-seg') ?? null;

  const toolHandlers = (tool: ToolId) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (stage === 'review') return;
      dragRef.current = { tool, sx: e.clientX, sy: e.clientY, moved: false };
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* synthetic events */
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) d.moved = true;
      if (d.moved) {
        setDrag({ tool: d.tool, x: e.clientX, y: e.clientY });
        setDropKey(segUnder(e.clientX, e.clientY));
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d) return;
      if (d.moved) {
        const k = segUnder(e.clientX, e.clientY);
        setDrag(null);
        setDropKey(null);
        if (k) {
          setPicked(null);
          apply(d.tool, k);
        }
      } else onToolTap(d.tool);
    },
    onPointerCancel: () => {
      dragRef.current = null;
      setDrag(null);
      setDropKey(null);
    },
  });

  // ── keyboard ─────────────────────────────
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= day.tools.length) onToolTap(day.tools[n - 1]);
    else if (e.key === 'Enter') {
      if (stage === 'review') onBigStamp();
      else pressStamp();
    }
    else if (e.key === 'Escape') {
      setArmed(null);
      setPicked(null);
      setStampArmed(false);
      setStampHover(null);
    } else if (e.key.toLowerCase() === 'h') takeHint();
    else if (e.key === '?') setHelp((h) => !h);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const tilt = tiltFor(doc.id);
  const armedTool = armed ? TOOLS[armed] : null;
  const colsM = day.tools.length <= 4 ? day.tools.length : Math.ceil(day.tools.length / 2);

  const coachText =
    tut === 0
      ? 'Wähle ein Werkzeug – oder tippe zuerst auf eine Textstelle.'
      : tut === 1
        ? armed
          ? 'Jetzt die Stelle im Text antippen, die damit besser wird.'
          : 'Welches Werkzeug passt? Tippe es an.'
        : tut === 2
          ? 'Genau so! Finde die zweite Stelle.'
          : tut === 3
            ? stampArmed
              ? 'Jetzt aufs Papier tippen – wohin du willst!'
              : 'Alles erledigt? Nimm den Stempel und drück ihn aufs Papier!'
            : null;

  return (
    <div className="desk flex h-[100dvh] flex-col overflow-hidden select-none">
      {/* ─── HUD ─── */}
      <header className="relative z-20 flex h-12 shrink-0 items-center gap-1 px-1.5 sm:px-3">
        <button className="iconbtn" onClick={onExit} aria-label="Zum Titel">
          <House size={19} />
        </button>
        <div className="f-cond ml-1 truncate text-[13px] text-[#cfc7b6]">
          Tag {day.id} <span className="text-[#6f7c78]">·</span> {day.title}
        </div>
        <div className="ml-2 hidden items-center gap-1 sm:flex" aria-hidden>
          {day.docs.map((d, i) => (
            <span
              key={d.id}
              className={`h-2 w-4 rounded-[2px] ${
                i < docIdx ? 'bg-[#e8590c]' : i === docIdx ? 'bg-[#efe8d8]' : 'bg-white/15'
              }`}
            />
          ))}
        </div>
        <div className="tnum ml-1 text-[12px] text-[#8c9894] sm:hidden">
          {docIdx + 1}/{day.docs.length}
        </div>

        <div className="ml-auto flex items-center gap-1">
          {combo >= 2 && (
            <div key={combo} className="combo-in f-cond rounded bg-[#e8590c] px-1.5 py-0.5 text-[13px] text-white">
              ×{Math.min(combo, 4)}
            </div>
          )}
          <div className="f-cond tnum min-w-[64px] text-right text-[20px] text-white">{score}</div>
          <button className="iconbtn" onClick={() => setHelp(true)} aria-label="Welches Werkzeug wann?" title="Welches Werkzeug wann? (?)">
            <CircleHelp size={19} />
          </button>
          <button className="iconbtn" onClick={takeHint} aria-label="Tipp (−50)" title="Tipp (−50 Punkte, Taste H)">
            <Lightbulb size={19} />
          </button>
          <button className="iconbtn" onClick={onToggleMute} aria-label={muted ? 'Ton an' : 'Ton aus'}>
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
        </div>
      </header>

      {/* ─── paper ─── */}
      <main ref={scrollRef} className={`scroll-soft relative flex-1 overflow-y-auto overflow-x-hidden ${hit ? 'hit-shake' : ''}`}>
        <div className="mx-auto w-full max-w-[720px] px-3 pb-10 pt-3 sm:px-6 sm:pt-6">
          <div
            key={doc.id}
            className={leaving ? 'paper-out' : 'paper-in'}
            style={{ '--tilt': `${tilt}deg` } as CSSProperties}
          >
            {/* request note */}
            <div className="relative z-10 -mb-3 ml-auto mr-2 w-fit max-w-[78%] sm:max-w-[300px]">
              <div className="postit f-hand rotate-[2.5deg] px-3 pb-1.5 pt-1 text-[19px] leading-[1.15] sm:text-[21px]">
                {doc.note}
              </div>
            </div>

            <article
              ref={articleRef}
              className={`paper rounded-[3px] px-4 pb-7 pt-6 sm:px-10 sm:pb-10 sm:pt-8 ${thump ? 'thump' : ''} ${
                armed ? 'armed' : ''
              } ${stampArmed ? 'stamp-armed' : ''} ${stampArmed && stampHover ? 'stamp-hovering' : ''}`}
              style={{ '--tool': armedTool?.color } as CSSProperties}
              onClick={(e) => {
                if (!stampArmed || stage !== 'work') return;
                const p = toPaper(e.clientX, e.clientY);
                if (p) pressStamp(p);
              }}
              onPointerMove={(e) => {
                if (stampArmed && e.pointerType === 'mouse') setStampHover(toPaper(e.clientX, e.clientY));
              }}
              onPointerLeave={() => {
                if (!stampDrag) setStampHover(null);
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="f-cond text-[12.5px] text-[#7d6e55] sm:text-[13.5px]">{doc.kind}</div>
                <div className="flex shrink-0 gap-1 pt-0.5" aria-label={`${openCount} offene Stellen`}>
                  {issues.map((k) => (
                    <span
                      key={k}
                      className={`h-3 w-3 rounded-full border-2 transition-colors ${
                        fixed[k]
                          ? 'border-[var(--pen)] bg-[var(--pen)]'
                          : missedKeys.includes(k)
                            ? 'border-[var(--red)] bg-[var(--red)]'
                            : 'border-[#a89a80]'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="f-doc mt-1 text-[13px] text-[#6b5f4b] sm:text-[14px]">Von: {doc.from}</div>
              <div className="my-4 border-t-2 border-dashed border-[#d8ccb4]" />

              <div className="f-doc text-[15.5px] leading-[1.62] sm:text-[17.5px]">
                {doc.body.map((para, pi) => (
                  <div key={pi} className="mb-3.5 last:mb-0">
                    {para.label && (
                      <div className="f-cond mb-0.5 text-[10.5px] text-[#9a8b70] sm:text-[11px]">{para.label}</div>
                    )}
                    <p className="m-0">
                      {para.segs.map((sg, si) => {
                        const k = keyOf(pi, si);
                        const gap = si > 0 && !/^[.,;:!?)]/.test(sg.t) ? ' ' : '';
                        if (fixed[k] && sg.fix) {
                          return (
                            <span key={k}>
                              {gap}
                              <span className="seg done">
                                <FixedText from={sg.t} to={sg.fix.to} animate={k === lastFixed} />
                              </span>
                            </span>
                          );
                        }
                        if (missedKeys.includes(k) && sg.fix) {
                          return (
                            <span key={k}>
                              {gap}
                              <span className="seg missed">
                                <span className="strike">{sg.t}</span> {sg.fix.to}
                              </span>
                            </span>
                          );
                        }
                        const cls = [
                          'seg',
                          picked === k && 'picked',
                          hintKey === k && 'hint',
                          shakeKey === k && 'shake',
                          dropKey === k && 'drop',
                        ]
                          .filter(Boolean)
                          .join(' ');
                        return (
                          <span key={k}>
                            {gap}
                            <span
                              ref={(el) => {
                                segEls.current[k] = el;
                              }}
                              data-seg={stage === 'work' ? k : undefined}
                              className={stage === 'work' ? cls : ''}
                              style={drag ? ({ '--tool': TOOLS[drag.tool].color } as CSSProperties) : undefined}
                              onClick={() => onSegTap(k)}
                              role={stage === 'work' ? 'button' : undefined}
                            >
                              {sg.t}
                            </span>
                          </span>
                        );
                      })}
                    </p>

                    {/* handwritten margin notes */}
                    {(fixNotes[pi] ?? []).map((n) => (
                      <div
                        key={n.key}
                        className="note-in f-hand mt-0.5 text-[19px] leading-[1.15] text-[var(--pen)] sm:text-[21px]"
                        style={{ '--d': '0.35s' } as CSSProperties}
                      >
                        ↳ {n.text}
                      </div>
                    ))}
                    {missedKeys
                      .filter((k) => Number(k.split('.')[0]) === pi)
                      .map((k) => (
                        <div
                          key={k}
                          className="note-in f-hand mt-0.5 text-[19px] leading-[1.15] text-[var(--red)] sm:text-[21px]"
                        >
                          ↳ übersehen: {segAt(doc, k)?.fix?.note}
                        </div>
                      ))}
                    {err?.pi === pi && (
                      <div
                        key={err.id}
                        className="note-in f-hand mt-0.5 text-[19px] leading-[1.15] text-[var(--red)] sm:text-[21px]"
                      >
                        ✗ {err.text}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* where the stamp would land */}
              {stage === 'work' && stampHover && (stampArmed || stampDrag) && (
                <div
                  className="pointer-events-none absolute z-10"
                  style={{ left: stampHover.x, top: stampHover.y, transform: 'translate(-50%, -50%) rotate(-8deg)' }}
                >
                  <Imprint missed={openCount} ghost />
                  {!stampDrag && (
                    <div className="stamp-hover absolute left-1/2 top-1/2">
                      <RubberStamp missed={openCount} />
                    </div>
                  )}
                </div>
              )}

              {/* the actual stamp: falls, hits, lifts off – the imprint stays */}
              {stampAt && (
                <div
                  key={stampAt.id}
                  className="pointer-events-none absolute z-10"
                  style={{
                    left: stampAt.x,
                    top: stampAt.y,
                    transform: `translate(-50%, -50%) rotate(${stampAt.rot}deg)`,
                  }}
                >
                  <div className="stamp-ripple" style={{ color: stampAt.missed ? 'var(--red)' : 'var(--accent)' }} />
                  <div className="imprint-hit">
                    <Imprint missed={stampAt.missed} />
                  </div>
                  {SPLATS.map((sp, i) => (
                    <span
                      key={i}
                      className="splat"
                      style={
                        {
                          left: `${50 + sp[0]}%`,
                          top: `${50 + sp[1]}%`,
                          width: sp[2],
                          height: sp[2],
                          background: stampAt.missed ? 'var(--red)' : 'var(--accent)',
                          '--sd': `${IMPACT + i * 12}ms`,
                        } as CSSProperties
                      }
                    />
                  ))}
                  <div className="stamp-press absolute left-1/2 top-1/2">
                    <RubberStamp missed={stampAt.missed} />
                  </div>
                </div>
              )}
            </article>
          </div>
        </div>
      </main>

      {/* ─── tool tray ─── */}
      <footer className="tray relative z-20 shrink-0 px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 sm:px-4 sm:pt-2.5">
        <div className="mx-auto mb-2 flex min-h-5 max-w-[900px] items-center px-1 text-[12.5px] text-[#a9b3af] sm:text-[13px]">
          {coachText && stage === 'work' ? (
            <div key={coachText} className="note-in coach w-full rounded-md px-3 py-1.5 text-center text-[14px] font-semibold">
              {coachText}
            </div>
          ) : stage === 'review' ? (
            <span className="text-[#f0b49a]">Rot markiert: Das hätte noch gefehlt.</span>
          ) : stampArmed && stage === 'work' ? (
            <span className="text-[#f6dd6c]">Stempel bereit – tippe aufs Papier, wo er hin soll.</span>
          ) : armedTool ? (
            <span className="line-clamp-2 leading-snug">
              <b
                className="f-cond mr-1.5 text-[12.5px]"
                style={{ color: armedTool.color === '#3a3a3a' ? '#cfc7b6' : armedTool.color }}
              >
                {armedTool.label} – wann?
              </b>
              {armedTool.when}
            </span>
          ) : picked ? (
            <span>Welches Werkzeug verbessert diese Stelle?</span>
          ) : (
            <span className="text-[#6f7c78]">{day.phase}</span>
          )}
        </div>

        <div className="mx-auto flex max-w-[900px] items-stretch gap-2 sm:gap-4">
          <div className="toolgrid flex-1" style={{ '--cols-m': colsM, '--cols-d': day.tools.length } as CSSProperties}>
            {day.tools.map((id, i) => (
              <ToolChip
                key={id}
                id={id}
                on={armed === id}
                title={`${TOOLS[id].label} (Taste ${i + 1})`}
                aria-label={TOOLS[id].label}
                role="button"
                className={picked && !armed ? 'wiggle' : ''}
                {...toolHandlers(id)}
              />
            ))}
          </div>
          <button
            id="bigstamp"
            onClick={onBigStamp}
            {...bigStampHandlers}
            className={`bigstamp flex w-[80px] shrink-0 touch-none flex-col items-center justify-center gap-1 sm:w-[124px] ${
              (allFixed && stage === 'work') || stage === 'review' ? 'ready' : ''
            } ${stampArmed || stampDrag ? 'lifted' : ''}`}
            aria-label={stage === 'review' ? 'Weiter' : 'Freigeben'}
            title="Antippen und aufs Papier tippen – oder direkt aufs Papier ziehen (Enter: Mitte)"
          >
            {stage === 'review' ? <ArrowRight size={26} /> : <Stamp size={26} />}
            <span className="f-cond text-[11px] sm:text-[13px]">
              {stage === 'review' ? 'Weiter' : stampArmed ? 'Aufs Papier!' : 'Freigeben'}
            </span>
          </button>
        </div>
      </footer>

      {/* floating score pops */}
      <div className="pointer-events-none fixed inset-0 z-50">
        {pops.map((p) => (
          <div
            key={p.id}
            className="pop f-cond absolute whitespace-nowrap text-[22px]"
            style={{
              left: p.x,
              top: p.y - 10,
              color: p.bad ? '#ff7a66' : '#ffd23c',
              textShadow: '0 2px 0 rgba(0,0,0,.55)',
            }}
          >
            {p.text}
          </div>
        ))}
      </div>

      {/* cheat sheet: which tool when */}
      {help && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center" onClick={() => setHelp(false)}>
          <div
            className="note-in desk scroll-soft max-h-[85dvh] w-full max-w-[560px] overflow-y-auto rounded-t-xl px-4 pb-6 pt-4 shadow-2xl sm:rounded-xl sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="f-cond text-[15px] text-white">Welches Werkzeug wann?</div>
              <button className="iconbtn" onClick={() => setHelp(false)} aria-label="Schließen">
                <X size={20} />
              </button>
            </div>
            <ToolGuide rule={day.rule} tools={day.tools} />
          </div>
        </div>
      )}

      {/* big stamp while dragged */}
      {stampDrag && (
        <div className="pointer-events-none fixed z-50" style={{ left: stampDrag.x, top: stampDrag.y }}>
          <div className="stamp-carried">
            <RubberStamp missed={openCount} />
          </div>
        </div>
      )}

      {/* drag ghost */}
      {drag && (
        <div className="pointer-events-none fixed z-50" style={{ left: drag.x - 36, top: drag.y - 52 }}>
          <ToolChip id={drag.tool} on className="w-[72px] rotate-[-6deg] opacity-95" />
        </div>
      )}
    </div>
  );
}

function FixedText({ from, to, animate }: { from: string; to: string; animate: boolean }) {
  const [phase, setPhase] = useState<'strike' | 'type' | 'done'>(animate ? 'strike' : 'done');
  const [n, setN] = useState(animate ? 0 : to.length);

  useEffect(() => {
    if (!animate) return;
    const t1 = setTimeout(() => setPhase('type'), 260);
    return () => clearTimeout(t1);
  }, [animate]);

  useEffect(() => {
    if (phase !== 'type') return;
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setN(i);
      if (i >= to.length) {
        clearInterval(id);
        setPhase('done');
      }
    }, 14);
    return () => clearInterval(id);
  }, [phase, to]);

  if (phase === 'strike') return <span className="strike text-[var(--ink)]">{from}</span>;
  return (
    <>
      {to.slice(0, n)}
      {phase === 'type' && <span className="opacity-50">▍</span>}
    </>
  );
}

const SPLATS: [number, number, number][] = [
  [-52, -38, 6],
  [47, -44, 4],
  [55, 30, 7],
  [-49, 41, 5],
  [-58, 4, 3],
  [60, -6, 4],
  [6, 62, 3],
  [-14, -66, 4],
];

function Imprint({ missed, ghost = false }: { missed: number; ghost?: boolean }) {
  return (
    <div
      className={`imprint whitespace-nowrap px-4 py-1 text-[30px] sm:text-[42px] ${ghost ? 'imprint-ghost' : ''}`}
      style={{ color: missed ? 'var(--red)' : 'var(--accent)' }}
    >
      {missed ? `${missed} übersehen` : 'Freigegeben'}
    </div>
  );
}

function RubberStamp({ missed }: { missed: number }) {
  return (
    <div className="rstamp">
      <div className="rstamp-knob" />
      <div className="rstamp-neck" />
      <div className="rstamp-base">
        <div className="rstamp-rubber" style={{ background: missed ? 'var(--red)' : 'var(--accent)' }} />
      </div>
    </div>
  );
}
