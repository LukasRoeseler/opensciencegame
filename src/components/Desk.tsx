import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, CircleHelp, House, Lightbulb, Stamp, Volume2, VolumeX, X } from 'lucide-react';
import { issueCount, type Day, type Doc, type Seg } from '../data/days';
import { TOOLS, confusionNote, twinsOf, type ToolId } from '../data/tools';
import { sound } from '../utils/sound';
import { ToolGuide } from './ToolChip';

export interface MissedItem {
  kind: string;
  original: string;
  to: string;
  note: string;
  tool: ToolId;
}

export interface DayResult {
  dayId: number;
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

const GENERIC_OK = ['Hier ist alles in Ordnung.', 'Das passt schon so.', 'Kein Handlungsbedarf.'];
const vibrate = (p: number | number[]) => {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(p);
};
const keyOf = (pi: number, si: number) => `${pi}.${si}`;
const segAt = (doc: Doc, key: string): Seg | undefined => {
  const [pi, si] = key.split('.').map(Number);
  return doc.body[pi]?.segs[si];
};

/** small seeded RNG so a passage always offers the same options */
const seeded = (str: string) => {
  let a = 0;
  for (let i = 0; i < str.length; i++) a = (Math.imul(a, 31) + str.charCodeAt(i)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const shuffle = <T,>(xs: T[], rnd: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** 3 answer options: the right problem plus two clearly different ones from today's tools */
const optionsFor = (day: Day, doc: Doc, key: string): ToolId[] => {
  const seg = segAt(doc, key);
  const correct = seg?.fix?.tools[0];
  const banned = new Set<ToolId>([...(seg?.fix?.tools ?? []), ...(correct ? twinsOf(correct) : [])]);
  const rnd = seeded(doc.id + key);
  const others = shuffle(
    day.tools.filter((t) => !banned.has(t)),
    rnd
  );
  return shuffle(correct ? [correct, ...others.slice(0, 2)] : others.slice(0, 3), rnd);
};

interface Note {
  pi: number;
  text: string;
  id: number;
  good?: boolean;
}

export function Desk({ day, tutorial, muted, onToggleMute, onExit, onDone, onTutorialDone }: Props) {
  const [docIdx, setDocIdx] = useState(0);
  const doc = day.docs[docIdx];

  const [fixed, setFixed] = useState<Record<string, ToolId>>({});
  const [missedKeys, setMissedKeys] = useState<string[]>([]);
  const [err, setErr] = useState<Note | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<ToolId[]>([]);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [lastFixed, setLastFixed] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>('work');
  const [thump, setThump] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [streak, setStreak] = useState(0);
  const [tut, setTut] = useState(tutorial ? 0 : -1);
  const [stampArmed, setStampArmed] = useState(false);
  const [stampAt, setStampAt] = useState<StampHit | null>(null);
  const [stampHover, setStampHover] = useState<{ x: number; y: number } | null>(null);
  const [stampDrag, setStampDrag] = useState<{ x: number; y: number } | null>(null);
  const [hit, setHit] = useState(false);
  const [help, setHelp] = useState(false);

  const stats = useRef({ found: 0, mistakes: 0, hints: 0, missed: [] as MissedItem[], start: Date.now() });
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const segEls = useRef<Record<string, HTMLSpanElement | null>>({});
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
  const options = useMemo(() => (picked ? optionsFor(day, doc, picked) : []), [day, doc, picked]);

  // reset per document
  useEffect(() => {
    setFixed({});
    setMissedKeys([]);
    setErr(null);
    setPicked(null);
    setWrong([]);
    setHintKey(null);
    setLastFixed(null);
    setStage('work');
    setThump(false);
    setLeaving(false);
    setStampArmed(false);
    setStampAt(null);
    setStampHover(null);
    setHit(false);
    scrollRef.current?.scrollTo({ top: 0 });
    sound.playPaper();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docIdx]);

  useEffect(() => {
    if (tut === 2 && allFixed) setTut(3);
  }, [tut, allFixed]);

  // keep the chosen passage visible above the answer panel
  useEffect(() => {
    if (!picked) return;
    const t = setTimeout(() => segEls.current[picked]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    return () => clearTimeout(t);
  }, [picked]);

  const close = () => {
    setPicked(null);
    setWrong([]);
  };

  const choose = (tool: ToolId) => {
    const key = picked;
    if (!key || stage !== 'work' || fixed[key]) return;
    const seg = segAt(doc, key);
    if (!seg) return;
    const pi = Number(key.split('.')[0]);

    if (seg.fix && seg.fix.tools.includes(tool)) {
      const n = streak + 1;
      setStreak(n);
      stats.current.found += 1;
      setFixed((m) => ({ ...m, [key]: tool }));
      setLastFixed(key);
      if (err?.pi === pi) setErr(null);
      if (hintKey === key) setHintKey(null);
      close();
      sound.playMarker();
      setTimeout(() => sound.playSuccessStep(n), 110);
      vibrate(12);
      if (tut >= 0 && tut < 2) setTut(2);
    } else {
      setStreak(0);
      stats.current.mistakes += 1;
      const text = seg.fix
        ? confusionNote(tool, seg.fix.tools[0])
        : seg.ok ?? GENERIC_OK[Math.floor(Math.random() * GENERIC_OK.length)];
      setErr({ pi, text, id: Date.now() });
      setWrong((w) => [...w, tool]);
      setShakeKey(key);
      setTimeout(() => setShakeKey((k) => (k === key ? null : k)), 400);
      sound.playNudge();
      vibrate([18, 40, 18]);
      if (!seg.fix) close();
    }
  };

  /** "nothing wrong here" – free; confirms passages that really are fine */
  const looksFine = () => {
    const key = picked;
    if (!key) return;
    const seg = segAt(doc, key);
    sound.playClick();
    if (seg && !seg.fix)
      setErr({ pi: Number(key.split('.')[0]), text: seg.ok ?? 'Stimmt – hier passt alles.', id: Date.now(), good: true });
    close();
  };

  // margin note fades after a while
  useEffect(() => {
    if (!err) return;
    const t = setTimeout(() => setErr((e) => (e?.id === err.id ? null : e)), 3600);
    return () => clearTimeout(t);
  }, [err]);

  const finishDay = () => {
    const s = stats.current;
    onDone({
      dayId: day.id,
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
    const bottom = Math.min(r.bottom, window.innerHeight - 120);
    return { x: r.width / 2, y: Math.max(40, (top + bottom) / 2 - r.top) };
  };

  const pressStamp = (pos?: { x: number; y: number }) => {
    if (stage !== 'work') return;
    const spot = pos ?? defaultSpot();
    const open = issues.filter((k) => !fixed[k]);
    const perfect = open.length === 0;
    setStage('stamped');
    close();
    setHintKey(null);
    setStampArmed(false);
    setStampHover(null);
    setStampAt({ ...spot, rot: -12 + Math.random() * 10, missed: open.length, id: Date.now() });
    sound.playStampDown();
    if (tut >= 0) {
      setTut(-1);
      onTutorialDone();
    }

    setTimeout(() => {
      sound.playStampHit(perfect);
      vibrate(perfect ? [35, 30, 20] : 60);
      setThump(true);
      setHit(true);
      setTimeout(() => setHit(false), 300);
      if (!perfect) setMissedKeys(open);
    }, IMPACT);

    if (perfect) setTimeout(nextDoc, 1550);
    else {
      setStreak(0);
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
    close();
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
        close();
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
    if (hintKey !== k) stats.current.hints += 1;
    setHintKey(k);
    segEls.current[k]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const onSegTap = (key: string) => {
    if (stage !== 'work' || fixed[key] || stampArmed) return;
    if (picked === key) {
      close();
      return;
    }
    sound.playPaper();
    setPicked(key);
    setWrong([]);
    if (tut === 0) setTut(1);
  };

  // ── keyboard ─────────────────────────────
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const n = Number(e.key);
    if (picked && n >= 1 && n <= options.length) choose(options[n - 1]);
    else if (picked && e.key === '0') looksFine();
    else if (e.key === 'Enter') {
      if (stage === 'review') onBigStamp();
      else pressStamp();
    } else if (e.key === 'Escape') {
      close();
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

  const coachText =
    tut === 0 || tut === 1
      ? 'Tippe auf eine Stelle, die nicht stimmt.'
      : tut === 2
        ? 'Genau so! Finde die zweite Stelle.'
        : tut === 3
          ? stampArmed
            ? 'Jetzt aufs Papier tippen – wohin du willst!'
            : 'Alles erledigt? Nimm den Stempel und drück ihn aufs Papier!'
          : null;

  const ToolTag = ({ id }: { id: ToolId }) => (
    <span
      className="f-cond mr-1.5 inline-block translate-y-[-2px] rounded-[3px] px-1.5 py-px align-middle text-[11px] leading-[1.35] text-white sm:text-[12px]"
      style={{ background: TOOLS[id].color }}
    >
      {TOOLS[id].label}
    </span>
  );

  const panelOpen = stage === 'work' && !!picked;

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
          <button className="iconbtn" onClick={() => setHelp(true)} aria-label="Spickzettel" title="Spickzettel (?)">
            <CircleHelp size={19} />
          </button>
          <button className="iconbtn" onClick={takeHint} aria-label="Tipp" title="Tipp: zeigt eine offene Stelle (H)">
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
          <div key={doc.id} className={leaving ? 'paper-out' : 'paper-in'}>
            {/* request note */}
            <div className="relative z-10 -mb-3 ml-auto mr-2 w-fit max-w-[78%] sm:max-w-[300px]">
              <div className="postit f-hand px-3 pb-1.5 pt-1 text-[19px] leading-[1.15] sm:text-[21px]">{doc.note}</div>
            </div>

            <article
              ref={articleRef}
              className={`paper rounded-[3px] px-4 pb-7 pt-6 sm:px-10 sm:pb-10 sm:pt-8 ${thump ? 'thump' : ''} ${
                stampArmed ? 'stamp-armed' : ''
              } ${stampArmed && stampHover ? 'stamp-hovering' : ''}`}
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
                        const cls = ['seg', picked === k && 'picked', hintKey === k && 'hint', shakeKey === k && 'shake']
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
                    {para.segs.map((sg, si) => {
                      const k = keyOf(pi, si);
                      if (fixed[k] && sg.fix)
                        return (
                          <div
                            key={k}
                            className="note-in f-hand mt-1 text-[19px] leading-[1.15] text-[var(--pen)] sm:text-[21px]"
                            style={{ '--d': '0.35s' } as CSSProperties}
                          >
                            ↳ <ToolTag id={fixed[k]} />
                            {sg.fix.note}
                          </div>
                        );
                      if (missedKeys.includes(k) && sg.fix)
                        return (
                          <div key={k} className="note-in f-hand mt-1 text-[19px] leading-[1.15] text-[var(--red)] sm:text-[21px]">
                            ↳ <ToolTag id={sg.fix.tools[0]} />
                            {sg.fix.note}
                          </div>
                        );
                      return null;
                    })}
                    {err?.pi === pi && (
                      <div
                        key={err.id}
                        className={`note-in f-hand mt-0.5 text-[19px] leading-[1.15] sm:text-[21px] ${
                          err.good ? 'text-[var(--pen)]' : 'text-[var(--red)]'
                        }`}
                      >
                        {err.good ? '✓' : '✗'} {err.text}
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

      {/* ─── bottom: answer options, or status + approval stamp ─── */}
      <footer className="tray relative z-20 shrink-0 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 sm:px-4">
        {panelOpen ? (
          <div key={picked} className="note-in mx-auto max-w-[900px]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="f-cond text-[14px] text-white sm:text-[15px]">Was stimmt hier nicht?</div>
              <button
                className="rounded-md px-2.5 py-1 text-[13.5px] font-semibold text-[#b9c3bf] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)] hover:text-white"
                onClick={looksFine}
              >
                Passt doch
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {options.map((id, i) => {
                const T = TOOLS[id];
                const Icon = T.icon;
                return (
                  <button
                    key={id}
                    className={`choice ${wrong.includes(id) ? 'wrong' : ''}`}
                    style={{ '--c': T.color } as CSSProperties}
                    onClick={() => choose(id)}
                    title={`Taste ${i + 1}`}
                  >
                    <span className="choice-ic">
                      <Icon size={19} strokeWidth={2.25} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="choice-txt block text-[14.5px] font-semibold leading-snug sm:text-[15px]">{T.problem}</span>
                      <span className="f-cond mt-0.5 block text-[11px] text-[#8fa09a]">→ {T.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-[900px] items-center gap-3">
            <div className="min-w-0 flex-1 text-[14px] leading-snug text-[#a9b3af]">
              {coachText && stage === 'work' ? (
                <div key={coachText} className="note-in coach rounded-md px-3 py-2 text-[14px] font-semibold">
                  {coachText}
                </div>
              ) : stage === 'review' ? (
                <span className="text-[#f0b49a]">Rot: Das hätte noch gefehlt.</span>
              ) : stampArmed ? (
                <span className="text-[#f6dd6c]">Stempel bereit – tippe aufs Papier.</span>
              ) : allFixed ? (
                <span className="text-[#f6dd6c]">Alles erledigt – freigeben!</span>
              ) : (
                <span>Stelle antippen, die nicht stimmt.</span>
              )}
            </div>
            <button
              id="bigstamp"
              onClick={onBigStamp}
              {...bigStampHandlers}
              className={`bigstamp flex h-[58px] w-[132px] shrink-0 touch-none items-center justify-center gap-2 sm:w-[160px] ${
                (allFixed && stage === 'work') || stage === 'review' ? 'ready' : ''
              } ${stampArmed || stampDrag ? 'lifted' : ''}`}
              aria-label={stage === 'review' ? 'Weiter' : 'Freigeben'}
              title="Antippen und aufs Papier tippen – oder direkt aufs Papier ziehen (Enter: Mitte)"
            >
              {stage === 'review' ? <ArrowRight size={24} /> : <Stamp size={24} />}
              <span className="f-cond text-[13px] sm:text-[14px]">
                {stage === 'review' ? 'Weiter' : stampArmed ? 'Aufs Papier!' : 'Freigeben'}
              </span>
            </button>
          </div>
        )}
      </footer>

      {/* cheat sheet */}
      {help && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center" onClick={() => setHelp(false)}>
          <div
            className="note-in desk scroll-soft max-h-[85dvh] w-full max-w-[560px] overflow-y-auto rounded-t-xl px-4 pb-6 pt-4 shadow-2xl sm:rounded-xl sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="f-cond text-[15px] text-white">Spickzettel · Tag {day.id}</div>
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
