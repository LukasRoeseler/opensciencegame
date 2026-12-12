import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SearchCheck, Wallet, Rocket, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { sound } from '../../utils/sound';
import type { CaseWorkbenchProps } from './Case1Planning';

interface JournalOffer {
  id: 'predatory' | 'hybrid' | 'diamond';
  name: string;
  cost: string;
  review: string;
  oaType: string;
  suspicious?: boolean;
}

const OFFERS: JournalOffer[] = [
  {
    id: 'predatory',
    name: 'Global MegaFast Education Letters',
    cost: '490 € (Gebühr nach Annahme)',
    review: '„Garantiertes Peer-Review in 48 Stunden!“',
    oaType: 'Nicht in DOAJ gelistet · Unbekanntes Editorial Board',
    suspicious: true,
  },
  {
    id: 'hybrid',
    name: 'Classic Education Review (Hybrid OA)',
    cost: '3.400 € APC (Über Budget!)',
    review: 'Seriöses Peer-Review (ca. 3 Monate)',
    oaType: 'Hybrid Open Access (ohne DEAL-Abdeckung)',
  },
  {
    id: 'diamond',
    name: 'Journal of Open Educational Research',
    cost: '0 € für Autor:innen & Lesende',
    review: 'Community-geführtes Peer-Review · In DOAJ gelistet',
    oaType: 'Diamond Open Access (CC-BY 4.0)',
  },
];

