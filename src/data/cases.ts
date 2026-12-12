import type { PhaseId } from './handbook';

export type CharacterId = 'lena' | 'tariq' | 'maya' | 'clara';
export type Mood = 'thinking' | 'curious' | 'happy' | 'proud';

export interface CaseDefinition {
  id: string;
  order: number;
  phase: PhaseId;
  disciplineBadge: string;
  projectCode: string;
  title: string;
  subtitle: string;
  character: {
    id: CharacterId;
    name: string;
    role: string;
    introLine: string;
    midLine: string;
    readyLine: string;
    stampedLine: string;
  };
  stampLabel: string;
  stampSublabel: string;
  stampColor: 'emerald' | 'sky' | 'amber' | 'violet';
  unlocksHandbookIds: string[];
  impactHeadline: string;
  impactDetail: string;
  impactMetric: string;
}

export const CASES: CaseDefinition[] = [
  {
    id: 'case-1-planning',
    order: 1,
    phase: 1,
    disciplineBadge: 'Quantitativ · Psychologie',
    projectCode: 'OSC-2029-01',
    title: 'Schlafqualität & Lernleistung',
    subtitle: 'Forschungsplanung vor dem Start der Datenerhebung',
    character: {
      id: 'lena',
      name: 'Lena Bergmann',
      role: 'Doktorandin · Psychologie',
      introLine:
        'Hi! Nächste Woche startet meine Studie. Ich habe eine klare Hauptidee – aber auch spannende Nebenfragen. Wie plane ich das sauber, ohne mich einzuschränken?',
      midLine:
        'Ah! Explorative Ideen darf ich also behalten, solange ich sie klar kennzeichne. Jetzt fehlt noch der richtige Plan vor der Datenerhebung!',
      readyLine:
        'Stark! Das fühlt sich richtig strukturiert an. Kannst du den Plan jetzt offiziell absegnen?',
      stampedLine:
        'Danke dir! Ich lege direkt los – und melde mich wieder, wenn die Ergebnisse fertig sind!',
    },
    stampLabel: 'PLAN BEREIT',
    stampSublabel: 'PRÄREGISTRIERT & TRANSPARENT',
    stampColor: 'sky',
    unlocksHandbookIds: ['discovery-justification', 'preregistration'],
    impactHeadline: 'Lenas Studie ohne „Garden of Forking Paths“ gestartet',
    impactDetail:
      'Durch die klare Trennung von konfirmatorischer Hypothese und Exploration blieb die Auswertung nachvollziehbar – und eine unerwartete Nebenbeobachtung wurde ehrlich als neue Idee dokumentiert.',
    impactMetric: '+100 % Planungs-Klarheit',
  },
  {
    id: 'case-2-qualitative',
    order: 2,
    phase: 2,
    disciplineBadge: 'Qualitativ · Soziologie',
    projectCode: 'OSC-2029-02',
    title: 'Alltag auf der Pflegestation',
    subtitle: 'Tiefeninterviews sensibel aufbereiten & teilen',
    character: {
      id: 'tariq',
      name: 'Dr. Tariq Al-Mansoor',
      role: 'Postdoc · Soziologie',
      introLine:
        'Hallo! Ich möchte meine qualitative Pflege-Studie im Sinne von Open Science teilen – aber in den Transkripten stehen echte Namen und Stationen. Einfach alles löschen?',
      midLine:
        'Genial, wie sauber der Anonymizer arbeitet! Jetzt bleibt die Frage: Wie teilen wir das Ganze, sodass Datenschutz und Nachnutzbarkeit zusammenpassen?',
      readyLine:
        'FAIR und CARE unter einem Hut – die Pflegekräfte sind geschützt und andere Forschende können den Leitfaden direkt nutzen. Stempel drauf?',
      stampedLine:
        'Was für eine Erleichterung. Endlich weiß ich, wie Open Science auch in qualitativer Forschung klappt!',
    },
    stampLabel: 'FAIR & CARE',
    stampSublabel: 'GESCHÜTZT & NACHNUTZBAR',
    stampColor: 'emerald',
    unlocksHandbookIds: ['anonymization-care'],
    impactHeadline: 'Tariqs Interview-Leitfaden hilft 3 neuen Pflegestudien',
    impactDetail:
      'Der offen geteilte Leitfaden wurde sofort weiterverwendet, während die anonymisierten Transkripte über kontrollierten Zugang geschützt nachgenutzt wurden.',
    impactMetric: '3 Teams · 0 Datenschutzrisiken',
  },
  {
    id: 'case-3-repro',
    order: 3,
    phase: 2,
    disciplineBadge: 'Formal / Data Science',
    projectCode: 'OSC-2029-03',
    title: 'Radverkehr & Pendelzeiten',
    subtitle: 'Analyse-Code, Codebook & Zenodo-Archivierung',
    character: {
      id: 'maya',
      name: 'Maya Lindholm',
      role: 'Data Scientist · Geoinformatik',
      introLine:
        'Hey! Auf meinem Laptop läuft mein Analyse-Skript super – aber mein Kollege bekommt nur Fehlermeldungen und versteht meine Spaltennamen nicht. Hilfst du beim Aufräumen?',
      midLine:
        'Yes, das Skript läuft reproduzierbar durch! Jetzt noch eine klare Lizenz wählen und mit dauerhafter DOI auf Zenodo sichern.',
      readyLine:
        'DOI steht, Lizenz passt, Code läuft überall. Bereit für das Siegel?',
      stampedLine:
        'Mega! Ab sofort mache ich relative Pfade, Codebook und Zenodo-DOI bei jedem Projekt.',
    },
    stampLabel: 'REPRODUCIBLE',
    stampSublabel: 'OPEN CODE · CODEBOOK · DOI',
    stampColor: 'emerald',
    unlocksHandbookIds: ['open-materials-codebook', 'zenodo-licenses'],
    impactHeadline: 'Mayas Datensatz 28× über Zenodo-DOI nachgenutzt',
    impactDetail:
      'Weil Skript, offenes CSV, Codebook und CC-BY/MIT-Lizenz sauber verknüpft waren, konnte eine Stadtplanungs-Gruppe die Simulation in 5 Minuten nachrechnen.',
    impactMetric: '28 Nachnutzungen · 1 DOI',
  },
  {
    id: 'case-4-publishing',
    order: 4,
    phase: 3,
    disciplineBadge: 'Fächerübergreifend · Bildung',
    projectCode: 'OSC-2029-04',
    title: 'Leseförderung in Grundschulen',
    subtitle: 'Open Access veröffentlichen mit 0 € APC-Budget',
    character: {
      id: 'clara',
      name: 'Prof. Clara Weber',
      role: 'Erziehungswissenschaft',
      introLine:
        'Guten Tag! Unser Artikel ist fertig, aber wir haben 0 € Budget für Publikationsgebühren. Hier liegen drei Angebote – und eine merkwürdige E-Mail. Welcher Weg ist seriös und offen?',
      midLine:
        'Gut, dass wir das verdächtige Journal mit Think-Check-Submit aussortiert haben! Und wie bekommen wir jetzt sofortige Sichtbarkeit UND dauerhaften Open Access für 0 €?',
      readyLine:
        '0 € Gebühren, seriöses Peer-Review und direkt als Preprint lesbar – genau so sollte Publizieren funktionieren!',
      stampedLine:
        'Herzlichen Dank! Ich nehme das „Think-Check-Submit“-Schema gleich mit in meinen Lehrstuhl.',
    },
    stampLabel: 'OPEN ACCESS',
    stampSublabel: 'SERIÖS · FREI ZUGÄNGLICH',
    stampColor: 'amber',
    unlocksHandbookIds: ['open-access-preprints', 'think-check-submit'],
    impactHeadline: '3.400 € gespart – 1.800 freie Downloads im ersten Monat',
    impactDetail:
      'Durch Preprint + Diamond Open Access konnten Grundschullehrkräfte und Eltern die Ergebnisse sofort kostenlos lesen – ohne Paywall und ohne Gebühren.',
    impactMetric: '0 € Kosten · 1.800 Downloads',
  },
  {
    id: 'case-5-scicomm',
    order: 5,
    phase: 4,
    disciplineBadge: 'SciComm & OER · Psychologie',
    projectCode: 'OSC-2029-05',
    title: 'Schlaf & Lernen – für alle nutzbar',
    subtitle: 'Ergebnisse verständlich teilen & als OER aufbereiten',
    character: {
      id: 'lena',
      name: 'Lena Bergmann',
      role: 'Doktorandin · Psychologie (zurück!)',
      introLine:
        'Ich bin wieder da! Meine Schlaf-Studie aus Phase 1 ist fertig und veröffentlicht. Jetzt möchte ich, dass auch Studis und Dozierende sie verstehen und nutzen können – ohne Hype!',
      midLine:
        'Die Übersetzung liest sich viel klarer und bleibt trotzdem wissenschaftlich ehrlich. Welche offenen Formate packen wir noch mit ins Transfer-Paket?',
      readyLine:
        'Ein offenes Lehrpaket und ein interaktives Dashboard – damit lebt die Studie richtig weiter. Gibst du den Abschluss-Stempel?',
      stampedLine:
        'Von der ersten Idee bis zum offenen Lehrmaterial – das war die beste Beratung überhaupt!',
    },
    stampLabel: 'READY TO SHARE',
    stampSublabel: 'SCICOMM · OER · DASHBOARD',
    stampColor: 'violet',
    unlocksHandbookIds: ['scicomm-oer'],
    impactHeadline: 'Lenas OER-Folien laufen an 14 Hochschulen',
    impactDetail:
      'Die verständliche Zusammenfassung erreichte tausende Studierende, und Lehrende übernahmen das CC-BY-Lehrpaket samt interaktivem Dashboard direkt in ihre Seminare.',
    impactMetric: '14 Hochschulen · OER CC-BY',
  },
];
