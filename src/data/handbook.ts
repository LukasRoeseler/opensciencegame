export type PhaseId = 1 | 2 | 3 | 4;

export interface HandbookEntry {
  id: string;
  phase: PhaseId;
  title: string;
  shortTag: string;
  oneLiner: string;
  practicalTip: string;
  disciplineNote: string;
}

export const PHASE_META: Record<
  PhaseId,
  {
    label: string;
    shortLabel: string;
    color: string;
    badgeClass: string;
    accentHex: string;
  }
> = {
  1: {
    label: '1. Forschungsfragen & Planung',
    shortLabel: 'Planung',
    color: 'sky',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    accentHex: '#38bdf8',
  },
  2: {
    label: '2. Materialien & Daten',
    shortLabel: 'Materialien & Daten',
    color: 'emerald',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    accentHex: '#34d399',
  },
  3: {
    label: '3. Ergebnisse veröffentlichen',
    shortLabel: 'Veröffentlichen',
    color: 'amber',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    accentHex: '#fbbf24',
  },
  4: {
    label: '4. Ergebnisse kommunizieren',
    shortLabel: 'Kommunizieren',
    color: 'violet',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    accentHex: '#a78bfa',
  },
};

export const HANDBOOK_ENTRIES: HandbookEntry[] = [
  {
    id: 'discovery-justification',
    phase: 1,
    title: 'Discovery vs. Justification',
    shortTag: 'Planung',
    oneLiner:
      'Offenes Erkunden (Discovery) und gezieltes Hypothesentesten (Justification) sind beide wertvoll – entscheidend ist, sie transparent zu trennen.',
    practicalTip:
      'Kennzeichne klar, welche Analysen vorab festgelegt waren und welche erst beim Blick in die Daten entstanden sind.',
    disciplineNote: 'Fächerübergreifend · MüCOS Modul 1',
  },
  {
    id: 'preregistration',
    phase: 1,
    title: 'Präregistrierung & Analyseplan',
    shortTag: 'Planung',
    oneLiner:
      'Vor der Datenerhebung hältst du Forschungsfragen, Stichprobe und Auswertung mit Zeitstempel fest – das schützt vor dem „Garden of Forking Paths“.',
    practicalTip:
      'Eine Präregistrierung ist ein Plan, kein Gefängnis: Sinnvolle Abweichungen werden einfach offen begründet. Funktioniert auch für qualitative Forschung!',
    disciplineNote: 'Quantitativ, Qualitativ & Formal · MüCOS Modul 1',
  },
  {
    id: 'anonymization-care',
    phase: 2,
    title: 'Anonymisierung, FAIR & CARE',
    shortTag: 'Ethik & Daten',
    oneLiner:
      '„So offen wie möglich, so geschützt wie nötig“: FAIR macht Daten auffindbar & nutzbar, CARE schützt Rechte, Würde und Kontext von Teilnehmenden.',
    practicalTip:
      'Direkte und indirekte Merkmale (Name, Klinik, seltene Kombinationen) schwärzen. Wenn Rohdaten sensibel bleiben, helfen kontrollierter Zugang & offene Leitfäden.',
    disciplineNote: 'Qualitativ & Sensible Daten · MüCOS Modul 2',
  },
  {
    id: 'open-materials-codebook',
    phase: 2,
    title: 'Open Materials, Codebook & Open Code',
    shortTag: 'Reproduzierbarkeit',
    oneLiner:
      'Daten und Skripte nützen erst dann wirklich, wenn Abläufe, Variablen (Codebook) und relative Pfade sauber dokumentiert sind.',
    practicalTip:
      'Offene Dateiformate (.csv statt proprietärer Dateien), sprechende Variablennamen und ein kurzes README sparen dir und anderen Monate an Arbeit.',
    disciplineNote: 'Quantitativ & Formal · MüCOS Modul 2',
  },
  {
    id: 'zenodo-licenses',
    phase: 2,
    title: 'Repositorien (Zenodo) & Lizenzen',
    shortTag: 'Archivierung',
    oneLiner:
      'Auf Repositorien wie Zenodo erhalten Daten, Materialien und Code eine dauerhafte DOI – erst eine Lizenz (z. B. CC-BY, MIT) erlaubt rechtssichere Nachnutzung.',
    practicalTip:
      'Ohne Lizenz gilt automatisch strenges Urheberrecht. Typisch: CC-BY 4.0 für Texte/Daten/Materialien, MIT oder GPL für Code.',
    disciplineNote: 'Fächerübergreifend · MüCOS Modul 2 & Zenodo-Flyer',
  },
  {
    id: 'open-access-preprints',
    phase: 3,
    title: 'Open Access (Diamond/Green) & Preprints',
    shortTag: 'Publizieren',
    oneLiner:
      'Diamond OA kostet weder Autor:innen noch Lesende Gebühren. Preprints machen Ergebnisse sofort sichtbar und ermöglichen frühes Feedback (Preprint-Review).',
    practicalTip:
      'Kein Budget für teure Gold-OA-Gebühren? Prüfe Diamond-Journals oder kombiniere klassische Einreichung mit Green OA (Zweitveröffentlichung im Uni-Repositorium) + Preprint.',
    disciplineNote: 'Fächerübergreifend · MüCOS Modul 3 & OA-Flyer',
  },
  {
    id: 'think-check-submit',
    phase: 3,
    title: 'Think · Check · Submit',
    shortTag: 'Qualitätssicherung',
    oneLiner:
      'Eine einfache Checkliste, um seriöse Fachzeitschriften sicher von unseriösen „Predatory Journals“ zu unterscheiden.',
    practicalTip:
      'Warnsignale: versprochenes Peer-Review in 48 Stunden, unklare Herausgeber:innen, fehlende Listung in DOAJ/bekannten Verzeichnissen.',
    disciplineNote: 'Fächerübergreifend · MüCOS OA-Flyer',
  },
  {
    id: 'scicomm-oer',
    phase: 4,
    title: 'SciComm, OER & Interaktive Dashboards',
    shortTag: 'Kommunikation',
    oneLiner:
      'Verständliche Zusammenfassungen, freie Lehrmaterialien (OER) und interaktive Dashboards tragen Forschung über die Fachcommunity hinaus.',
    practicalTip:
      'Gute Wissenschaftskommunikation übersetzt Fachjargon klar und zugänglich – bleibt aber ehrlich bei Grenzen und Unsicherheiten statt zu übertreiben.',
    disciplineNote: 'Fächerübergreifend · MüCOS Modul 4',
  },
];
