import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  BookOpen,
  CalendarCheck,
  ChartColumn,
  Compass,
  EyeOff,
  FileBadge,
  Gauge,
  GraduationCap,
  Languages,
  ListChecks,
  LockOpen,
  Scale,
  SearchCheck,
  Send,
  SquareTerminal,
  Users,
} from 'lucide-react';

export type ToolId =
  | 'praereg'
  | 'plan'
  | 'power'
  | 'explor'
  | 'anonym'
  | 'repo'
  | 'codebook'
  | 'lizenz'
  | 'repro'
  | 'preprint'
  | 'oa'
  | 'pruefen'
  | 'credit'
  | 'klartext'
  | 'einordnen'
  | 'oer'
  | 'dashboard';

export interface Tool {
  id: ToolId;
  label: string;
  icon: LucideIcon;
  color: string;
  desc: string;
  /** when to reach for it */
  when: string;
  /** typical signal words */
  ex: string;
}

export const TOOLS: Record<ToolId, Tool> = {
  praereg: {
    id: 'praereg',
    label: 'Präreg',
    icon: CalendarCheck,
    color: '#2f6fdb',
    desc: 'Hypothesen und Plan vor der Erhebung mit Zeitstempel festhalten.',
    when: 'Der Plan ist noch nicht vorab festgelegt: Hypothese oder Hauptergebnis kommen „später“.',
    ex: '„formulieren wir, wenn die Daten da sind“',
  },
  plan: {
    id: 'plan',
    label: 'Analyseplan',
    icon: ListChecks,
    color: '#7b4fd6',
    desc: 'Ausschlüsse, Tests und Kovariaten vorab festlegen.',
    when: 'Wie ausgewertet wird, soll erst nach Blick in die Daten entschieden werden.',
    ex: '„je nachdem, wie es aussieht“ · „probieren mehrere Tests“',
  },
  power: {
    id: 'power',
    label: 'Stichprobe',
    icon: Gauge,
    color: '#d9822b',
    desc: 'Stichprobengröße vorab per Poweranalyse begründen.',
    when: 'Die Zahl der Teilnehmenden ist nicht begründet.',
    ex: '„so viele wie möglich“ · „bis es signifikant ist“',
  },
  explor: {
    id: 'explor',
    label: 'Explorativ',
    icon: Compass,
    color: '#1f9a8a',
    desc: 'Ungeplante Befunde ehrlich als explorativ kennzeichnen.',
    when: 'Im Ergebnisteil: Ein Befund war NICHT vorab geplant, wird aber als erwartet verkauft.',
    ex: '„fiel uns beim Auswerten auf … wie erwartet“',
  },
  anonym: {
    id: 'anonym',
    label: 'Anonym',
    icon: EyeOff,
    color: '#3a3a3a',
    desc: 'Personen schützen: Namen und Orte pseudonymisieren oder vergröbern.',
    when: 'Namen, Orte oder Details machen eine Person erkennbar.',
    ex: 'Klarnamen · Station 4B · Geburtsdatum',
  },
  repo: {
    id: 'repo',
    label: 'Repositorium',
    icon: Archive,
    color: '#2f6fdb',
    desc: 'Dauerhaft archivieren, mit DOI – z. B. Zenodo oder OSF.',
    when: 'Daten oder Material sind nur „auf Anfrage“ oder an einem wackeligen Ort.',
    ex: '„auf Anfrage“ · „auf meiner Website“',
  },
  codebook: {
    id: 'codebook',
    label: 'Codebook',
    icon: BookOpen,
    color: '#b8862b',
    desc: 'Jede Variable erklären: Name, Bedeutung, Wertebereich.',
    when: 'Niemand versteht, was in den Variablen steckt.',
    ex: 'v1, v2, x_tmp',
  },
  lizenz: {
    id: 'lizenz',
    label: 'Lizenz',
    icon: FileBadge,
    color: '#2e8b57',
    desc: 'Nachnutzung regeln: CC BY für Daten und Material, MIT für Code.',
    when: 'Es fehlt eine Lizenz – oder es heißt „alle Rechte vorbehalten“.',
    ex: '„noch offen“ · „©, alle Rechte vorbehalten“',
  },
  repro: {
    id: 'repro',
    label: 'Repro',
    icon: SquareTerminal,
    color: '#c2410c',
    desc: 'Läuft überall: offene Formate, relative Pfade, Versionen, Seed.',
    when: 'Der Code läuft nur auf einem Rechner: Pfade, Versionen, Dateiformate.',
    ex: 'C:/Users/… · „R“ ohne Version · .xlsx',
  },
  preprint: {
    id: 'preprint',
    label: 'Preprint',
    icon: Send,
    color: '#d9822b',
    desc: 'Ergebnisse sofort frei teilen – vor dem Peer Review, mit DOI.',
    when: 'Ergebnisse sollen erst nach dem Peer Review geteilt werden.',
    ex: '„erst wenn das Paper erschienen ist“',
  },
  oa: {
    id: 'oa',
    label: 'Open Access',
    icon: LockOpen,
    color: '#e8590c',
    desc: 'Frei lesbar publizieren: Diamond, Gold oder Green (Zweitveröffentlichung).',
    when: 'Das veröffentlichte Paper liegt hinter einer Paywall – oder kostet hohe Gebühren.',
    ex: '„Closed Access“ · „3.900 € Gebühr“',
  },
  pruefen: {
    id: 'pruefen',
    label: 'Prüfen',
    icon: SearchCheck,
    color: '#7b4fd6',
    desc: 'Think. Check. Submit. – Journal prüfen: DOAJ, Review, Herausgeber.',
    when: 'Ein Journal oder eine Einladung wirkt unseriös.',
    ex: '„garantierte Annahme“ · „Review in 72 h“',
  },
  credit: {
    id: 'credit',
    label: 'CRediT',
    icon: Users,
    color: '#1f9a8a',
    desc: 'Wer hat was beigetragen? Rollen transparent und fair ausweisen.',
    when: 'Wer was beigetragen hat, ist unfair oder unsichtbar.',
    ex: 'Ehrenautor:in · ungenannte Hilfskraft',
  },
  klartext: {
    id: 'klartext',
    label: 'Klartext',
    icon: Languages,
    color: '#2f6fdb',
    desc: 'Fachjargon in verständliche Sprache übersetzen.',
    when: 'Laien sollen es lesen, aber da steht Statistik-Jargon.',
    ex: 'd = 0.21 · β = 0.34 · Mehrebenenmodell',
  },
  einordnen: {
    id: 'einordnen',
    label: 'Einordnen',
    icon: Scale,
    color: '#c0392b',
    desc: 'Kein Hype: nur sagen, was die Daten zeigen – mit Unsicherheit.',
    when: 'Die Aussage ist stärker, als die Daten hergeben.',
    ex: '„Sensation“ · „beweist“ · „für alle“',
  },
  oer: {
    id: 'oer',
    label: 'OER',
    icon: GraduationCap,
    color: '#2e8b57',
    desc: 'Lehrmaterial offen lizenzieren und auffindbar teilen.',
    when: 'Lehrmaterial ist gesperrt oder versteckt.',
    ex: '„Weitergabe verboten“ · „passwortgeschützt“',
  },
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    icon: ChartColumn,
    color: '#b8862b',
    desc: 'Interaktiv: Leser:innen erkunden die Ergebnisse selbst.',
    when: 'Ergebnisse sind in Tabellen vergraben.',
    ex: '„Tabelle A7, S. 212“',
  },
};

