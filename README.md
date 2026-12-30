# PuzzleKey

Ein Modul für **Foundry VTT 13/14**, das Journale, Akteure, Gegenstände, Szenen und Token
hinter einem Rätsel sperrt. Der SL stellt das Rätsel, die Gruppe löst es, und erst dann
wird der Inhalt freigegeben.

## Rätselarten

| Art | Was die Spieler tun |
| --- | --- |
| **PIN-Schloss** | Eine Zeichenfolge eingeben. |
| **Schalter-Rätsel** | Benannte Schalter in der richtigen Reihenfolge betätigen. |
| **Kryptex** | Messingwalzen drehen, bis das Lösungswort zwischen den Pfeilen steht. |
| **Bilderrätsel** | Bilder per Drag & Drop in die richtigen Felder ziehen. |
| **Lückentext** | Fehlende Wörter in einen Text eintragen. |
| **Symbol-Tastenfeld** | Sinnbilder in der richtigen Folge antippen. |
| **Kachel drehen** | Verdrehte Bildkacheln wieder geradestellen. |
| **Schiebepuzzle** | Kacheln über die freie Lücke in ihre Ordnung schieben. |
| **Ringe ausrichten** | Ineinanderliegende Ringe auf eine Linie drehen. |
| **Zuordnung** | Begriffe mit gezogenen Linien paarweise verbinden. |
| **Logik-Raster** | Ein Nonogramm nach den Zahlen am Rand ausmalen. |
| **Melodie** | Eine Tonfolge auf sieben Tasten nachspielen. |

## Tutorial

Eine ausführliche, bebilderte Anleitung für Einsteiger steht in
[docs/TUTORIAL.md](docs/TUTORIAL.md).

## Installation

In Foundry unter **Konfiguration → Add-on-Module → Modul installieren** diese
Manifest-URL eintragen:

```
https://github.com/caydednd/PuzzleKey/releases/latest/download/module.json
```

Danach das Modul in der Welt unter **Spieleinstellungen → Module verwalten** aktivieren.

## Benutzung

1. Im Verzeichnis (Journal, Akteure, Gegenstände, Szenen) mit der **rechten Maustaste**
   auf einen Eintrag klicken und **PuzzleKey** wählen.
2. Rätselart wählen, die Lösung eintragen, optional eine Beschreibung, eine
   Versuchsgrenze und Makros für Erfolg bzw. Fehlschlag.
3. **Sperren** nimmt dem Eintrag die Rechte weg. **An alle schicken** öffnet das
   Rätsel bei allen verbundenen Spielern.
4. Gelöst wird der Eintrag automatisch wieder freigegeben – mit genau den Rechten,
   die er vorher hatte.

Ein gesperrter Eintrag trägt im Verzeichnis ein Schloss-Symbol. Ein Klick darauf
öffnet als SL die Verwaltung, mit gedrückter **Umschalttaste** das Rätsel selbst.

### Wie gesperrt wird

Die Sperre läuft über Foundrys eigene Rechteverwaltung (bei Token über `hidden`),
nicht über ein abgefangenes Fenster. Dadurch bleibt ein gesperrter Eintrag auch
dann gesperrt, wenn ein Client das Modul abgeschaltet hat. Die vorherigen Rechte
werden in den Flags des Dokuments gesichert und bei der Freigabe zurückgegeben.

## API

```js
const api = game.modules.get('puzzlekey').api;

await api.openLockConfig(journal.uuid);   // SL-Fenster
await api.openPuzzle(journal.uuid);       // Rätsel-Fenster
api.isLocked(journal);                    // true/false
await api.release(journal);               // von Hand freigeben
await api.removeLock(journal);            // Rätsel ganz entfernen
api.allLocked();                          // alle gesperrten Dokumente
```

Ein Erfolgs- oder Fehlschlag-Makro bekommt den Umfang unter `puzzlekey`:

```js
const { document, lock, solvedBy } = scope.puzzlekey;
```

## Einstellungen

* **Erfolg im Chat melden** – schreibt eine Chatnachricht, sobald ein Rätsel gelöst ist.
* **Spieler dürfen erneut öffnen** – lässt Spieler ein gesperrtes Dokument noch einmal anklicken.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
