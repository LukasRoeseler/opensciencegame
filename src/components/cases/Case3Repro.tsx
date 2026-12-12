import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Terminal, BookOpen, Award, UploadCloud, CheckCircle2, Wrench } from 'lucide-react';
import { sound } from '../../utils/sound';
import type { CaseWorkbenchProps } from './Case1Planning';

export const Case3Repro: React.FC<CaseWorkbenchProps> = ({ onProgressChange, stamped }) => {
  const [pathFixed, setPathFixed] = useState(false);
  const [codebookAdded, setCodebookAdded] = useState(false);
  const [runStatus, setRunStatus] = useState<'idle' | 'error' | 'ok'>('idle');
  const [license, setLicense] = useState<'none' | 'cc-mit' | 'all-rights'>('none');
  const [zenodoDoi, setZenodoDoi] = useState<string | null>(null);

  const stepsDone =
    (pathFixed ? 1 : 0) +
    (runStatus === 'ok' ? 1 : 0) +
    (codebookAdded ? 1 : 0) +
    (license === 'cc-mit' ? 1 : 0) +
    (zenodoDoi ? 1 : 0);

  useEffect(() => {
    const progress = Math.round((stepsDone / 5) * 100);
    onProgressChange(progress, stepsDone === 5);
  }, [stepsDone, onProgressChange]);

  const handleRun = () => {
    if (stamped) return;
    if (!pathFixed) {
      sound.playTerminalRun(false);
      setRunStatus('error');
      onProgressChange(Math.round((stepsDone / 5) * 100), false, {
        type: 'tip',
        text: 'Fehler gefunden! Ein lokaler Pfad („C:/Users/Maya/...“) funktioniert nur auf einem einzigen Rechner. Wandle ihn in einen relativen Pfad + offenes CSV um!',
      });
    } else {
      sound.playTerminalRun(true);
      setRunStatus('ok');
      onProgressChange(Math.round(((stepsDone + (runStatus === 'ok' ? 0 : 1)) / 5) * 100), stepsDone + (runStatus === 'ok' ? 0 : 1) === 5, {
        type: 'good',
        text: 'Reproduziert! Das Skript läuft jetzt auf jedem Rechner durch und liefert exakt dieselbe Kennzahl (Ø -14,2 % Pendelzeit).',
      });
    }
  };

  const handleZenodo = () => {
    if (stamped || zenodoDoi) return;
    if (license !== 'cc-mit') {
      sound.playNudge();
      onProgressChange(Math.round((stepsDone / 5) * 100), false, {
        type: 'tip',
        text: 'Wähle zuerst eine offene Lizenz (z. B. CC-BY 4.0 + MIT), damit andere das Zenodo-Paket rechtssicher nachnutzen dürfen!',
      });
      return;
    }
    sound.playSuccessStep();
    setZenodoDoi('10.5281/zenodo.2029481');
    onProgressChange(Math.round(((stepsDone + 1) / 5) * 100), stepsDone + 1 === 5, {
      type: 'good',
      text: 'Archiviert! Dein Paket hat jetzt eine dauerhafte, zitierbare Zenodo-DOI, die direkt im Paper verlinkt werden kann.',
    });
  };

  return (
    <div className="space-y-4 text-stone-800">
      {/* Step 1: Interactive Repro Terminal */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              1
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-emerald-700" />
              Repro-Terminal & Codebook
            </h3>
          </div>
          {runStatus === 'ok' && codebookAdded && (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          )}
        </div>

        {/* Code Preview Box */}
        <div className="rounded-lg bg-[#131d21] text-stone-100 p-3 font-mono-code text-xs leading-relaxed border border-stone-700">
          <div className="flex items-center justify-between text-[10px] text-stone-400 border-b border-stone-700/80 pb-1.5 mb-2">
            <span>analyse_verkehr.py</span>
            <span>Python 3.12 · requirements.txt ✓</span>
          </div>
          <div>
            <span className="text-sky-400">import</span> pandas <span className="text-sky-400">as</span> pd
          </div>
          <div className={pathFixed ? 'text-emerald-300' : 'text-rose-300'}>
            df = pd.read_csv(
            {pathFixed ? '"./data/verkehr_2029.csv"' : '"C:/Users/Maya/Desktop/daten_final_v3.xlsx"'}
            )
          </div>
          <div>
            <span className="text-stone-400"># Variablen:</span>{' '}
            {codebookAdded ? (
              <span className="text-emerald-300">pendelzeit_min, radanteil_pct  # siehe CODEBOOK.md</span>
            ) : (
              <span className="text-amber-300">v1, x_tmp  # ??? unklar</span>
            )}
          </div>

          {runStatus === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2.5 rounded bg-rose-950/90 border border-rose-500/40 px-2.5 py-1.5 text-rose-200 text-[11px]"
            >
              ✕ FileNotFoundError: &apos;C:/Users/Maya/Desktop/daten_final_v3.xlsx&apos; existiert auf diesem System nicht.
            </motion.div>
          )}
          {runStatus === 'ok' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2.5 rounded bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1.5 text-emerald-200 text-[11px]"
            >
              ✓ Reproduktion erfolgreich! Ergebnis: Ø -14,2 % Pendelzeit (exakt wie im Paper).
            </motion.div>
          )}
        </div>

        {/* Action buttons for Terminal */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={stamped}
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 text-white px-3 py-2 text-xs font-bold hover:bg-stone-800 active:scale-95 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            TEST RUN
          </button>

          <button
            type="button"
            disabled={stamped || pathFixed}
            onClick={() => {
              sound.playSuccessStep();
              setPathFixed(true);
              setRunStatus('idle');
              onProgressChange(Math.round(((stepsDone + 1) / 5) * 100), false, {
                type: 'good',
                text: 'Super! Offenes CSV-Format und relativer Pfad („./data/...“) eingetragen. Jetzt nochmal TEST RUN starten!',
              });
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
              pathFixed
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800 cursor-default'
                : 'bg-white border-stone-300 text-stone-800 hover:border-emerald-500'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            {pathFixed ? 'Relativer Pfad & .csv ✓' : 'Pfad & offenes .csv fixen'}
          </button>

          <button
            type="button"
            disabled={stamped || codebookAdded}
            onClick={() => {
              sound.playSuccessStep();
              setCodebookAdded(true);
              onProgressChange(Math.round(((stepsDone + 1) / 5) * 100), stepsDone + 1 === 5, {
                type: 'good',
                text: 'Codebook angeheftet! Jetzt versteht jeder sofort, was jede Variable bedeutet und in welcher Einheit sie gemessen wurde.',
              });
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
              codebookAdded
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800 cursor-default'
                : 'bg-white border-stone-300 text-stone-800 hover:border-emerald-500'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {codebookAdded ? 'Codebook angeheftet ✓' : 'Codebook anheften'}
          </button>
        </div>
      </section>

      {/* Step 2: License & Zenodo DOI */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              2
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-700" />
              Lizenz wählen & auf Zenodo sichern
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
          <button
            type="button"
            disabled={stamped}
            onClick={() => {
              sound.playSuccessStep();
              setLicense('cc-mit');
              onProgressChange(Math.round(((stepsDone + (license === 'cc-mit' ? 0 : 1)) / 5) * 100), false, {
                type: 'good',
                text: 'Klare Rechte! CC-BY 4.0 erlaubt Nachnutzung der Daten mit Namensnennung; MIT ist ideal für offenen Code.',
              });
            }}
            className={`text-left rounded-lg border p-2.5 transition cursor-pointer ${
              license === 'cc-mit'
                ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20'
                : 'border-stone-200 bg-[#fbf8f1] hover:border-emerald-400'
            }`}
          >
            <div className="font-semibold text-xs text-stone-900">CC-BY 4.0 (Daten) + MIT (Code)</div>
            <div className="text-[11px] text-stone-600 mt-0.5">Offen nachnutzbar mit Namensnennung</div>
          </button>

          <button
            type="button"
            disabled={stamped}
            onClick={() => {
              sound.playNudge();
              setLicense('all-rights');
              onProgressChange(Math.round((stepsDone / 5) * 100), false, {
                type: 'tip',
                text: 'Ohne offene Lizenz greift automatisch strenges Urheberrecht – andere dürfen den Code rechtlich kaum weiterverwenden!',
              });
            }}
            className={`text-left rounded-lg border p-2.5 transition cursor-pointer ${
              license === 'all-rights'
                ? 'border-amber-400 bg-amber-50'
                : 'border-stone-200 bg-[#fbf8f1] hover:border-stone-400'
            }`}
          >
            <div className="font-semibold text-xs text-stone-900">Keine Lizenz angeben</div>
            <div className="text-[11px] text-stone-600 mt-0.5">Standard: „Alle Rechte vorbehalten“</div>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={stamped || !!zenodoDoi}
            onClick={handleZenodo}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              zenodoDoi
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-700 text-white hover:bg-sky-600 active:scale-95'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            {zenodoDoi ? 'Auf Zenodo archiviert ✓' : 'Auf Zenodo archivieren (DOI erzeugen)'}
          </button>

          {zenodoDoi && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center overflow-hidden rounded font-mono-code text-[11px] shadow-sm"
            >
              <span className="bg-stone-800 text-stone-200 px-2 py-1">DOI</span>
              <span className="bg-sky-600 text-white px-2 py-1 font-semibold">{zenodoDoi}</span>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};