const PLAN: ToolId[] = ['praereg', 'plan', 'power'];

/** Explains a typical mix-up: right passage, but `used` instead of `correct`. */
export function confusionNote(used: ToolId, correct: ToolId): string {
  const pair = (a: ToolId | ToolId[], b: ToolId | ToolId[]) =>
    ([] as ToolId[]).concat(a).includes(used) && ([] as ToolId[]).concat(b).includes(correct);

  if (pair(PLAN, 'explor'))
    return 'Zu spät zum Planen – die Daten sind schon ausgewertet. Jetzt hilft nur: ehrlich kennzeichnen.';
  if (pair('explor', PLAN)) return 'Hier gibt es noch keine Ergebnisse – das ist ein Plan. Explorativ kennzeichnet man Befunde.';
  if (pair('praereg', 'plan')) return 'Die Hypothese ist nicht das Problem – es geht darum, WIE ausgewertet wird.';
  if (pair('plan', 'praereg')) return 'Nicht das Wie der Auswertung – es fehlt, WAS vorab festgelegt und registriert wird.';
  if (pair(['praereg', 'plan'], 'power')) return 'Es geht um die Anzahl: Wie viele Personen braucht es – und warum?';
  if (pair('power', ['praereg', 'plan'])) return 'Die Stichprobe ist hier nicht das Problem.';
  if (pair('repo', 'lizenz')) return 'Wo es liegt, ist geklärt – aber was dürfen andere damit tun?';
  if (pair('lizenz', 'repo')) return 'Erst muss es dauerhaft irgendwo liegen – wo?';
  if (pair(['repo', 'lizenz'], 'anonym')) return 'Teilen ja – aber zuerst die Menschen in den Daten schützen.';
  if (pair('anonym', 'repo')) return 'Hier stehen keine Personendaten – das Material kann offen geteilt werden.';
  if (pair('codebook', 'repro')) return 'Nicht die Variablen – der Code muss auf jedem Rechner laufen.';
  if (pair('repro', 'codebook')) return 'Der Code läuft – aber versteht jemand die Variablen?';
  if (pair('oa', 'preprint')) return 'Es geht ums Timing: teilen, bevor das Review durch ist.';
  if (pair('preprint', 'oa')) return 'Es geht um das veröffentlichte Paper: frei lesbar statt Paywall.';
  if (pair('oa', 'pruefen')) return 'Erst prüfen, ob das Journal überhaupt seriös ist.';
  if (pair('klartext', 'einordnen')) return 'Verständlich ist es schon – aber übertrieben. Was zeigen die Daten wirklich?';
  if (pair('einordnen', 'klartext')) return 'Die Aussage stimmt – aber versteht das ein Laie?';
  if (pair('lizenz', 'oer')) return 'Fast! Bei Lehrmaterial heißt offen lizenziert und geteilt: OER.';
  return `Richtige Stelle, anderes Werkzeug. Gesucht: ${TOOLS[correct].when}`;
}
