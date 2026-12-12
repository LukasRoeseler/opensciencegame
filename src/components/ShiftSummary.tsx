import React from 'react';
import { motion } from 'framer-motion';
import { Award, BookMarked, RotateCcw, Sparkles, ExternalLink } from 'lucide-react';
import { CASES } from '../data/cases';
import { PHASE_META } from '../data/handbook';
import { sound } from '../utils/sound';

interface ShiftSummaryProps {
  onRestart: () => void;
  onOpenHandbook: () => void;
  unlockedCount: number;
  totalHandbook: number;
}

export const ShiftSummary: React.FC<ShiftSummaryProps> = ({
  onRestart,
  onOpenHandbook,
  unlockedCount,
  totalHandbook,
}) => {
  return (
    <div className="min-h-[100dvh] desk-mat py-6 px-4 sm:py-10 sm:px-6 flex items-center justify-center overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-3xl paper-sheet rounded-3xl p-6 sm:p-9 text-stone-900 border border-stone-300"
      >
        {/* Newspaper Masthead */}
        <div className="border-b-2 border-stone-900 pb-3 text-center">
          <div className="font-mono-code text-[10px] uppercase tracking-[0.28em] text-stone-500">
            SONDERAUSGABE · OPEN SCIENCE HELPDESK BILANZ
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-stone-950 mt-1">
            Das Campus-Echo
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 font-mono-code text-[11px] text-stone-600">
            <span>✓ 5/5 Projekte unterstützt</span>
            <span>·</span>
            <span>✓ Alle 4 Forschungsphasen abgedeckt</span>
            <span>·</span>
            <span>✓ {unlockedCount}/{totalHandbook} Techniken im Field Guide</span>
          </div>
        </div>

        {/* Positive Ripple Effects */}
        <div className="mt-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
            <Sparkles className="w-4 h-4" />
            Was aus deinen beratenen Projekten wurde:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CASES.map((c, idx) => (
              <motion.article
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx }}
                className={`rounded-2xl border border-stone-300/90 bg-white/85 p-4 shadow-sm ${
                  idx === CASES.length - 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                    Phase {c.phase} · {PHASE_META[c.phase].shortLabel}
                  </span>
                  <span className="font-mono-code text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {c.impactMetric}
                  </span>
                </div>
                <h2 className="font-display font-bold text-base text-stone-950 leading-snug">
                  {c.impactHeadline}
                </h2>
                <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                  {c.impactDetail}
                </p>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Award Strip */}
        <div className="mt-6 rounded-2xl bg-emerald-900 text-emerald-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base">
                Schicht gemeistert – Open Science Champion!
              </div>
              <div className="text-xs text-emerald-200/85">
                Du hast alle vier Phasen der MüCOS-Infomodule praktisch angewendet.
              </div>
            </div>
          </div>
          <a
            href="https://lukasroeseler.github.io/MueCOS-Infomodule/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs px-3.5 py-2 hover:bg-emerald-300 transition shrink-0"
          >
            MüCOS-Infomodule
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenHandbook();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm px-5 py-3.5 transition cursor-pointer"
          >
            <BookMarked className="w-4 h-4 text-emerald-300" />
            Open Science Field Guide ansehen
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playPaper();
              onRestart();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-bold text-sm px-5 py-3.5 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Nochmal spielen
          </button>
        </div>
      </motion.div>
    </div>
  );
};
