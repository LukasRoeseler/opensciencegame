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
}

export const TOOLS: Record<ToolId, Tool> = {
  praereg: {
    id: 'praereg',
    label: 'Präreg',
    icon: CalendarCheck,
    color: '#2f6fdb',
    desc: 'Hypothesen und Plan vor der Erhebung mit Zeitstempel festhalten.',
  },
  plan: {
    id: 'plan',
    label: 'Analyseplan',
    icon: ListChecks,
    color: '#7b4fd6',
    desc: 'Ausschlüsse, Tests und Kovariaten vorab festlegen.',
  },
  power: {
    id: 'power',
    label: 'Stichprobe',
    icon: Gauge,
    color: '#d9822b',
    desc: 'Stichprobengröße vorab per Poweranalyse begründen.',
  },
  explor: {
    id: 'explor',
    label: 'Explorativ',
    icon: Compass,
    color: '#1f9a8a',
    desc: 'Ungeplante Befunde ehrlich als explorativ kennzeichnen.',
  },
  anonym: {
    id: 'anonym',
    label: 'Anonym',
    icon: EyeOff,
    color: '#3a3a3a',
    desc: 'Personen schützen: Namen und Orte pseudonymisieren oder vergröbern.',
  },
  repo: {
    id: 'repo',
    label: 'Repositorium',
    icon: Archive,
    color: '#2f6fdb',
    desc: 'Dauerhaft archivieren, mit DOI – z. B. Zenodo oder OSF.',
  },
  codebook: {
    id: 'codebook',
    label: 'Codebook',
    icon: BookOpen,
    color: '#b8862b',
    desc: 'Jede Variable erklären: Name, Bedeutung, Wertebereich.',
  },
  lizenz: {
    id: 'lizenz',
    label: 'Lizenz',
    icon: FileBadge,
    color: '#2e8b57',
    desc: 'Nachnutzung regeln: CC BY für Daten und Material, MIT für Code.',
  },
  repro: {
    id: 'repro',
    label: 'Repro',
    icon: SquareTerminal,
    color: '#c2410c',
    desc: 'Läuft überall: offene Formate, relative Pfade, Versionen, Seed.',
  },
  preprint: {
    id: 'preprint',
    label: 'Preprint',
    icon: Send,
    color: '#d9822b',
    desc: 'Ergebnisse sofort frei teilen – vor dem Peer Review, mit DOI.',
  },
  oa: {
    id: 'oa',
    label: 'Open Access',
    icon: LockOpen,
    color: '#e8590c',
    desc: 'Frei lesbar publizieren: Diamond, Gold oder Green (Zweitveröffentlichung).',
  },
  pruefen: {
    id: 'pruefen',
    label: 'Prüfen',
    icon: SearchCheck,
    color: '#7b4fd6',
    desc: 'Think. Check. Submit. – Journal prüfen: DOAJ, Review, Herausgeber.',
  },
  credit: {
    id: 'credit',
    label: 'CRediT',
    icon: Users,
    color: '#1f9a8a',
    desc: 'Wer hat was beigetragen? Rollen transparent und fair ausweisen.',
  },
  klartext: {
    id: 'klartext',
    label: 'Klartext',
    icon: Languages,
    color: '#2f6fdb',
    desc: 'Fachjargon in verständliche Sprache übersetzen.',
  },
  einordnen: {
    id: 'einordnen',
    label: 'Einordnen',
    icon: Scale,
    color: '#c0392b',
    desc: 'Kein Hype: nur sagen, was die Daten zeigen – mit Unsicherheit.',
  },
  oer: {
    id: 'oer',
    label: 'OER',
    icon: GraduationCap,
    color: '#2e8b57',
    desc: 'Lehrmaterial offen lizenzieren und auffindbar teilen.',
  },
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    icon: ChartColumn,
    color: '#b8862b',
    desc: 'Interaktiv: Leser:innen erkunden die Ergebnisse selbst.',
  },
};
