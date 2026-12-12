import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Highlighter, ShieldCheck, LockKeyhole } from 'lucide-react';
import { sound } from '../../utils/sound';
import type { CaseWorkbenchProps } from './Case1Planning';

interface RedactionItem {
  id: string;
  raw: string;
  safe: string;
  reason: string;
}

const REDACTIONS: Record<string, RedactionItem> = {
  name: {
    id: 'name',
    raw: 'Sabine Krüger',
    safe: '[Person_A]',
    reason: 'Direktes Identifikationsmerkmal (Klarname) sauber pseudonymisiert!',
  },
  clinic: {
    id: 'clinic',
    raw: 'St.-Marien-Klinik, Station 4B',
    safe: '[Klinik_1, Fachstation]',
    reason: 'Indirektes Merkmal (konkrete Station) vergröbert – schützt vor Rückschlüssen!',
  },
  dob: {
    id: 'dob',
    raw: 'geb. am 14.03.1981',
    safe: '[Altersgruppe 40–49]',
    reason: 'Exaktes Geburtsdatum durch Altersgruppe ersetzt (Datenminimierung).',
  },
};

const ACCESS_OPTIONS = [
  {
    id: 'controlled',
    title: 'Kontrollierter Zugang + Offener Interviewleitfaden',
    tag: 'FAIR + CARE Balance',
    detail:
      'Leitfaden & Kodierschema frei (CC-BY); anonymisierte Transkripte auf begründete Forschungsanfrage in einem Fachrepositorium.',
    good: true,
    feedback:
      'Volltreffer! „So offen wie möglich, so geschützt wie nötig“ – volle Nachnutzbarkeit bei maximalem Schutz der Interviewten.',
  },
  {
    id: 'raw-public',
    title: 'Alle Roh-Transkripte ungeschützt ins offene Netz',
    tag: 'Datenschutz-Risiko',
    detail: 'Maximaler Zugriff für alle ohne Einwilligungs- oder Risikoprüfung.',
    good: false,
    feedback:
      'Vorsicht: Bei qualitativen Daten über sensible Arbeitskontexte gilt das CARE-Prinzip – Persönlichkeitsrechte gehen vor blindem Teilen!',
  },
  {
    id: 'delete',
    title: 'Aus Angst alles unter Verschluss halten (auch den Leitfaden)',
    tag: 'Verschenktes Potenzial',
    detail: 'Weder Interviewleitfaden noch Auswertungslogik werden geteilt.',
    good: false,
    feedback:
      'Selbst wenn Rohdaten geschützt bleiben, können Interviewleitfaden, Kodierschema und Methodenbericht fast immer offen geteilt werden!',
  },
];

export const Case2Qualitative: React.FC<CaseWorkbenchProps> = ({ onProgressChange, stamped }) => {
  const [redacted, setRedacted] = useState<Record<string, boolean>>({});
  const [accessChoice, setAccessChoice] = useState<string | null>(null);

  const redactedCount = Object.values(redacted).filter(Boolean).length;
  const totalRedactions = Object.keys(REDACTIONS).length;
  const accessDone = accessChoice === 'controlled';

  useEffect(() => {
    const progress = Math.round(((redactedCount / totalRedactions) * 0.6 + (accessDone ? 0.4 : 0)) * 100);
    onProgressChange(progress, redactedCount === totalRedactions && accessDone);
  }, [redactedCount, totalRedactions, accessDone, onProgressChange]);

  const toggleRedact = (key: string) => {
    if (stamped || redacted[key]) return;
    sound.playMarker();
    const nextCount = redactedCount + 1;
    setRedacted((prev) => ({ ...prev, [key]: true }));
    onProgressChange(
      Math.round(((nextCount / totalRedactions) * 0.6 + (accessDone ? 0.4 : 0)) * 100),
      nextCount === totalRedactions && accessDone,
      { type: 'good', text: REDACTIONS[key].reason }
    );
  };

  const renderSpan = (key: string) => {
    const item = REDACTIONS[key];
    const done = !!redacted[key];
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        disabled={stamped || done}
        onClick={() => toggleRedact(key)}
        className={`inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded font-mono-code text-xs sm:text-[13px] transition-all align-baseline cursor-pointer ${
          done
            ? 'bg-stone-900 text-emerald-300 font-semibold shadow-sm cursor-default'
            : 'bg-rose-100 text-rose-800 border border-dashed border-rose-400 hover:bg-rose-200 animate-pulse'
        }`}
        title={done ? 'Anonymisiert' : 'Antippen zum Anonymisieren'}
      >
        {done ? item.safe : item.raw}
      </motion.button>
    );
  };

  return (
    <div className="space-y-5 text-stone-800">
      {/* Step 1: Interactive Anonymizer Marker */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              1
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <Highlighter className="w-4 h-4 text-emerald-700" />
              Anonymizer-Stift anwenden
            </h3>
          </div>
          <span className="font-mono-code text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
            {redactedCount}/{totalRedactions} geschützt
          </span>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 mb-3">
          Tippe die <strong>3 markierten personenbezogenen Stellen</strong> im Interview-Transkript an, um sie sauber zu pseudonymisieren:
        </p>

        <div className="rounded-lg border border-stone-300 bg-[#fbf8f1] p-3.5 font-mono-code text-xs sm:text-[13px] leading-relaxed text-stone-800 shadow-inner">
          <div className="text-[10px] uppercase tracking-widest text-stone-400 mb-2 flex justify-between">
            <span>TRANSKRIPT_04.TXT · AUSZUG</span>
            <span>EINWILLIGUNG: VORHANDEN</span>
          </div>
          <p className="mb-2">
            <strong>Interviewer:</strong> Wie erleben Sie die Übergaben im Spätdienst?
          </p>
          <p>
            <strong>Befragte:</strong> Ich heiße {renderSpan('name')}, bin {renderSpan('dob')} und arbeite seit neun Jahren in der {renderSpan('clinic')}. Wenn wir digitale Checklisten nutzen, sparen wir pro Schicht gut zwanzig Minuten – aber die Zeit fehlt oft für die Einarbeitung neuer Kolleg:innen.
          </p>
        </div>
      </section>

      {/* Step 2: FAIR + CARE Access Strategy */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              2
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              FAIR- & CARE-Zugang festlegen
            </h3>
          </div>
          {accessDone && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        </div>

        <div className="space-y-2">
          {ACCESS_OPTIONS.map((opt) => {
            const active = accessChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={stamped}
                onClick={() => {
                  if (opt.good) {
                    sound.playSuccessStep();
                    setAccessChoice(opt.id);
                    onProgressChange(
                      Math.round(((redactedCount / totalRedactions) * 0.6 + 0.4) * 100),
                      redactedCount === totalRedactions,
                      { type: 'good', text: opt.feedback }
                    );
                  } else {
                    sound.playNudge();
                    onProgressChange(
                      Math.round(((redactedCount / totalRedactions) * 0.6 + (accessDone ? 0.4 : 0)) * 100),
                      false,
                      { type: 'tip', text: opt.feedback }
                    );
                  }
                }}
                className={`w-full text-left rounded-lg border p-3 transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20'
                    : 'border-stone-200 bg-[#fbf8f1] hover:border-emerald-400 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs sm:text-sm text-stone-900 flex items-center gap-1.5">
                    <LockKeyhole className={`w-3.5 h-3.5 ${active ? 'text-emerald-600' : 'text-stone-400'}`} />
                    {opt.title}
                  </span>
                  <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-stone-200/80 text-stone-700 shrink-0">
                    {opt.tag}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">{opt.detail}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
