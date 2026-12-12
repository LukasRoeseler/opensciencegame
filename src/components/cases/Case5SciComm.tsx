import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Languages, Presentation, BarChart3, CheckCircle2, Sparkles } from 'lucide-react';
import { sound } from '../../utils/sound';
import type { CaseWorkbenchProps } from './Case1Planning';

interface JargonItem {
  id: string;
  jargon: string;
  clear: string;
  hype: string;
}

const JARGON_ITEMS: JargonItem[] = [
  {
    id: 'assoc',
    jargon: 'signifikante positive Assoziation (r = .42, p < .001)',
    clear: 'einen deutlichen Zusammenhang: Wer besser schlief, schnitt im Schnitt besser ab',
    hype: 'den endgültigen Beweis, dass Schlaf allein zum Genie macht',
  },
  {
    id: 'limit',
    jargon: 'querschnittsbasierte Stichprobe (N = 120, Studierende)',
    clear: 'eine Momentaufnahme bei 120 Studierenden – Ursache und Wirkung müssen noch weiter geprüft werden',
    hype: 'ein Ergebnis, das für alle Menschen weltweit garantiert gilt',
  },
];

export const Case5SciComm: React.FC<CaseWorkbenchProps> = ({ onProgressChange, stamped }) => {
  const [translated, setTranslated] = useState<Record<string, boolean>>({});
  const [activeJargonId, setActiveJargonId] = useState<string | null>('assoc');
  const [oerAdded, setOerAdded] = useState(false);
  const [dashboardAdded, setDashboardAdded] = useState(false);

  const translatedCount = Object.values(translated).filter(Boolean).length;
  const totalSteps = JARGON_ITEMS.length + 2;
  const doneSteps = translatedCount + (oerAdded ? 1 : 0) + (dashboardAdded ? 1 : 0);

  useEffect(() => {
    onProgressChange(Math.round((doneSteps / totalSteps) * 100), doneSteps === totalSteps);
  }, [doneSteps, totalSteps, onProgressChange]);

  const chooseTranslation = (item: JargonItem, mode: 'clear' | 'hype') => {
    if (stamped) return;
    if (mode === 'clear') {
      sound.playSuccessStep();
      const next = { ...translated, [item.id]: true };
      setTranslated(next);
      const nextUnfinished = JARGON_ITEMS.find((j) => !next[j.id]);
      setActiveJargonId(nextUnfinished ? nextUnfinished.id : null);
      onProgressChange(
        Math.round(((doneSteps + (translated[item.id] ? 0 : 1)) / totalSteps) * 100),
        doneSteps + (translated[item.id] ? 0 : 1) === totalSteps,
        {
          type: 'good',
          text: 'Klasse übersetzt! Gute Wissenschaftskommunikation ist leicht verständlich UND bleibt ehrlich bei Grenzen der Studie.',
        }
      );
    } else {
      sound.playNudge();
      onProgressChange(Math.round((doneSteps / totalSteps) * 100), false, {
        type: 'tip',
        text: 'Achtung vor Übertreibung! Gute SciComm macht Forschung greifbar, ohne Kausalität oder Verallgemeinerbarkeit zu überziehen.',
      });
    }
  };

  const activeItem = JARGON_ITEMS.find((j) => j.id === activeJargonId);

  return (
    <div className="space-y-4 text-stone-800">
      {/* Step 1: Plain-Language Live Translator */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
              1
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-violet-700" />
              Laienverständliche Zusammenfassung (SciComm)
            </h3>
          </div>
          <span className="font-mono-code text-xs font-semibold text-violet-800 bg-violet-100 px-2 py-0.5 rounded-full">
            {translatedCount}/{JARGON_ITEMS.length}
          </span>
        </div>

        {/* Live Transforming Text */}
        <div className="rounded-lg border border-stone-300 bg-[#fbf8f1] p-3.5 text-xs sm:text-sm leading-relaxed text-stone-800">
          <div className="font-mono-code text-[10px] uppercase tracking-widest text-stone-400 mb-1.5">
            PLAIN-LANGUAGE SUMMARY · LIVE-ENTWURF
          </div>
          In unserer Studie fanden wir{' '}
          <button
            type="button"
            disabled={stamped || !!translated.assoc}
            onClick={() => {
              sound.playClick();
              setActiveJargonId('assoc');
            }}
            className={`inline px-1.5 py-0.5 rounded transition cursor-pointer ${
              translated.assoc
                ? 'bg-emerald-100 text-emerald-900 font-medium cursor-default'
                : activeJargonId === 'assoc'
                  ? 'bg-violet-200 text-violet-950 font-semibold ring-2 ring-violet-500'
                  : 'bg-amber-100 text-amber-900 border border-dashed border-amber-500'
            }`}
          >
            {translated.assoc ? JARGON_ITEMS[0].clear : JARGON_ITEMS[0].jargon}
          </button>
          . Wichtig für die Einordnung: Es handelt sich um{' '}
          <button
            type="button"
            disabled={stamped || !!translated.limit}
            onClick={() => {
              sound.playClick();
              setActiveJargonId('limit');
            }}
            className={`inline px-1.5 py-0.5 rounded transition cursor-pointer ${
              translated.limit
                ? 'bg-emerald-100 text-emerald-900 font-medium cursor-default'
                : activeJargonId === 'limit'
                  ? 'bg-violet-200 text-violet-950 font-semibold ring-2 ring-violet-500'
                  : 'bg-amber-100 text-amber-900 border border-dashed border-amber-500'
            }`}
          >
            {translated.limit ? JARGON_ITEMS[1].clear : JARGON_ITEMS[1].jargon}
          </button>
          .
        </div>

        {/* Translation picker for active phrase */}
        {activeItem && !translated[activeItem.id] && (
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-lg border border-violet-200 bg-violet-50/70 p-3 space-y-2"
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-violet-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Übersetze: „{activeItem.jargon}“
            </div>
            <button
              type="button"
              disabled={stamped}
              onClick={() => chooseTranslation(activeItem, 'clear')}
              className="w-full text-left rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:border-violet-500 hover:bg-violet-50 transition cursor-pointer"
            >
              A) „…{activeItem.clear}“
            </button>
            <button
              type="button"
              disabled={stamped}
              onClick={() => chooseTranslation(activeItem, 'hype')}
              className="w-full text-left rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:border-amber-400 hover:bg-amber-50 transition cursor-pointer"
            >
              B) „…{activeItem.hype}“
            </button>
          </motion.div>
        )}
      </section>

      {/* Step 2: Transfer & OER Package */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
              2
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Offenes Transfer-Paket schnüren
            </h3>
          </div>
          {oerAdded && dashboardAdded && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        </div>

        <p className="text-xs text-stone-600 mb-3">
          Packe beide offenen Formate aus MüCOS-Modul 4 dazu, damit Lehre &amp; Öffentlichkeit die Studie aktiv nutzen können:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={stamped || oerAdded}
            onClick={() => {
              sound.playSuccessStep();
              setOerAdded(true);
              onProgressChange(
                Math.round(((doneSteps + 1) / totalSteps) * 100),
                doneSteps + 1 === totalSteps,
                {
                  type: 'good',
                  text: 'OER-Lehrpaket (CC-BY) angehängt! Dozierende dürfen Folien & Übungsaufgaben frei anpassen und im Seminar einsetzen.',
                }
              );
            }}
            className={`text-left rounded-lg border p-3 transition cursor-pointer ${
              oerAdded
                ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 cursor-default'
                : 'border-stone-200 bg-[#fbf8f1] hover:border-violet-400 hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-stone-900">
              <Presentation className={`w-4 h-4 ${oerAdded ? 'text-emerald-600' : 'text-violet-600'}`} />
              OER-Lehrfolien (CC-BY)
            </div>
            <p className="text-[11px] text-stone-600 mt-1">
              Freie Unterrichts- &amp; Seminar-Materialien für andere Hochschulen
            </p>
          </button>

          <button
            type="button"
            disabled={stamped || dashboardAdded}
            onClick={() => {
              sound.playSuccessStep();
              setDashboardAdded(true);
              onProgressChange(
                Math.round(((doneSteps + 1) / totalSteps) * 100),
                doneSteps + 1 === totalSteps,
                {
                  type: 'good',
                  text: 'Interaktives Analyse-Dashboard verknüpft! Interessierte können die Daten selbst filtern und Grafiken live erkunden.',
                }
              );
            }}
            className={`text-left rounded-lg border p-3 transition cursor-pointer ${
              dashboardAdded
                ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 cursor-default'
                : 'border-stone-200 bg-[#fbf8f1] hover:border-violet-400 hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-stone-900">
              <BarChart3 className={`w-4 h-4 ${dashboardAdded ? 'text-emerald-600' : 'text-violet-600'}`} />
              Interaktives Dashboard
            </div>
            <p className="text-[11px] text-stone-600 mt-1">
              Ergebnisse selbst erkunden statt nur statische Tabellen lesen
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
