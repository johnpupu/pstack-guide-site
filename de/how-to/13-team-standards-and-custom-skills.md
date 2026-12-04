# Teamstandards und eigene Skills

Eine KI im Chat zu korrigieren schützt nur die aktuelle Unterhaltung; eine frische Sitzung macht denselben Fehler erneut. Ein neuer Agent betrachtet die geöffneten Dateien und kopiert nahegelegene Muster, sodass lange Prompt-Regeln schnell verblassen.

Diese Anleitung zeigt, wie du wiederkehrende Fehler mit `/correct` dauerhaft aus dem Repository aussperrst, Sitzungserkenntnisse mit `/reflect` in Skill-Aktualisierungen umwandelst, eigene Skills mit `/automate-me`, `authoring-a-skill` und `eval` baust und blind testest sowie Dokumentation mit `/technical-writing`, `/unslop` und `/bro` präzise hältst. Zum Einrichten einer Webhook-Button-Seite über Tailscale mit `/make-bot-ui` siehe [Spezialreferenz und Glossar](../reference/04-specialized-reference-and-glossary.md).

## Wiederkehrende Fehler mit `/correct` aus dem Repo verbannen

Sobald derselbe Fehler zweimal in einem Repository auftritt, führe `/correct` aus, um das Repository selbst zu härten. Es durchsucht aktuelle Commits, Reverts, PR-Review-Kommentare und Workaround-Kommentare, gruppiert Fehlschläge und wendet dann die stärkste passende Schutzschicht an:

1. **Architektur-Isolation**: Halte pro Zustand genau eine zuständige Stelle und pro Aufgabe genau einen Einstiegspfad, verberge interne Module, sodass falsche Imports fehlschlagen, führe manuelle Synchronisationslisten zusammen und lösche Legacy-Muster sowie toten Code.
2. **Typen und statische Prüfungen**: Sorge dafür, dass ungültige Zustände gar nicht erst kompilieren. Kompiliert fehlerhafter Code dennoch, ergänze eine Lint-Regel oder CI-Prüfung, deren Fehlermeldung genau die Datei oder Funktion nennt, die stattdessen zu verwenden ist. In Bestands-Repos erzwinge dies zunächst für neue Änderungen.
3. **Verhaltenstests**: Korrigiere oder entferne Tests, die weiterhin bestehen, obwohl das reale Verhalten bricht.
4. **Doku und Regeltabelle**: Halte nur Konventionen schriftlich fest, die menschliches Urteilsvermögen erfordern, führe eine Tabelle von Regeln zu Durchsetzungsmechanismen und lösche eine Regel, sobald die Codestruktur den Fehler unmöglich macht.

```text
/correct Aktuelle PRs umgehen immer wieder die Bestell-Zustandsmaschine und aktualisieren Datenbankfelder direkt, wodurch Callbacks übersprungen werden. Auditiere die Commit-Historie und Review-Kommentare auf wiederkehrende Fehler, blockiere sie zuerst über Modulgrenzen und Linting und weise nach, dass die neue Prüfung historische Fehler abfängt.
```

**Was du als Nächstes siehst**:

1. Der Agent legt pro Fehlerkategorie Nachweise vor, erläutert die gewählte Schicht und warum höhere Schichten übersprungen wurden, committet Korrekturen je Kategorie und weist nach, dass derselbe lokale und CI-Befehl historische Fehlschläge abfängt.
2. Jede notwendige Ausnahme wird direkt im Code mit Begründung, Ablaufdatum und genehmigender Person annotiert.

## Sitzungserkenntnisse mit `/reflect` in Skill-Änderungen überführen

`/correct` aktualisiert dein Produkt-Repo; `/reflect` aktualisiert Skills. Führe `/reflect` vor dem Ende einer Sitzung aus, damit es das Transkript nach Korrekturen durchsucht, die du vorgenommen hast, sowie nach CLI-Eigenheiten, die der Agent entdeckt hat, nach Repo-Kontext, den du explizit erklären musstest, nach übersprungenen Live-Prüfungen und nach Skills, die nicht ausgelöst wurden.

Es behält nur Erkenntnisse, die auch sechs Monate später noch gelten, künftiges Verhalten verändern und zu Skills gehören, die in der Sitzung genutzt wurden; Commit-SHAs, Versionsnummern und Prüfungen, die besser ein Linter übernimmt, werden entfernt. Hätte ein Skill auslösen sollen, tat es aber nicht, verfeinert es dessen `description`.

```text
/reflect Prüfe die von mir korrigierten Testbefehle und die in dieser Sitzung übersprungenen Checks und entwirf dauerhafte Änderungen für die passenden Skills.
```

**Was du als Nächstes siehst**:

1. Der Agent präsentiert drei Listen (**vorgeschlagene Änderungen**, **verworfene Punkte** und **Kandidaten für Automatisierung**) und wartet vor dem Bearbeiten von Dateien auf deine Freigabe.
2. Er ändert niemals schreibgeschützte Plugin-Caches direkt. Stattdessen kopiert er den Skill nach `.cursor/skills/<skill>/` oder `~/.cursor/skills/<skill>/` (`.agents/skills/` oder `~/.gemini/config/skills/` in Antigravity), bearbeitet die Kopie und pusht oder öffnet niemals automatisch einen PR.

## Eigene Workflow-Skills bauen und blind testen (`eval`)

