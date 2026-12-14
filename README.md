# OPEN DESK — Open Science Helpdesk

Browser- und Smartphone-Spiel über gute Forschungspraxis. Du sitzt am Helpdesk der Uni; Forschende bringen
Studienpläne, Data Statements, Transkripte, Pressemitteilungen. Du verbesserst sie mit Open-Science-Werkzeugen
und gibst sie frei.

**Spielen:** https://lukasroeseler.github.io/opensciencegame/

## So funktioniert's

1. Eine Stelle antippen, die nicht stimmt.
2. Aus drei Möglichkeiten wählen, was das Problem ist – in Alltagssprache, z. B. „Die Zahl der Teilnehmenden ist nicht begründet“.
   Richtig gewählt, wird die Stelle umgeschrieben, am Rand steht das passende Open-Science-Werkzeug und kurz, warum.
3. Fertig? Den **Freigabe-Stempel** nehmen (antippen oder ziehen) und irgendwo aufs Papier drücken. Übersehene Stellen werden rot gezeigt.

Nicht jeder Satz ist ein Problem – passt eine Stelle doch, tippt man „Passt doch“ (kostet nichts).
Statt Punkten gibt es pro Tag bis zu drei Sterne: für wenig Fehlgriffe, keine Tipps und nichts Übersehenes.
Der **?**-Spickzettel zeigt alle Probleme und Werkzeuge des Tages. PC: Tasten 1–3 wählen, Enter = freigeben, H = Tipp.

## Inhalte

Fünf Arbeitstage, 21 Fälle, 20 Werkzeuge – nach den Phasen der
[MüCOS-Infomodule](https://lukasroeseler.github.io/MueCOS-Infomodule/):

| Tag | Phase | Werkzeuge |
| --- | --- | --- |
| 1 Planen | Planung & Design | Präregistrierung, Analyseplan, Stichprobenplanung, Datenmanagementplan, Explorativ kennzeichnen |
| 2 Teilen | Materialien & Daten | Anonymisieren, Repositorium/DOI, Codebook, Lizenz, Reproduzierbarkeit |
| 3 Publizieren | Veröffentlichen | Think·Check·Submit, Wahl der Zeitschrift, Preprint- & Verlags-Policy (Sherpa Romeo), Preprint, Open Access (Diamond, Gold mit Publikationsfonds/DEAL, Green/Zweitveröffentlichung), CRediT |
| 4 Erzählen | Kommunizieren | Klartext, Einordnen, OER, Dashboard |
| 5 Großer Andrang | alles gemischt | 8 Werkzeuge |

Alle Fälle stehen in [`src/data/days.ts`](src/data/days.ts) und lassen sich dort ergänzen.
Für Seminare springt `?day=3` direkt zu Tag 3.

## Entwickeln

```bash
npm install
npm run dev      # lokal
npm run build    # Produktions-Build (dist/ + Kopie im Repo-Root für Branch-Pages)
```

Deployment über GitHub Pages (`.github/workflows/deploy.yml`).
