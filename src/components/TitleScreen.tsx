import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, BookMarked, Layers, Sparkles, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { CASES } from '../data/cases';
import { PHASE_META } from '../data/handbook';
import { sound } from '../utils/sound';
import { CharacterPortrait } from './CharacterPortrait';

interface TitleScreenProps {
  onStartShift: () => void;
  onSelectCase: (index: number) => void;
  onOpenHandbook: () => void;
  muted: boolean;
  onToggleMute: () => void;
  completedIds: string[];
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartShift,
  onSelectCase,
  onOpenHandbook,
  muted,
  onToggleMute,
  completedIds,
}) => {
  const [showCasePicker, setShowCasePicker] = useState(false);

  return (
    <div className="min-h-[100dvh] desk-mat flex flex-col justify-between p-4 sm:p-8 overflow-x-hidden">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono-code text-xs text-teal-200/70">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>PROTOTYP v0.1 · MÜCOS EDITION</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenHandbook();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-teal-100 hover:bg-white/10 transition cursor-pointer"
          >
            <BookMarked className="w-4 h-4 text-emerald-300" />
            <span className="hidden sm:inline">Field Guide</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2 rounded-xl border border-white/15 bg-white/5 text-teal-100 hover:bg-white/10 transition cursor-pointer"
            aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>
        </div>
      </header>

      {/* Center Hero */}
      <main className="max-w-4xl w-full mx-auto my-8 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative w-full max-w-2xl paper-sheet rounded-3xl p-6 sm:p-10 text-stone-900 border border-stone-300/80"
        >
          {/* Decorative corner stamp */}
          <div className="hidden sm:block absolute -top-3.5 -right-3 rotate-6 rounded-xl border-2 border-emerald-700 bg-[#f8f3e8] px-3 py-1.5 shadow-md">
            <div className="font-mono-code text-[10px] font-bold tracking-widest text-emerald-800 uppercase">
              OPEN SCIENCE · PLAYABLE
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-[0.2em] text-emerald-800 font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Science Helpdesk Simulator</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-stone-950 leading-[1.03]">
            OPEN DESK
          </h1>
          <p className="mt-3 text-sm sm:text-base text-stone-700 leading-relaxed max-w-xl">
            Du leitest den <strong>Open Science Support Desk</strong>. Forschende aus verschiedenen Fächern bringen ihre Projekte vorbei – hilf ihnen mit echten Techniken von der <strong>Präregistrierung</strong> über <strong>Anonymisierung, Codebooks &amp; Zenodo</strong> bis zu <strong>Diamond Open Access &amp; OER</strong>.
          </p>

          {/* Character Lineup Preview */}
          <div className="mt-6 flex items-center gap-3 overflow-x-auto pb-1">
            {(['lena', 'tariq', 'maya', 'clara'] as const).map((cid, idx) => (
              <motion.div
                key={cid}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + idx * 0.07 }}
                className="flex items-center gap-2 rounded-2xl bg-stone-200/60 border border-stone-300/70 pr-3 p-1 shrink-0"
              >
                <CharacterPortrait characterId={cid} mood="happy" size="sm" />
                <div className="text-[11px] leading-tight">
                  <div className="font-bold text-stone-900">
                    {cid === 'lena' ? 'Lena' : cid === 'tariq' ? 'Dr. Tariq' : cid === 'maya' ? 'Maya' : 'Prof. Clara'}
                  </div>
                  <div className="text-stone-600">
                    {cid === 'lena' ? 'Planung & OER' : cid === 'tariq' ? 'Qualitativ' : cid === 'maya' ? 'Code & DOI' : 'Open Access'}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                sound.playPaper();
                onStartShift();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold text-base px-6 py-4 shadow-lg shadow-emerald-950/20 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              {completedIds.length > 0 && completedIds.length < CASES.length
                ? 'Schicht fortsetzen'
                : 'Schicht starten (5 Fälle)'}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowCasePicker((v) => !v);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-stone-300 bg-white/80 hover:bg-white text-stone-800 font-bold text-sm px-5 py-4 transition cursor-pointer"
            >
              <Layers className="w-4 h-4 text-stone-600" />
              Seminar-Modus (Einzelfall)
            </button>
          </div>

          {/* Optional Direct Case Picker for Workshops/Seminars */}
          {showCasePicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-5 pt-5 border-t border-stone-300/80 space-y-2"
            >
              <div className="font-mono-code text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                Direkt in eine MüCOS-Phase springen:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CASES.map((c, idx) => {
                  const done = completedIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        sound.playPaper();
                        onSelectCase(idx);
                      }}
                      className="flex items-center justify-between gap-2 text-left rounded-xl border border-stone-300 bg-white/90 hover:border-emerald-500 px-3 py-2.5 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-mono-code text-[10px] text-stone-500 uppercase">
                          Phase {c.phase} · {PHASE_META[c.phase].shortLabel}
                        </div>
                        <div className="font-bold text-xs sm:text-sm text-stone-900 truncate">
                          {c.order}. {c.title}
                        </div>
                      </div>
                      <span className="shrink-0 text-emerald-700 font-mono-code text-xs font-bold flex items-center gap-1">
                        {done ? '✓' : <ArrowRight className="w-4 h-4" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-teal-200/55">
        Inhalte orientiert an den{' '}
        <a
          href="https://lukasroeseler.github.io/MueCOS-Infomodule/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-emerald-300"
        >
          MüCOS-Infomodulen
        </a>{' '}
        (Planung · Materialien &amp; Daten · Veröffentlichen · Kommunizieren) · Spielbar im Browser &amp; auf dem Handy.
      </footer>
    </div>
  );
};
