import type { ToolId } from './tools';

export interface Fix {
  tools: ToolId[];
  to: string;
  note: string;
}

export interface Seg {
  t: string;
  fix?: Fix;
  /** Shown when someone "fixes" this (already fine) passage. */
  ok?: string;
}

export interface Para {
  label?: string;
  segs: Seg[];
}

export interface Doc {
  id: string;
  kind: string;
  from: string;
  note: string;
  body: Para[];
}

export interface Day {
  id: number;
  title: string;
  phase: string;
  tools: ToolId[];
  /** one rule of thumb that separates easily confused tools */
  rule: string;
  docs: Doc[];
}

// ---------- tiny authoring helpers ----------
const s = (t: string, ok?: string): Seg => ({ t, ok });
const f = (t: string, tools: ToolId | ToolId[], to: string, note: string): Seg => ({
  t,
  fix: { tools: Array.isArray(tools) ? tools : [tools], to, note },
});
const p = (label: string | null, ...segs: Seg[]): Para => ({ label: label ?? undefined, segs });

export const DAYS: Day[] = [
  // ───────────────────────────── TAG 1 ─────────────────────────────
  {
    id: 1,
    title: 'Planen',
    phase: 'Planung & Design',
    rule: 'Steht da ein Plan (vor den Daten)? → Präreg, Analyseplan, Stichprobe. Unklar, wo die Daten liegen, wie lange, ob sie geteilt werden? → DMP. Stehen da schon Ergebnisse? → Ungeplantes nur noch als Explorativ kennzeichnen.',
    tools: ['praereg', 'plan', 'power', 'dmp', 'explor'],
    docs: [
      {
        id: '1a',
        kind: 'Studienplan',
        from: 'Lena K. · Psychologie',
        note: 'Ich starte nächste Woche! Schaust du kurz drüber?',
        body: [
          p('Titel', s('Hintergrundmusik und Konzentration beim Lernen')),
          p('Frage', s('Lernen Studierende mit Musik schlechter als in Stille?')),
          p(
            'Hypothese',
            f(
              'Die genaue Hypothese formulieren wir, wenn die Daten da sind.',
              'praereg',
              'H1: Mit Musik lösen Teilnehmende weniger Testfragen richtig als in Stille. Registriert auf OSF am 03.03.',
              'Erst festlegen, dann erheben – sonst passt jede Hypothese.'
            )
          ),
          p(
            'Ablauf',
            s(
              'Zufällige Zuteilung zu Musik oder Stille, 20 Minuten Lernzeit, danach ein Test mit 30 Fragen.',
              'Randomisiert und klar beschrieben. Passt!'
            )
          ),
          p(
            'Stichprobe',
            f(
              'Wir erheben so lange, bis das Ergebnis signifikant ist.',
              'power',
              'N = 128 (64 pro Gruppe) laut Poweranalyse für d = 0.5 und 80 % Power. Danach ist Schluss.',
              '„Bis es signifikant ist“ treibt die Fehlerrate hoch.'
            )
          ),
        ],
      },
      {
        id: '1b',
        kind: 'Analyseplan',
        from: 'Jonas B. · Sportwissenschaft',
        note: 'Analyse mach ich spontan. Wie immer.',
        body: [
          p(
            'Hypothese',
            s(
              'Teams mit rotierender Kapitänsrolle gewinnen häufiger als Teams mit fester Kapitänsrolle.',
              'Konkret und gerichtet – die Hypothese steht.'
            )
          ),
          p(
            'Daten',
            s(
              'Alle 412 Spiele der Saison 2025/26 aus der öffentlichen Ligadatenbank.',
              'Vollerhebung einer Saison – die Stichprobe ist begründet.'
            )
          ),
          p(
            'Zeitpunkt',
            f(
              'Den Plan schreiben wir auf, sobald wir die Daten durchgeschaut haben.',
              'praereg',
              'Der Plan wird vor dem ersten Blick in die Daten auf OSF registriert.',
              'Auch bei vorhandenen Daten: registrieren, bevor man reinschaut.'
            )
          ),
          p(
            'Ausschlüsse',
            f(
              'Ausreißer entfernen wir, je nachdem wie die Grafiken aussehen.',
              'plan',
              'Ausgeschlossen werden nur abgebrochene Spiele (< 60 Minuten) – vorab festgelegt.',
              'Entscheiden nach Blick auf die Daten = Garden of Forking Paths.'
            )
          ),
          p(
            'Test',
            f(
              'Wir probieren mehrere Tests aus und berichten den, der am besten passt.',
              'plan',
              'Logistische Regression (Sieg ja/nein), α = .05. Das Skript liegt bei.',
              'Viele Versuche = viele Zufallstreffer. Einer, vorab festgelegt.'
            )
          ),
        ],
      },
      {
        id: '1c',
        kind: 'Ergebnisteil · Entwurf',
        from: 'Dr. Mia S. · Bildungsforschung',
        note: 'Wir haben noch was Spannendes gefunden!',
        body: [
          p('Präregistriert', s('Nur H1: Feedbackbögen verbessern die Leistung.', 'Das ist der registrierte Plan – an ihm misst du den Rest.')),
          p(
            'Ergebnisse',
            s(
              'Wie präregistriert verbesserten sich Schüler:innen mit Feedbackbögen stärker als ohne (d = 0.41).',
              'Das war geplant – also konfirmatorisch. Kein Label nötig.'
            ),
            s(
              'Die Stichprobe umfasste wie geplant 240 Schüler:innen aus 12 Klassen.',
              'Geplant und erreicht. Genau so!'
            )
          ),
          p(
            null,
            f(
              'Beim Auswerten fiel uns auf, dass der Effekt bei Mädchen größer ist – das bestätigt unsere Hypothese.',
              'explor',
              'Explorativ (nicht präregistriert): Bei Mädchen war der Effekt größer – das muss eine neue Studie prüfen.',
              'Nachträglich gefunden ≠ vorher vermutet. Ehrlich kennzeichnen!'
            )
          ),
          p(
            null,
            f(
              'Weitere Vergleiche ergaben: Vormittagsklassen schnitten besser ab (p = .049) – wie erwartet.',
              'explor',
              'Explorativ: Vormittags- und Nachmittagsklassen unterschieden sich (p = .049) – ein Hinweis, kein Beleg.',
              'Context of Discovery: gut für neue Ideen, kein Beweis.'
            )
          ),
        ],
      },
      {
        id: '1d',
        kind: 'Projektskizze',
        from: 'Ali R. · Medizin',
        note: 'Gutachter wollen „mehr Transparenz“. Hä?',
        body: [
          p('Ziel', s('Wir untersuchen, ob ein Atemtraining Prüfungsangst reduziert.')),
          p(
            'Design',
            s(
              'Randomisierte Zuteilung zu Atemtraining oder Wartegruppe, Messung vor und nach sechs Wochen.',
              'Randomisiert mit Kontrollgruppe – stark!'
            )
          ),
          p(
            'Stichprobe',
            f(
              'So viele Studierende, wie wir im Semester bekommen.',
              'power',
              'N = 90 laut Poweranalyse (Effekt aus der Pilotstudie, 90 % Power).',
              '„So viele wie möglich“ ist kein Plan.'
            )
          ),
          p(
            'Outcomes',
            f(
              'Wir messen Angst, Schlaf, Noten und Puls und schauen, was sich verändert.',
              ['praereg', 'plan'],
              'Primär: Prüfungsangst (Fragebogen). Sekundär: Schlaf, Noten, Puls. Alles vorab registriert.',
              'Viele Outcomes ohne Hauptziel = viele Chancen auf Zufallsfunde.'
            )
          ),
          p(
            'Format',
            s(
              'Wir reichen als Registered Report ein: Begutachtung von Fragestellung und Methode vor der Datenerhebung.',
              'Ein Registered Report ist schon die stärkste Form der Präregistrierung!'
            )
          ),
        ],
      },
      {
        id: '1e',
        kind: 'Förderantrag · Forschungsdaten',
        from: 'Jonas B. · Soziologie',
        note: 'Der Abschnitt zu Daten ist Pflicht. Reicht das so?',
        body: [
          p('Studie', s('Online-Befragung von 600 Pflegekräften zur Arbeitsbelastung.')),
          p(
            'Speicherung',
            f(
              'Die Daten liegen auf meinem Laptop, Backup auf einem USB-Stick.',
              'dmp',
              'Speicherung auf dem Uni-Server, verschlüsselt, tägliches Backup; Zugriff nur fürs Projektteam.',
              'Ein DMP klärt vorab: Wo liegen die Daten sicher?'
            )
          ),
          p(
            'Aufbewahrung',
            f(
              'Wie lange wir die Daten aufheben, entscheiden wir nach dem Projekt.',
              'dmp',
              'Aufbewahrung: 10 Jahre nach Projektende, wie es die gute wissenschaftliche Praxis verlangt.',
              'Aufbewahrungsfristen gehören in den Plan, nicht ans Ende.'
            )
          ),
          p(
            'Formate',
            s(
              'Rohdaten als .csv, Fragebogen als PDF.',
              'Offene, langlebige Formate – vorbildlich!'
            )
          ),
          p(
            'Nachnutzung',
            f(
              'Ob wir die Daten teilen, überlegen wir am Ende.',
              'dmp',
              'Anonymisierte Daten nach Projektende auf Zenodo (CC BY). Die Einwilligung dafür holen wir schon bei der Befragung ein.',
              'Teilen früh planen – sonst fehlt später die Einwilligung.'
            )
          ),
          p('Ethik', s('Das Ethikvotum ist beantragt.', 'Schon geregelt – nichts zu tun.')),
        ],
      },
    ],
  },

  // ───────────────────────────── TAG 2 ─────────────────────────────
  {
    id: 2,
    title: 'Teilen',
    phase: 'Materialien & Daten',
    rule: 'Menschen erkennbar? → Anonym. Wo liegt es? → Repositorium. Was darf man damit? → Lizenz. Was bedeuten Variablen? → Codebook. Läuft der Code überall? → Repro.',
    tools: ['anonym', 'repo', 'codebook', 'lizenz', 'repro'],
    docs: [
      {
        id: '2a',
        kind: 'Data Availability Statement',
        from: 'Prof. Henrik W. · Psychologie',
        note: 'Das Journal will so ein Statement. Reicht das?',
        body: [
          p(
            null,
            f(
              'Die Daten dieser Studie sind auf begründete Anfrage beim Erstautor erhältlich.',
              'repo',
              'Daten, Materialien und Analyseskript: doi.org/10.5281/zenodo.1408223',
              '„Auf Anfrage“ klappt selten. Ein DOI bleibt.'
            )
          ),
          p(
            null,
            s(
              'Alle Teilnehmenden haben der Veröffentlichung anonymisierter Daten zugestimmt.',
              'Die Einwilligung liegt vor – genau das braucht es.'
            )
          ),
          p(
            null,
            f(
              'Der Fragebogen wurde selbst entwickelt; alle Rechte vorbehalten.',
              'lizenz',
              'Der selbst entwickelte Fragebogen steht unter CC BY 4.0.',
              'Ohne Lizenz darf niemand nachnutzen.'
            )
          ),
          p(
            null,
            f(
              'Verwendete Software: R.',
              'repro',
              'Software: R 4.4.1, alle Paketversionen in renv.lock.',
              'Ohne Versionen rechnet das Skript in zwei Jahren anders.'
            )
          ),
        ],
      },
      {
        id: '2b',
        kind: 'Interview-Transkript · Auszug',
        from: 'Dr. Tariq A. · Soziologie',
        note: 'Will das Zitat im Paper zeigen. Okay so?',
        body: [
          p(null, s('I: Wie erleben Sie die Nachtschichten?')),
          p(
            null,
            s('B: Ich heiße'),
            f('Sabine Krüger', 'anonym', '[Person A]', 'Klarnamen ersetzen: Pseudonym.'),
            s('und arbeite auf'),
            f(
              'Station 4B im St.-Marien-Krankenhaus in Bocholt',
              'anonym',
              '[einer Station] in [einem Krankenhaus in NRW]',
              'Ort + Station = leicht erkennbar. Vergröbern!'
            ),
            s('.')
          ),
          p(
            null,
            s(
              'Nachts sind wir oft zu zweit für 30 Patient:innen.',
              'Das ist der Inhalt, um den es geht – nicht identifizierend.'
            ),
            s('Mein Chef,'),
            f('Dr. Bernd Hoffmann', 'anonym', '[Stationsleitung]', 'Auch Dritte schützen!'),
            s(', sagt dazu nur: „Das war schon immer so.“')
          ),
          p(null, s('I: Darf ich das so zitieren?')),
          p(null, s('B: Ja, solange niemand erkennt, dass ich das bin.')),
        ],
      },
      {
        id: '2c',
        kind: 'README · Datensatz',
        from: 'Maya L. · Data Science',
        note: 'Hochladen und fertig, oder?',
        body: [
          p(
            'Datei',
            f(
              'final_v3_WIRKLICH_final.xlsx',
              ['repro', 'codebook'],
              'schlafstudie_2026.csv',
              'Offenes Format, sprechender Name.'
            )
          ),
          p(
            'Variablen',
            f(
              'v1, v2, v3, x_tmp, var_neu',
              'codebook',
              'siehe codebook.csv – v1 = Alter (Jahre), v2 = Schlafdauer (h), v3 = Stimmung (1–7) …',
              'Ohne Codebook ist ein Datensatz ein Rätsel.'
            )
          ),
          p(
            'Skript',
            f(
              'liest die Daten aus C:/Users/Maya/Desktop/neu/daten.xlsx',
              'repro',
              'liest die Daten relativ aus data/schlafstudie_2026.csv',
              'Absolute Pfade laufen nur auf deinem Laptop.'
            )
          ),
          p(
            'Zufall',
            s(
              'Bootstrap mit 5.000 Ziehungen; set.seed(2026) steht am Skriptanfang.',
              'Seed ist gesetzt – das ist reproduzierbar.'
            )
          ),
          p(
            'Lizenz',
            f('noch offen', 'lizenz', 'Daten: CC BY 4.0 · Code: MIT', 'Daten und Code brauchen je eine Lizenz.')
          ),
        ],
      },
      {
        id: '2d',
        kind: 'Datenmanagementplan',
        from: 'Dr. Noor H. · Gesundheitsforschung',
        note: 'Ethikkommission sagt: sensible Daten. Und jetzt?',
        body: [
          p('Daten', s('Diagnosen, Medikation und Postleitzahl von 300 Patient:innen.')),
          p(
            'Rohdaten',
            f(
              'Die vollständigen Rohdaten laden wir öffentlich auf GitHub hoch.',
              'anonym',
              'Rohdaten bleiben geschützt. Geteilt wird ein pseudonymisierter Datensatz (PLZ → Region).',
              'So offen wie möglich, so geschützt wie nötig.'
            )
          ),
          p(
            'Zugang',
            s(
              'Zugriff auf die geschützten Daten nur auf Antrag und mit Datennutzungsvertrag.',
              'Kontrollierter Zugang ist bei Gesundheitsdaten genau richtig (CARE).'
            )
          ),
          p(
            'Material',
            f(
              'Weil die Daten sensibel sind, teilen wir auch Fragebögen und Skripte nicht.',
              'repo',
              'Fragebögen, Codebook und Analyseskript liegen offen auf OSF (mit DOI).',
              'Sensible Daten? Material und Code gehen trotzdem offen.'
            )
          ),
        ],
      },
    ],
  },

  // ───────────────────────────── TAG 3 ─────────────────────────────
  {
    id: 3,
    title: 'Publizieren',
    phase: 'Veröffentlichen',
    rule: 'Unseriös? → Prüfen. Seriös, aber passt es? → Journal-Wahl. Darf ich das teilen? → Policy. Vor dem Review teilen → Preprint. Fertiges Paper frei lesbar → Open Access. Wer hat was gemacht → CRediT.',
    tools: ['pruefen', 'journal', 'policy', 'preprint', 'oa', 'credit'],
    docs: [
      {
        id: '3a',
        kind: 'E-Mail · Eingang',
        from: 'Postfach von Prof. Clara M.',
        note: 'Klingt doch super?! Antwort ist schon getippt.',
        body: [
          p('Von', s('editor@global-journal-of-advanced-everything.com', 'Die Adresse allein sagt wenig – schau auf den Inhalt.')),
          p(
            null,
            s('Dear Esteemed Professor,'),
            f(
              'wir laden Sie ein, in unserem renommierten International Journal of Advanced Everything zu publizieren.',
              'pruefen',
              '[Geprüft: nicht im DOAJ, Herausgeber:innen unbekannt → unseriös.]',
              'Think. Check. Submit. – DOAJ und Herausgeber prüfen.'
            )
          ),
          p(
            null,
            f(
              'Garantierte Annahme, Peer Review in 72 Stunden!',
              'pruefen',
              '[Garantierte Annahme + 72 h Review = Warnsignal.]',
              'Echtes Peer Review braucht Zeit – und kann ablehnen.'
            ),
            s(
              'Gebühr: 1.499 USD.',
              'Gebühren gibt es auch bei seriösen Journals. Das Problem ist der Rest.'
            )
          ),
          p(
            'Antwort',
            f(
              'Klingt toll, wir schicken das Manuskript heute!',
              ['pruefen', 'oa', 'journal'],
              'Danke, nein. Wir reichen bei einem Diamond-OA-Journal unseres Fachs ein.',
              'Diamond OA: frei lesbar, keine Gebühren. Für niemanden.'
            )
          ),
        ],
      },
      {
        id: '3b',
        kind: 'Publikationsplan',
        from: 'Prof. Clara M. · Erziehungswissenschaft',
        note: 'Budget: 0 €. Sichtbarkeit: bitte maximal.',
        body: [
          p(
            'Ergebnisse',
            f(
              'Wir teilen die Ergebnisse erst, wenn das Paper erschienen ist (ca. 18 Monate).',
              'preprint',
              'Preprint auf EdArXiv sofort: frei lesbar und per DOI zitierbar.',
              'Preprints: Wissen teilen, bevor das Review durch ist.'
            )
          ),
          p(
            'Journal',
            f(
              'Ziel: HighImpact Review – Impact Factor 12, auch wenn unser Thema dort fast nie vorkommt.',
              'journal',
              'Ziel: das Fachjournal, das unsere Community liest – mit Open Data und Registered Reports.',
              'Passung schlägt Impact Factor.'
            )
          ),
          p(
            'Kosten',
            f(
              'Gold Open Access, 3.900 € Gebühr – zahlen wir halt irgendwie.',
              'oa',
              'Diamond OA (0 €) – oder Gold über den Publikationsfonds bzw. DEAL-Vertrag der Uni.',
              'Gebühren nicht privat zahlen: Diamond, Fonds oder DEAL.'
            )
          ),
          p(
            'Plan B',
            f(
              'Falls abgelehnt: Closed-Access-Journal, das Paper bleibt hinter der Paywall.',
              'oa',
              'Falls Closed Access: akzeptiertes Manuskript ins Uni-Repositorium (Green OA).',
              'Green OA: das Zweitveröffentlichungsrecht nutzen.'
            )
          ),
          p(
            'Feedback',
            s(
              'Kolleg:innen kommentieren den Entwurf öffentlich auf PREreview.',
              'Preprint Review: offenes Feedback – schon erledigt!'
            )
          ),
        ],
      },
      {
        id: '3c',
        kind: 'Autor:innenliste',
        from: 'Dr. Felix N. · Biologie',
        note: 'Wer kommt aufs Paper? Gibt Streit.',
        body: [
          p('1.', s('Felix N. – Idee, Datenerhebung, Analyse, Schreiben', 'Klarer Beitrag. Passt.')),
          p(
            '2.',
            f(
              'Prof. Gerd O. – Institutsleitung, nicht beteiligt, steht aber immer drauf',
              'credit',
              'Prof. Gerd O. → Danksagung (Ressourcen), keine Autorschaft',
              'Ehrenautorschaft? Nein. Beitrag zählt, nicht Titel.'
            )
          ),
          p(
            '–',
            f(
              'Hilfskraft Lea P. hat 400 Proben ausgewertet, wird aber nicht genannt',
              'credit',
              '3. Lea P. – Datenerhebung, Datenkuratierung',
              'Wer substanziell beiträgt, wird sichtbar.'
            )
          ),
          p(
            'Beiträge',
            f(
              'werden im Paper nicht aufgeschlüsselt.',
              'credit',
              'Alle Rollen nach CRediT-Taxonomie im Paper ausgewiesen.',
              'CRediT: 14 Rollen – transparent und fair.'
            )
          ),
          p('ORCID', s('0000-0002-1825-0097', 'Eine ORCID-iD – vorbildlich.')),
        ],
      },
      {
        id: '3d',
        kind: 'Zeitplan · Konferenz',
        from: 'Sam T. · Informatik',
        note: 'Deadline in 2 Wochen. Was fehlt?',
        body: [
          p(
            'Vorab',
            f(
              'Wir laden nichts hoch, bevor die Konferenz vorbei ist – sonst klaut jemand die Idee.',
              'preprint',
              'Preprint auf arXiv vorab: Der Zeitstempel sichert die Idee.',
              'Ein Preprint belegt, wer es zuerst hatte.'
            )
          ),
          p(
            'Regeln',
            f(
              'Ob die Konferenz Preprints erlaubt, weiß keiner – sicherheitshalber nichts hochladen.',
              'policy',
              'Call for Papers gelesen: arXiv-Preprints sind ausdrücklich erlaubt.',
              'Policy nachlesen statt raten.'
            )
          ),
          p(
            'Konferenz',
            s(
              'Seit 20 Jahren etabliert, Begutachtung durch das Programmkomitee mit offenen Kriterien.',
              'Etabliert und transparent – passt.'
            )
          ),
          p(
            'Danach',
            f(
              'Die Proceedings sind nur für Mitglieder lesbar.',
              'oa',
              'Die Autorenversion kommt ins Repositorium (Green OA) – frei für alle.',
              'Green OA geht fast immer, auch bei Closed Proceedings.'
            )
          ),
          p('Team', s('Alle drei Teammitglieder, Rollen nach CRediT angegeben.', 'Fair und transparent. Nichts zu tun.')),
        ],
      },
      {
        id: '3e',
        kind: 'Notizen · Paper angenommen',
        from: 'Dr. Felix N. · Biologie',
        note: 'Angenommen!! Hab schon alles erledigt, oder?',
        body: [
          p(
            'Preprint',
            f(
              'Der Verlag will bestimmt, dass der Preprint verschwindet – hab ihn vorsorglich gelöscht.',
              'policy',
              'Laut Sherpa Romeo darf der Preprint bleiben – mit Link zur Verlagsversion.',
              'Erst nachschauen: Die meisten Verlage erlauben Preprints.'
            )
          ),
          p(
            'Vertrag',
            f(
              'Das Copyright-Formular habe ich ungelesen unterschrieben.',
              'policy',
              'Vertrag gelesen: Wir behalten das Recht, das akzeptierte Manuskript zu teilen.',
              'Rechte kennen, bevor man sie abgibt.'
            )
          ),
          p(
            'Zugang',
            f(
              'Das Paper erscheint Closed Access – das Manuskript bleibt in der Schublade.',
              'oa',
              'Nach 12 Monaten kommt das akzeptierte Manuskript ins Uni-Repositorium (Green OA).',
              'Green OA: Zweitveröffentlichungsrecht nach § 38 Abs. 4 UrhG.'
            )
          ),
          p('Daten', s('Daten und Code liegen auf Zenodo, mit DOI und CC BY.', 'Vorbildlich – nichts zu tun.')),
        ],
      },
    ],
  },

  // ───────────────────────────── TAG 4 ─────────────────────────────
  {
    id: 4,
    title: 'Erzählen',
    phase: 'Kommunizieren',
    rule: 'Zu kompliziert → Klartext. Zu übertrieben → Einordnen. Lehrmaterial → OER. Tabellenwüste → Dashboard.',
    tools: ['klartext', 'einordnen', 'oer', 'dashboard'],
    docs: [
      {
        id: '4a',
        kind: 'Pressemitteilung · Entwurf',
        from: 'Pressestelle der Uni',
        note: 'Muss knallen! Geht um 12 Uhr raus.',
        body: [
          p(
            null,
            f(
              'Sensation: Blaue Kaffeetassen machen schlauer!',
              'einordnen',
              'Studie: Mit blauen Tassen lösten Studierende etwas mehr Rätsel.',
              'Kein Hype. Was genau wurde gezeigt?'
            )
          ),
          p(
            null,
            f(
              'Forschende beweisen erstmals, dass Farbe das Denken steuert.',
              'einordnen',
              'Das ist ein erster Hinweis; Replikationen stehen noch aus.',
              '„Beweisen“ ist fast immer zu stark.'
            ),
            s('An der Studie nahmen 120 Studierende teil.', 'Die Stichprobe zu nennen ist vorbildlich.')
          ),
          p(
            null,
            f(
              'Der Effekt war mit d = 0.21, 95%-KI [0.03; 0.39], statistisch signifikant.',
              'klartext',
              'Der Unterschied war klein, aber messbar.',
              'Zahlen übersetzen statt Fachjargon.'
            )
          ),
        ],
      },
      {
        id: '4b',
        kind: 'Lehrfolie · Titelseite',
        from: 'Dr. Jana V. · Statistik',
        note: 'Kolleg:innen wollen meine Folien. Darf ich?',
        body: [
          p(null, s('Was ein p-Wert ist – und was nicht.')),
          p(
            null,
            f(
              '© 2026 Jana V. – Weitergabe und Bearbeitung verboten.',
              'oer',
              '2026 Jana V. – CC BY 4.0: nutzen, anpassen, teilen mit Namensnennung.',
              'OER: Material, das andere weiterverwenden dürfen.'
            )
          ),
          p(
            null,
            s(
              'Abbildung 3 stammt aus einem Lehrbuch (Verlag XY, alle Rechte vorbehalten).',
              'Fremdes Material darfst du nicht neu lizenzieren – ersetzen oder Rechte klären.'
            )
          ),
          p(
            null,
            f(
              'Die Folien liegen im passwortgeschützten Kursordner.',
              'oer',
              'Die Folien liegen als OER auf ORCA.nrw und Zenodo.',
              'Offen lizenziert UND auffindbar ablegen.'
            )
          ),
        ],
      },
      {
        id: '4c',
        kind: 'Website-Text · Projekt',
        from: 'Team Hitzebefragung · Geografie',
        note: 'Für die Website. Leute sollen das verstehen!',
        body: [
          p(null, s('Wir haben 5.000 Menschen in 40 Regionen zu Hitze im Alltag befragt.')),
          p(
            null,
            f(
              'Die mittlere Hitzebelastung war in urbanen Clustern signifikant erhöht (β = 0.34, p < .001).',
              'klartext',
              'In Städten fühlten sich die Menschen deutlich stärker von Hitze belastet als auf dem Land.',
              'Für Laien: Was bedeutet das Ergebnis?'
            ),
            f(
              'Hitze ist also für alle Menschen überall gleich gefährlich.',
              'einordnen',
              'Wie stark Hitze belastet, hängt vom Wohnort ab.',
              'Nur sagen, was die Daten zeigen.'
            )
          ),
          p(
            null,
            f(
              'Ergebnisse je Region finden Interessierte in Tabelle A7 im Anhang (S. 212).',
              'dashboard',
              'Auf unserer interaktiven Karte sehen Sie die Ergebnisse für Ihre Region.',
              'Dashboards: selbst erkunden statt Seite 212.'
            )
          ),
          p(
            null,
            s('Fragebogen und Daten liegen offen auf Zenodo (DOI).', 'Offen und verlinkt – vorbildlich.')
          ),
        ],
      },
      {
        id: '4d',
        kind: 'Social-Media-Post',
        from: 'Lena K. · Psychologie',
        note: 'Mein erstes Paper ist draußen!! Post okay?',
        body: [
          p(
            null,
            f(
              'Endlich veröffentlicht: Musik beim Lernen ist schädlich – ab sofort nur noch Stille!!!',
              'einordnen',
              'Neues Paper: In unserer Studie lernten Studierende in Stille etwas besser als mit Musik.',
              'Ratschläge nur, wenn die Daten sie tragen.'
            )
          ),
          p(
            null,
            f(
              'Effektstärke d = −0.38 bei α = .05 (einseitig).',
              'klartext',
              'Das sind etwa zwei richtige Antworten mehr von 30.',
              'Was heißt die Zahl im Alltag?'
            )
          ),
          p(
            null,
            s(
              'Paper frei lesbar, Daten und Code offen: doi.org/10.31234/osf.io/abc12',
              'Offen und verlinkt – schon perfekt.'
            )
          ),
          p(
            null,
            f(
              'Meine Workshop-Folien dazu gibt es nur für Teilnehmende.',
              'oer',
              'Meine Workshop-Folien gibt es als OER (CC BY) zum Nachnutzen.',
              'Lehrmaterial offen teilen = Wirkung vervielfachen.'
            )
          ),
        ],
      },
    ],
  },

  // ───────────────────────────── TAG 5 ─────────────────────────────
  {
    id: 5,
    title: 'Großer Andrang',
    phase: 'Alles zusammen',
    rule: 'Frag dich zuerst: Plan, Daten, Veröffentlichung oder Kommunikation? Dann das Werkzeug aus dieser Phase.',
    tools: ['praereg', 'plan', 'anonym', 'repo', 'lizenz', 'preprint', 'oa', 'klartext'],
    docs: [
      {
        id: '5a',
        kind: 'Studienplan',
        from: 'Kai D. · Linguistik',
        note: 'Erhebung startet morgen. Letzter Check?',
        body: [
          p(
            'Hypothese',
            f(
              'Wir schauen, welche Wörter Kinder zuerst lernen, und entscheiden dann, was spannend ist.',
              'praereg',
              'H1: Kinder sagen Nomen früher als Verben. Vor Beginn auf OSF registriert.',
              'Erst die Frage, dann die Daten.'
            )
          ),
          p(
            'Material',
            f(
              'Audioaufnahmen mit Vornamen und Kita-Namen werden so geteilt.',
              'anonym',
              'Geteilt werden Transkripte mit Pseudonymen ([Kind 1], [Kita A]); Audio bleibt geschützt.',
              'Kinder brauchen besonderen Schutz.'
            )
          ),
          p(
            'Analyse',
            f(
              'Welche Kinder rausfallen, sehen wir dann.',
              'plan',
              'Ausschluss vorab: Kinder mit weniger als 10 Äußerungen.',
              'Ausschlussregeln vor den Daten festlegen.'
            )
          ),
        ],
      },
      {
        id: '5b',
        kind: 'Paper · letzte Seite',
        from: 'Dr. Ines F. · Ökonomie',
        note: 'Einreichung morgen früh. Fehlt noch was?',
        body: [
          p(
            'Methode',
            s(
              'Panelmodell mit fixen Effekten, N = 2.340 Haushalte, Standardfehler geclustert.',
              'Im Fachpaper ist Fachsprache okay – Klartext braucht es für Laien.'
            )
          ),
          p(
            'Daten',
            f('Auf Anfrage.', 'repo', 'doi.org/10.5281/zenodo.9917004', 'DOI statt „auf Anfrage“.')
          ),
          p(
            'Code',
            f(
              'Auf meiner Website (wird gerade überarbeitet).',
              'repo',
              'Archiviert auf Zenodo, gleicher DOI.',
              'Websites verschwinden. DOIs bleiben.'
            ),
            f('Lizenz: keine Angabe.', 'lizenz', 'Lizenz: MIT.', 'Code braucht eine Lizenz.')
          ),
          p(
            'Teilen',
            f(
              'Ergebnisse veröffentlichen wir erst nach dem Review.',
              'preprint',
              'Preprint auf SSRN noch heute.',
              'Teilen, bevor das Review durch ist.'
            )
          ),
        ],
      },
      {
        id: '5c',
        kind: 'Newsletter-Beitrag',
        from: 'Lena K. · jetzt Postdoc',
        note: 'Letzter Fall heute. Versprochen!',
        body: [
          p(
            null,
            f(
              'Unser Paper erscheint in Mega Science (Closed Access, 39 € pro Artikel).',
              'oa',
              'Unser Paper ist frei lesbar – ohne Paywall, für alle.',
              'Wissen hinter der Paywall erreicht kaum jemanden.'
            )
          ),
          p(
            null,
            f(
              'Mittels Mehrebenenmodell zeigen sich signifikante Interaktionseffekte.',
              'klartext',
              'Kurz gesagt: Musik stört vor allem bei schweren Aufgaben.',
              'Newsletter = Laien. Klartext!'
            )
          ),
          p(
            null,
            s('Die Studie war präregistriert.', 'Schon erledigt – siehe Tag 1!'),
            s('Alle Materialien: doi.org/10.5281/zenodo.9912 (CC BY 4.0).', 'DOI und Lizenz – perfekt.')
          ),
        ],
      },
    ],
  },
];

export const issueCount = (doc: Doc) =>
  doc.body.reduce((n, para) => n + para.segs.filter((sg) => sg.fix).length, 0);
