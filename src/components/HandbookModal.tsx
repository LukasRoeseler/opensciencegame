import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookMarked, ExternalLink, Lock, CheckCircle2 } from 'lucide-react';
import { HANDBOOK_ENTRIES, PHASE_META, type PhaseId } from '../data/handbook';
import { sound } from '../utils/sound';

interface HandbookModalProps {
  open: boolean;
  onClose: () => void;
  unlockedIds: string[];
}

export const HandbookModal: React.FC<HandbookModalProps> = ({ open, onClose, unlockedIds }) => {
  const [filterPhase, setFilterPhase] = useState<PhaseId | 'all'>('all');

  const visibleEntries =
    filterPhase === 'all'
      ? HANDBOOK_ENTRIES
      : HANDBOOK_ENTRIES.filter((e) => e.phase === filterPhase);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl border border-white/15 bg-[#12262a] text-[#f6f1e7] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0d1c1f]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                  <BookMarked className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold leading-tight">
                    Open Science Field Guide
                  </h2>
                  <p className="text-xs text-teal-200/70">
                    Basierend auf den MüCOS-Infomodulen · {unlockedIds.length}/{HANDBOOK_ENTRIES.length} Techniken freigeschaltet
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="p-2 rounded-lg text-teal-200/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Schließen"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Phase Filter Bar */}
            <div className="flex gap-1.5 overflow-x-auto px-5 py-3 border-b border-white/10 bg-[#0f2023]">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFilterPhase('all');
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
                  filterPhase === 'all'
                    ? 'bg-white text-stone-900'
                    : 'bg-white/10 text-teal-100/80 hover:bg-white/15'
                }`}
              >
                Alle ({HANDBOOK_ENTRIES.length})
              </button>
              {([1, 2, 3, 4] as PhaseId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFilterPhase(pid);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
                    filterPhase === pid
                      ? 'bg-emerald-400 text-stone-950'
                      : 'bg-white/10 text-teal-100/80 hover:bg-white/15'
                  }`}
                >
                  {PHASE_META[pid].shortLabel}
                </button>
              ))}
            </div>

            {/* Entries */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {visibleEntries.map((entry) => {
                const unlocked = unlockedIds.includes(entry.id);
                const meta = PHASE_META[entry.phase];
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border p-4 transition ${
                      unlocked
                        ? 'border-white/15 bg-white/[0.04]'
                        : 'border-white/10 bg-black/20 opacity-70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block font-mono-code text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1.5 ${meta.badgeClass}`}
                        >
                          Phase {entry.phase} · {entry.shortTag}
                        </span>
                        <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-1.5">
                          {entry.title}
                        </h3>
                      </div>
                      {unlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono-code text-[10px] text-teal-200/50 bg-white/5 px-2 py-0.5 rounded-full">
                          <Lock className="w-3 h-3" /> Im Spiel entdecken
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-teal-50/90 leading-relaxed">
                      {entry.oneLiner}
                    </p>
                    <div className="mt-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/20 px-3 py-2 text-xs text-emerald-200">
                      <strong>Praxis-Tipp:</strong> {entry.practicalTip}
                    </div>
                    <div className="mt-2 font-mono-code text-[10px] text-teal-200/50">
                      {entry.disciplineNote}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer with link to MüCOS Infomodule */}
            <div className="px-5 py-3 border-t border-white/10 bg-[#0d1c1f] flex flex-wrap items-center justify-between gap-2 text-xs text-teal-200/70">
              <span>Vertiefung &amp; Workshops an der Uni Münster:</span>
              <a
                href="https://lukasroeseler.github.io/MueCOS-Infomodule/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
              >
                MüCOS-Infomodule öffnen
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
