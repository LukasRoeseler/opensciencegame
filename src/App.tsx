import React, { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookMarked,
  Volume2,
  VolumeX,
  Home,
  Stamp,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { CASES, type Mood } from './data/cases';
import { HANDBOOK_ENTRIES, PHASE_META } from './data/handbook';
import { sound } from './utils/sound';
import { CharacterPortrait } from './components/CharacterPortrait';
import { DeskStamp } from './components/DeskStamp';
import { HandbookModal } from './components/HandbookModal';
import { TitleScreen } from './components/TitleScreen';
import { ShiftSummary } from './components/ShiftSummary';
import { Case1Planning } from './components/cases/Case1Planning';
import { Case2Qualitative } from './components/cases/Case2Qualitative';
import { Case3Repro } from './components/cases/Case3Repro';
import { Case4Publishing } from './components/cases/Case4Publishing';
import { Case5SciComm } from './components/cases/Case5SciComm';

type Screen = 'title' | 'playing' | 'summary';

export function App() {
  const [screen, setScreen] = useState<Screen>('title');
  const [caseIndex, setCaseIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [readyToStamp, setReadyToStamp] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [deskShake, setDeskShake] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'tip' | 'good'; text: string } | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [unlockedHandbookIds, setUnlockedHandbookIds] = useState<string[]>([]);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const dossierRef = useRef<HTMLDivElement | null>(null);

  const currentCase = CASES[caseIndex];
  const phaseMeta = PHASE_META[currentCase.phase];

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.muted = next;
    if (!next) sound.playClick();
  };

  const resetCaseState = useCallback((idx: number) => {
    setCaseIndex(idx);
    setProgress(0);
    setReadyToStamp(false);
    setStamped(false);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartShift = () => {
    const firstIncomplete = CASES.findIndex((c) => !completedIds.includes(c.id));
    resetCaseState(firstIncomplete === -1 ? 0 : firstIncomplete);
    setScreen('playing');
  };

  const handleSelectCase = (idx: number) => {
    resetCaseState(idx);
    setScreen('playing');
  };

  const handleProgressChange = useCallback(
    (
      nextProgress: number,
      isReady: boolean,
      nextFeedback?: { type: 'tip' | 'good'; text: string }
    ) => {
      setProgress(nextProgress);
      setReadyToStamp(isReady);
      if (nextFeedback) {
        setFeedback(nextFeedback);
      }
    },
    []
  );

  const handleStamp = () => {
    if (!readyToStamp || stamped) return;
    sound.playStamp();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(45);
    }
    setStamped(true);
    setDeskShake(true);
    setTimeout(() => setDeskShake(false), 320);

    setCompletedIds((prev) => (prev.includes(currentCase.id) ? prev : [...prev, currentCase.id]));
    setUnlockedHandbookIds((prev) => {
      const merged = new Set([...prev, ...currentCase.unlocksHandbookIds]);
      return Array.from(merged);
    });
    setFeedback({
      type: 'good',
      text: `Stempel sitzt! Neues Wissen im Field Guide freigeschaltet.`,
    });
    if (window.innerWidth < 1024 && dossierRef.current) {
      dossierRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNextCase = () => {
    sound.playPaper();
    if (caseIndex < CASES.length - 1) {
      resetCaseState(caseIndex + 1);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setScreen('summary');
    }
  };

  const handleRestart = () => {
    setCompletedIds([]);
    resetCaseState(0);
    setScreen('playing');
  };

  // Character mood & dynamic speech line
  const mood: Mood = stamped
    ? 'proud'
    : readyToStamp
      ? 'happy'
      : progress >= 40
        ? 'curious'
        : 'thinking';

  const speechLine = stamped
    ? currentCase.character.stampedLine
    : readyToStamp
      ? currentCase.character.readyLine
      : progress >= 40
        ? currentCase.character.midLine
        : currentCase.character.introLine;

  const renderWorkbench = () => {
    const props = { onProgressChange: handleProgressChange, stamped };
    switch (currentCase.id) {
      case 'case-1-planning':
        return <Case1Planning {...props} />;
      case 'case-2-qualitative':
        return <Case2Qualitative {...props} />;
      case 'case-3-repro':
        return <Case3Repro {...props} />;
      case 'case-4-publishing':
        return <Case4Publishing {...props} />;
      case 'case-5-scicomm':
        return <Case5SciComm {...props} />;
      default:
        return null;
    }
  };

  return (
    <>
      {screen === 'title' && (
        <TitleScreen
          onStartShift={handleStartShift}
          onSelectCase={handleSelectCase}
          onOpenHandbook={() => setHandbookOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
          completedIds={completedIds}
        />
      )}

      {screen === 'summary' && (
        <ShiftSummary
          onRestart={handleRestart}
          onOpenHandbook={() => setHandbookOpen(true)}
          unlockedCount={unlockedHandbookIds.length}
          totalHandbook={HANDBOOK_ENTRIES.length}
        />
      )}

      {screen === 'playing' && (
        <div className="min-h-[100dvh] desk-mat flex flex-col overflow-x-hidden">
          {/* Top HUD Bar */}
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d1d20]/90 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setScreen('title');
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-teal-100 transition cursor-pointer"
                  aria-label="Zurück zum Start"
                >
                  <Home className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm sm:text-base tracking-tight text-white leading-none">
                    OPEN DESK
                  </div>
                  <div className="font-mono-code text-[10px] text-teal-200/70 truncate mt-0.5">
                    Phase {currentCase.phase}: {phaseMeta.shortLabel}
                  </div>
                </div>
              </div>

              {/* Case Stepper Pills */}
              <nav className="hidden md:flex items-center gap-1.5" aria-label="Fälle">
                {CASES.map((c, idx) => {
                  const isCurrent = idx === caseIndex;
                  const isDone = completedIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        sound.playPaper();
                        resetCaseState(idx);
                      }}
                      className={`h-8 px-2.5 rounded-lg font-mono-code text-xs font-semibold border transition flex items-center gap-1 cursor-pointer ${
                        isCurrent
                          ? 'bg-emerald-400 text-stone-950 border-emerald-300 shadow-sm'
                          : isDone
                            ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/25'
                            : 'bg-white/5 text-teal-100/70 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <span>{c.order}</span>
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </nav>

              {/* Right Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="md:hidden font-mono-code text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 px-2 py-1 rounded-lg">
                  Fall {currentCase.order}/{CASES.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setHandbookOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-emerald-200 transition cursor-pointer"
                >
                  <BookMarked className="w-4 h-4" />
                  <span className="hidden sm:inline">Field Guide</span>
                  <span className="font-mono-code text-[10px] bg-emerald-400/20 px-1.5 py-0.5 rounded-full">
                    {unlockedHandbookIds.length}/{HANDBOOK_ENTRIES.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-teal-100 transition cursor-pointer"
                  aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}
                >
                  {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
                </button>
              </div>
            </div>
          </header>

          {/* Main Desk Area (Desktop 2-Column, Mobile Stacked) */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            {/* Left Column: Service Counter (Character + Speech + Readiness + Coach Note) */}
            <aside className="lg:col-span-4 space-y-3 sm:space-y-4 lg:sticky lg:top-20">
              {/* Counter Window Card */}
              <div className="rounded-2xl border border-white/15 bg-[#122a2e]/95 p-4 shadow-xl">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`font-mono-code text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${phaseMeta.badgeClass}`}
                  >
                    {phaseMeta.label}
                  </span>
                  <span className="font-mono-code text-[10px] text-teal-200/60">
                    {currentCase.projectCode}
                  </span>
                </div>

                {/* Portrait + Name */}
                <div className="flex items-center gap-3.5">
                  <div className="animate-float-slow">
                    <CharacterPortrait
                      characterId={currentCase.character.id}
                      mood={mood}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-base text-white leading-tight">
                      {currentCase.character.name}
                    </div>
                    <div className="text-xs text-teal-200/75 mt-0.5">
                      {currentCase.character.role}
                    </div>
                    <div className="mt-1.5 inline-block font-mono-code text-[10px] text-teal-100/80 bg-white/10 px-2 py-0.5 rounded">
                      {currentCase.disciplineBadge}
                    </div>
                  </div>
                </div>

                {/* Speech Bubble */}
                <motion.div
                  key={speechLine}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3.5 relative rounded-xl bg-[#f8f3e8] text-stone-800 p-3 text-xs sm:text-[13px] leading-relaxed shadow-inner border border-stone-300/70"
                >
                  „{speechLine}“
                </motion.div>

                {/* Readiness Meter */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-teal-100/90 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                      Open-Science-Status
                    </span>
                    <span className="font-mono-code font-bold text-emerald-300">{progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-black/35 overflow-hidden border border-white/10">
                    <motion.div
                      animate={{ width: `${progress}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                      className={`h-full rounded-full ${
                        progress === 100
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-300'
                          : 'bg-gradient-to-r from-sky-400 to-emerald-400'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Live Constructive Feedback Card */}
              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.div
                    key={feedback.text}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className={`rounded-2xl border p-3.5 text-xs sm:text-[13px] leading-relaxed shadow-lg ${
                      feedback.type === 'good'
                        ? 'border-emerald-400/35 bg-emerald-950/80 text-emerald-100'
                        : 'border-amber-400/40 bg-amber-950/80 text-amber-100'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {feedback.type === 'good' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Desktop Stamp Action Panel */}
              <div className="hidden lg:block rounded-2xl border border-white/15 bg-[#0e2024] p-4 shadow-xl">
                {!stamped ? (
                  <button
                    type="button"
                    disabled={!readyToStamp}
                    onClick={handleStamp}
                    className={`w-full flex items-center justify-center gap-2.5 rounded-xl py-3.5 px-4 font-bold text-sm transition cursor-pointer ${
                      readyToStamp
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 shadow-lg shadow-emerald-500/25 active:scale-[0.98]'
                        : 'bg-white/10 text-teal-100/45 cursor-not-allowed'
                    }`}
                  >
                    <Stamp className="w-5 h-5" />
                    {readyToStamp
                      ? `Stempeln: „${currentCase.stampLabel}“`
                      : 'Erst alle Techniken anwenden'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextCase}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm py-3.5 px-4 shadow-lg active:scale-[0.98] transition cursor-pointer"
                  >
                    {caseIndex < CASES.length - 1 ? 'Nächstes Projekt hereinbitten' : 'Schicht-Bilanz öffnen'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </aside>

            {/* Right Column: Tactile Project Dossier on Desk */}
            <section ref={dossierRef} className="lg:col-span-8 scroll-mt-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCase.id}
                  initial={{ opacity: 0, y: 20, rotate: -0.6 }}
                  animate={
                    deskShake
                      ? { opacity: 1, y: [0, 5, -2, 0], rotate: [0, -0.8, 0.4, 0] }
                      : { opacity: 1, y: 0, rotate: 0 }
                  }
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.32 }}
                  className="relative"
                >
                  {/* Manila Folder Tab */}
                  <div className="inline-flex items-center gap-2 paper-folder rounded-t-2xl px-4 py-2 text-stone-800 border-t border-x border-stone-400/50 ml-3">
                    <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider">
                      PROJEKTAKTE #{currentCase.order}
                    </span>
                    <span className="text-stone-500">·</span>
                    <span className="font-mono-code text-[11px] text-stone-700">
                      {currentCase.projectCode}
                    </span>
                  </div>

                  {/* Main Paper Sheet */}
                  <div className="relative paper-sheet rounded-2xl rounded-tl-none p-4 sm:p-7 border border-stone-300/90 overflow-hidden">
                    <DeskStamp
                      label={currentCase.stampLabel}
                      sublabel={currentCase.stampSublabel}
                      color={currentCase.stampColor}
                      visible={stamped}
                    />

                    {/* Dossier Header */}
                    <div className="border-b border-stone-300/90 pb-4 mb-5 pr-4 sm:pr-44">
                      <div className="font-mono-code text-[11px] uppercase tracking-widest text-stone-500">
                        {currentCase.disciplineBadge}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-950 leading-tight mt-0.5">
                        {currentCase.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-600 mt-1">
                        {currentCase.subtitle}
                      </p>
                    </div>

                    {/* Interactive Case Mechanics */}
                    {renderWorkbench()}
                  </div>
                </motion.div>
              </AnimatePresence>
            </section>
          </main>

          {/* Mobile Sticky Bottom Thumb Dock for Stamp / Next */}
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/15 bg-[#0d1d20]/95 backdrop-blur-md px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="max-w-xl mx-auto flex items-center gap-2.5">
              {!stamped ? (
                <button
                  type="button"
                  disabled={!readyToStamp}
                  onClick={handleStamp}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3.5 px-4 font-bold text-sm transition cursor-pointer ${
                    readyToStamp
                      ? 'bg-emerald-500 active:scale-[0.98] text-stone-950 shadow-lg shadow-emerald-500/25'
                      : 'bg-white/10 text-teal-100/50 cursor-not-allowed'
                  }`}
                >
                  <Stamp className="w-5 h-5" />
                  {readyToStamp
                    ? `Stempeln: „${currentCase.stampLabel}“`
                    : `Fortschritt: ${progress}% — Techniken anwenden`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextCase}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-400 active:scale-[0.98] text-stone-950 font-bold text-sm py-3.5 px-4 shadow-lg transition cursor-pointer"
                >
                  {caseIndex < CASES.length - 1 ? 'Nächstes Projekt' : 'Schicht-Bilanz öffnen'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <HandbookModal
        open={handbookOpen}
        onClose={() => setHandbookOpen(false)}
        unlockedIds={unlockedHandbookIds}
      />
    </>
  );
}

export default App;
