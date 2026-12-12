import React from 'react';
import { motion } from 'framer-motion';

interface DeskStampProps {
  label: string;
  sublabel: string;
  color: 'emerald' | 'sky' | 'amber' | 'violet';
  visible: boolean;
}

const COLOR_MAP = {
  emerald: 'border-emerald-700 text-emerald-800 bg-emerald-500/5',
  sky: 'border-sky-700 text-sky-800 bg-sky-500/5',
  amber: 'border-amber-700 text-amber-800 bg-amber-500/5',
  violet: 'border-violet-700 text-violet-800 bg-violet-500/5',
};

export const DeskStamp: React.FC<DeskStampProps> = ({ label, sublabel, color, visible }) => {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ scale: 2.4, opacity: 0, rotate: -18, y: -24 }}
      animate={{ scale: 1, opacity: 0.94, rotate: -8, y: 0 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24, mass: 0.85 }}
      className="pointer-events-none absolute right-4 top-4 sm:right-7 sm:top-6 z-30 select-none"
    >
      <div
        className={`stamp-ink border-4 border-double rounded-xl px-4 py-2 text-center shadow-sm ${COLOR_MAP[color]}`}
      >
        <div className="font-mono-code text-[9px] tracking-[0.26em] uppercase opacity-75">
          OPEN SCIENCE HELPDESK · VERIFIED
        </div>
        <div className="font-display text-xl sm:text-2xl font-bold tracking-wider uppercase leading-tight mt-0.5">
          {label}
        </div>
        <div className="font-mono-code text-[10px] font-semibold tracking-[0.14em] uppercase border-t border-current/30 pt-1 mt-1">
          {sublabel}
        </div>
      </div>
    </motion.div>
  );
};