export const Case4Publishing: React.FC<CaseWorkbenchProps> = ({ onProgressChange, stamped }) => {
  const [flaggedPredatory, setFlaggedPredatory] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState<string | null>(null);
  const [preprintEnabled, setPreprintEnabled] = useState(false);

  const journalDone = selectedJournal === 'diamond';
  const stepsDone = (flaggedPredatory ? 1 : 0) + (journalDone ? 1 : 0) + (preprintEnabled ? 1 : 0);

  useEffect(() => {
    onProgressChange(Math.round((stepsDone / 3) * 100), stepsDone === 3);
  }, [stepsDone, onProgressChange]);

  const inspectOffer = (offer: JournalOffer) => {
    if (stamped) return;
    if (offer.id === 'predatory') {
      if (!flaggedPredatory) {
        sound.playSuccessStep();
        setFlaggedPredatory(true);
        onProgressChange(Math.round(((stepsDone + 1) / 3) * 100), stepsDone + 1 === 3, {
          type: 'good',
          text: 'Think-Check-Submit-Treffer! „48-Stunden-Review“ und fehlende DOAJ-Listung sind typische Warnsignale für Predatory Publishing.',
        });
      }
      return;
    }

    if (offer.id === 'hybrid') {
      sound.playNudge();
      onProgressChange(Math.round((stepsDone / 3) * 100), false, {
        type: 'tip',
        text: '3.400 € sprengen Claras 0-€-Budget! Tipp: Schau nach einem Diamond-OA-Journal (oder prüfe Green OA / Zweitveröffentlichung).',
      });
      return;
    }

    if (offer.id === 'diamond') {
      sound.playSuccessStep();
      setSelectedJournal('diamond');
      onProgressChange(Math.round(((stepsDone + (journalDone ? 0 : 1)) / 3) * 100), stepsDone + (journalDone ? 0 : 1) === 3, {
        type: 'good',
        text: 'Hervorragend! Diamond Open Access ist seriös begutachtet und kostet weder Autor:innen noch Lesende einen Cent.',
      });
    }
  };

  return (
    <div className="space-y-4 text-stone-800">
      {/* Budget HUD strip */}
      <div className="flex items-center justify-between rounded-lg bg-amber-100/90 border border-amber-300 px-3 py-2 text-xs">
        <span className="font-semibold text-amber-950 flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-amber-700" />
          Lehrstuhl-Budget für APCs: <strong>0 €</strong>
        </span>
        <span className="font-mono-code text-[11px] text-amber-900">
          Ziel: Seriös &amp; Open Access
        </span>
      </div>

      {/* Step 1: Think-Check-Submit & Journal Router */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
              1
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <SearchCheck className="w-4 h-4 text-amber-700" />
              Think-Check-Submit &amp; Journal wählen
            </h3>
          </div>
          <span className="font-mono-code text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
            {(flaggedPredatory ? 1 : 0) + (journalDone ? 1 : 0)}/2
          </span>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 mb-3">
          Prüfe die 3 Angebote: Markiere das <strong>unseriöse Angebot</strong> mit dem Think-Check-Submit-Check und wähle den passenden <strong>0-€-Open-Access-Weg</strong>.
        </p>

        <div className="space-y-2.5">
          {OFFERS.map((offer) => {
            const isFlagged = offer.id === 'predatory' && flaggedPredatory;
            const isPicked = offer.id === 'diamond' && journalDone;
            return (
              <motion.button
                key={offer.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                disabled={stamped}
                onClick={() => inspectOffer(offer)}
                className={`w-full text-left rounded-lg border p-3 transition-all cursor-pointer ${
                  isPicked
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20'
                    : isFlagged
                      ? 'border-rose-300 bg-rose-50/70 opacity-75'
                      : 'border-stone-200 bg-[#fbf8f1] hover:border-amber-400 hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-stone-900 flex items-center gap-1.5">
                      {isFlagged && <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />}
                      {isPicked && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      <span className={isFlagged ? 'line-through text-stone-500' : ''}>{offer.name}</span>
                    </div>
                    <div className="text-xs text-stone-600 mt-1">{offer.review}</div>
                    <div className="font-mono-code text-[11px] text-stone-500 mt-0.5">{offer.oaType}</div>
                  </div>
                  <span
                    className={`font-mono-code text-[11px] font-bold px-2 py-1 rounded shrink-0 ${
                      offer.id === 'diamond'
                        ? 'bg-emerald-100 text-emerald-800'
                        : offer.id === 'predatory'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {offer.cost}
                  </span>
                </div>
                {offer.suspicious && !isFlagged && (
                  <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Antippen, um Think-Check-Submit-Warnung zu prüfen
                  </div>
                )}
                {isFlagged && (
                  <div className="mt-1.5 text-[11px] font-semibold text-rose-700">
                    ✓ Als Predatory Journal erkannt &amp; aussortiert
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Preprint Booster */}
      <section className="rounded-xl border border-stone-300/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
              2
            </span>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
              <Rocket className="w-4 h-4 text-amber-700" />
              Sofortige Sichtbarkeit &amp; frühes Feedback
            </h3>
          </div>
        </div>
        <p className="text-xs text-stone-600 mb-3">
          Peer-Review dauert oft Monate. Wie können Schulen und Forschende die Studie <strong>schon heute</strong> kostenfrei lesen und konstruktiv kommentieren?
        </p>

        <button
          type="button"
          disabled={stamped || preprintEnabled}
          onClick={() => {
            sound.playSuccessStep();
            setPreprintEnabled(true);
            onProgressChange(Math.round(((stepsDone + 1) / 3) * 100), stepsDone + 1 === 3, {
              type: 'good',
              text: 'Aktiviert! Über einen fachlichen Preprint-Server (z. B. EdArXiv / PsyArXiv) erhält die Arbeit sofort eine DOI, Sichtbarkeit und offenes Preprint-Review.',
            });
          }}
          className={`w-full flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition cursor-pointer ${
            preprintEnabled
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 cursor-default'
              : 'border-amber-400 bg-amber-50/70 hover:bg-amber-100/70 text-stone-900'
          }`}
        >
          <div>
            <div className="font-bold text-xs sm:text-sm">
              {preprintEnabled
                ? 'Preprint auf EdArXiv / OSF Preprints veröffentlicht ✓'
                : 'Als Preprint hochladen + Preprint-Review freischalten'}
            </div>
            <div className="text-[11px] text-stone-600">
              Kostenlos · Sofort zitierbar · Kompatibel mit seriösen Journals
            </div>
          </div>
          <span className="font-mono-code text-[11px] font-bold px-2 py-1 rounded bg-white border border-current/20">
            0 €
          </span>
        </button>
      </section>
    </div>
  );
};
