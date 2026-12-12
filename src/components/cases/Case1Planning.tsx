import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Compass, FileCheck2, Sparkles, Lock, CalendarClock } from 'lucide-react';
import { sound } from '../../utils/sound';

export interface CaseWorkbenchProps {
  onProgressChange: (
    progress: number,
    ready: boolean,
    feedback?: { type: 'tip' | 'good'; text: string }
  ) => void;
  stamped: boolean;
}

type Bucket = 'unassigned' | 'confirm' | 'explore';

interface PlanCard {
  id: string;
  text: string;
  correct: 'confirm' | 'explore';
  hint: string;
}

const PLAN_CARDS: PlanCard[] = [
  {
    id: 'hyp',
    text: 'Haupt-Hypothese: Wer > 7 h schläft, erzielt höhere Quiz-Scores (N = 120, t-Test).',
    correct: 'confirm',
    hint: 'Eine konkrete, theoriegeleitete Hypothese gehört in den Context of Justification (vorab festlegen).',
  },
  {
    id: 'cov',
    text: 'Offene Neugier: Mal schauen, ob Kaffeekonsum, Musikgeschmack oder Fachsemester noch Muster zeigen.',
    correct: 'explore',
    hint: 'Offenes Erkunden für neue Ideen ist völlig okay – gehört aber transparent in den Context of Discovery (explorativ)!',
  },
  {
    id: 'excl',
    text: 'Ausschlussregel: Fragebögen mit < 30 Sek. Bearbeitungszeit werden vorab ausgeschlossen.',
    correct: 'confirm',
    hint: 'Ausschlusskriterien sollten vorab im Analyseplan stehen, damit man später nicht willkürlich entscheidet.',
  },
];

const PLAN_TOOLS = [
  {
    id: 'prereg',
    title: 'Präregistrierung + Analyseplan (OSF / AsPredicted)',
    badge: 'Vor Datenerhebung · Zeitstempel',
    good: true,
    feedback:
      'Perfekt! Ein Zeitstempel vor dem Start schützt vor dem „Garden of Forking Paths“ – und Abweichungen dürfen später einfach offen erklärt werden.',
  },
  {
    id: 'after',
    title: 'Erst nach der Auswertung kurz aufschreiben',
    badge: 'Ohne Zeitstempel',
    good: false,
    feedback:
      'Nach dem Blick in die Daten vermischen sich Planung und Exploration leicht. Lieber kurz VOR der Erhebung präregistrieren!',
  },
  {
    id: 'forbid',
    title: 'Exploration komplett verbieten',
    badge: 'Zu starr',
    good: false,
    feedback:
      'Open Science verbietet keine Neugier! Exploration (Discovery) ist wertvoll – sie muss nur klar als explorativ gekennzeichnet werden.',
  },
];