### Persönlichen Mode-Skill generieren und Aufgaben-Skills verfassen

Damit Agenten deinem Antwortstil, deinem Verifikationsmaßstab und deinen PR-Gewohnheiten konsistent folgen, führe `/automate-me` aus. Es prüft auf einen vorhandenen persönlichen `-mode`-Skill (und wertet bei Aktualisierungen nur die Historie seit der letzten Bearbeitung aus), startet parallele Subagenten über Transkript-Abschnitte des Arbeitsbereichs, behält über mehrere Abschnitte bestätigte Muster bei und schließt Lücken mit Multiple-Choice-Fragen. Danach ruft es `/create-skill` auf, um `<handle>-mode` (standardmäßig mit `disable-model-invocation: true`) zu erzeugen, führt `/unslop` aus und öffnet aus einem sauberen Worktree einen PR.

```text
/automate-me Durchsuche meine Chats in diesem Arbeitsbereich aus den letzten drei Wochen und überführe meine wiederkehrenden Gewohnheiten für Verifikation, PR-Größe und knappe Antworten in einen persönlichen Mode-Skill. Zeige mir den Entwurf, bevor ein PR geöffnet wird.
```

Um einen zweckgebundenen Aufgaben-Skill zu verfassen oder zu aktualisieren, leite die Aufgabe über `/poteto-mode`, sodass das Playbook `authoring-a-skill` läuft. Es validiert `name`, `description` und Pfadangaben, streicht Prosa ohne Entscheidungsrelevanz, verweist auf benachbarte Skills per Pfad statt sie zu kopieren, ergänzt Testfälle für strukturelle Skills und liefert über `opening-a-pr` aus.

```text
/poteto-mode Schreibe einen Projekt-Skill zur Prüfung der Rückwärtskompatibilität von Datenbankmigrationen vor dem Release. Folge authoring-a-skill, um Trigger, Pfade und Beispiele zu validieren, und bereite ihn anschließend in einem isolierten Worktree vor.
```

### Skill-Änderungen blind testen mit `eval`

Ein Modell direkt zu fragen, ob ein neuer Skill besser ist, liefert verzerrte Antworten, weil es die Regelnamen spiegelt. Führe stattdessen das Playbook `eval` unter `/poteto-mode` aus:

1. **Privaten Bewertungsmaßstab schreiben**: Definiere 3 bis 6 Kriterien, die nur der bewertenden Instanz sichtbar sind.
2. **Alle Kennzeichnungen entfernen**: Bereite isolierte Verzeichnisse und realistische Nutzer-Prompts vor. Verwende niemals Wörter wie `eval`, `test`, `judge`, `rubric`, `score`, `compare`, `benchmark`, `candidate` oder `arena` in Pfaden, Dateinamen oder Prompts und verlange von Workern niemals anzugeben, welche Skills sie geladen haben.
3. **Paralleles Blind-Review ausführen und Transkripte prüfen**: Lasse mehrere Modelle parallel wie bei `/arena` laufen, lasse eine bewertende Instanz aus einer anderen Modellfamilie anonymisierte IDs bewerten und prüfe anschließend selbst die lokalen Transkripte auf geöffnete Dateien sowie die Ausgaben vor der Auslieferung.

## Dokumentation präzise halten mit `/technical-writing`, `/unslop` und `/bro`

- **`/technical-writing`**: Auditiert Doku und RFCs über vier Schichten. Wähle genau einen Diátaxis-Modus (Tutorial, How-to, Referenz oder Erklärung) ohne Mischung, schreibe Anleitungen mit "du" und Aktiv (niemals "einfach", "leicht" oder "schnell"), stelle Bedingungen vor Aktionen, halte eine Anweisung pro Satz ein und lasse das Ergebnis durch `/unslop` laufen.
- **`/unslop`**: Entfernt KI-Füllwörter, leere Verstärker, Gedankenstriche, dekorative Emojis sowie abstrakten Jargon und ersetzt vage Begriffe durch konkrete Mechanismen oder Zahlen.
- **`/bro`**: Wenn die letzte Antwort eines Agenten im Jargon untergeht, tippe `/bro`, um sofort eine kürzere, klar verständliche Neuformulierung zu erhalten.

```text
/technical-writing Auditiere docs/release.md, entferne gemischten Hintergrundtext, formuliere Schritte als direkte Befehle um und verifiziere jeden Dateipfad.
```

```text
/unslop Entferne KI-Füllwörter, Gedankenstriche und abstrakte Metaphern aus diesem Postmortem-Entwurf und behalte konkrete Fakten und Zahlen bei.
```

```text
/bro
```

## Wie es weitergeht

- Lazy Loading, hostübergreifende Adapter und Codebasis-Gedächtnis verstehen: [Architektur, Adapter und sichere Automatisierung](../explanation/02-architecture-and-safe-automation.md)
- Kostengrenzen, Ausstieg aus `/poteto-mode` und Fehlerbehebungs-FAQ kennenlernen: [Kostengrenzen, Upgrades und FAQ zur Fehlerbehebung](./14-cost-boundaries-and-troubleshooting.md)
- Tailscale-Konfiguration für `/make-bot-ui`, TypeScript-16-Regeln und Glossar nachschlagen: [Spezialreferenz und Glossar](../reference/04-specialized-reference-and-glossary.md)