export const Case1Planning: React.FC<CaseWorkbenchProps> = ({ onProgressChange, stamped }) => {
  const [buckets, setBuckets] = useState<Record<string, Bucket>>({
    hyp: 'unassigned',
    cov: 'unassigned',
    excl: 'unassigned',
  });
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [registeredReportInfo, setRegisteredReportInfo] = useState(false);

  const correctlySorted = PLAN_CARDS.filter((c) => buckets[c.id] === c.correct).length;
  const toolDone = selectedTool === 'prereg';

  useEffect(() => {
    const progress = Math.round(((correctlySorted / PLAN_CARDS.length) * 0.6 + (toolDone ? 0.4 : 0)) * 100);
    onProgressChange(progress, correctlySorted === PLAN_CARDS.length && toolDone);
  }, [correctlySorted, toolDone, onProgressChange]);

  const assignCard = (card: PlanCard, target: 'confirm' | 'explore') => {
    if (stamped) return;
    setBuckets((prev) => ({ ...prev, [card.id]: target }));
    if (target === card.correct) {
      sound.playSuccessStep();
      onProgressChange(
        Math.round((((correctlySorted + (buckets[card.id] === card.correct ? 0 : 1)) / PLAN_CARDS.length) * 0.6 + (toolDone ? 0.4 : 0)) * 100),
        correctlySorted + (buckets[card.id] === card.correct ? 0 : 1) === PLAN_CARDS.length && toolDone,
        { type: 'good', text: card.hint }
      );
    } else {
      sound.playNudge();
      onProgressChange(
        Math.round(((correctlySorted / PLAN_CARDS.length) * 0.6 + (toolDone ? 0.4 : 0)) * 100),
        false,
        { type: 'tip', text: `Tipp: ${card.hint}` }
      );
    }
  };

  const pickTool = (tool: (typeof PLAN_TOOLS)[number]) => {
    if (stamped) return;
    if (tool.good) {
      sound.playSuccessStep();
      setSelectedTool(tool.id);
      onProgressChange(
        Math.round(((correctlySorted / PLAN_CARDS.length) * 0.6 + 0.4) * 100),
        correctlySorted === PLAN_CARDS.length,
        { type: 'good', text: tool.feedback }
      );
    } else {
      sound.playNudge();
      onProgressChange(
        Math.round(((correctlySorted / PLAN_CARDS.length) * 0.6 + (toolDone ? 0.4 : 0)) * 100),
        false,
        { type: 'tip', text: tool.feedback }
      );
    }
  };

  return (
    <div className="space-y-5 text-stone-800">
      {/* Step 1: Discovery vs Justification */}
      <section className="rounded-xl border border-stone-300/90 bg-white/75 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
              1
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Planung sortieren: Konfirmatorisch vs. Explorativ
            </h3>
          </div>
          <span className="font-mono-code text-xs font-semibold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
            {correctlySorted}/{PLAN_CARDS.length}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 mb-3">
          Ordne Lenas Bausteine zu: Was gehört in den <strong>vorab festgelegten Plan</strong> (Justification) und was bleibt <strong>offene Exploration</strong> (Discovery)?
        </p>

        <div className="space-y-2.5">
          {PLAN_CARDS.map((card) => {
            const val = buckets[card.id];
            const isCorrect = val === card.correct;
            return (
              <motion.div
                key={card.id}
                layout
                className={`rounded-lg border p-3 transition-colors ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-50/70'
                    : val !== 'unassigned'
                      ? 'border-amber-400 bg-amber-50/70'
                      : 'border-stone-200 bg-[#fbf8f1]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs sm:text-sm font-medium text-stone-800 leading-snug">
                    {card.text}
                  </p>
                  {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={stamped}
                    onClick={() => assignCard(card, 'confirm')}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      val === 'confirm'
                        ? card.correct === 'confirm'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'bg-amber-500 text-white'
                        : 'bg-white border border-stone-300 text-stone-700 hover:border-sky-500 hover:text-sky-700'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Vorab festlegen (Justification)
                  </button>
                  <button
                    type="button"
                    disabled={stamped}
                    onClick={() => assignCard(card, 'explore')}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      val === 'explore'
                        ? card.correct === 'explore'
                          ? 'bg-teal-600 text-white shadow-sm'
                          : 'bg-amber-500 text-white'
                        : 'bg-white border border-stone-300 text-stone-700 hover:border-teal-500 hover:text-teal-700'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Explorativ kennzeichnen (Discovery)
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Step 2: Attach Preregistration Module */}
      <section className="rounded-xl border border-stone-300/90 bg-white/75 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
              2
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Technik an das Projekt heften
            </h3>
          </div>
          {toolDone && (
            <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              <CalendarClock className="w-3 h-3" /> OSF-Zeitstempel aktiv
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PLAN_TOOLS.map((tool) => {
            const active = selectedTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                disabled={stamped}
                onClick={() => pickTool(tool)}
                className={`text-left rounded-lg border p-3 transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-stone-200 bg-[#fbf8f1] hover:border-sky-400 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs sm:text-sm text-stone-900 flex items-center gap-2">
                    <FileCheck2 className={`w-4 h-4 ${active ? 'text-emerald-600' : 'text-stone-400'}`} />
                    {tool.title}
                  </span>
                  <span className="font-mono-code text-[10px] uppercase tracking-wide px-2 py-0.5 rounded bg-stone-200/80 text-stone-700 shrink-0">
                    {tool.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bonus Pro-Tip toggle: Registered Report */}
        <div className="mt-3 pt-3 border-t border-stone-200/80">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setRegisteredReportInfo((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {registeredReportInfo ? 'Profi-Tipp ausblenden' : 'Profi-Tipp: Was ist ein Registered Report?'}
          </button>
          {registeredReportInfo && (
            <p className="mt-1.5 text-xs text-stone-600 bg-sky-50 border border-sky-200 rounded-lg p-2.5 leading-relaxed">
              Bei einem <strong>Registered Report</strong> wird dein Plan sogar schon <em>vor</em> der Datenerhebung von einem Journal begutachtet. Wird die Methode akzeptiert, ist die Publikation garantiert – egal, ob am Ende ein positiver Effekt oder ein Null-Ergebnis herauskommt!
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
