# PuzzleKey – Tutorial für Einsteiger

Dieses Tutorial führt Schritt für Schritt durch PuzzleKey: von der Installation
bis zum ersten gelösten Rätsel am Spieltisch. Es setzt **nichts** voraus außer
einer laufenden Foundry-Welt. Jeder Schritt ist bebildert.

> **Zur Sprache in den Bildern:** Die Screenshots stammen aus einer Foundry-Welt,
> die auf Englisch eingestellt ist. PuzzleKey ist auch auf Deutsch übersetzt.
> Im Text steht darum immer beides, zum Beispiel: **Rätselart** (*Puzzle type*).

---

## Inhalt

1. [Was PuzzleKey macht](#1-was-puzzlekey-macht)
2. [Installation](#2-installation)
3. [Modul in der Welt aktivieren](#3-modul-in-der-welt-aktivieren)
4. [Das erste Rätsel: ein Journaleintrag mit PIN-Schloss](#4-das-erste-rätsel-ein-journaleintrag-mit-pin-schloss)
5. [Speichern, Sperren, an die Gruppe schicken](#5-speichern-sperren-an-die-gruppe-schicken)
6. [So sieht es für die Spieler aus](#6-so-sieht-es-für-die-spieler-aus)
7. [Die vier Rätselarten im Detail](#7-die-vier-rätselarten-im-detail)
8. [Alle Felder im Konfigurationsfenster](#8-alle-felder-im-konfigurationsfenster)
9. [Moduleinstellungen](#9-moduleinstellungen)
10. [Makros verwenden](#10-makros-verwenden)
11. [Rätsel entfernen, von Hand freigeben, Spuren beseitigen](#11-rätsel-entfernen-von-hand-freigeben-spuren-beseitigen)
12. [Häufige Fragen und Stolpersteine](#12-häufige-fragen-und-stolpersteine)

---

## 1. Was PuzzleKey macht

PuzzleKey hängt ein **Rätsel** an ein Dokument in deiner Welt. Solange das Rätsel
nicht gelöst ist, kommen die Spieler nicht an den Inhalt. Lösen sie es, gibt
PuzzleKey den Inhalt automatisch frei.

Sperren lassen sich:

| Dokument | Wie gesperrt wird |
| --- | --- |
| Journaleinträge | über die Rechte (Ownership) |
| Akteure (NSCs, Monster, Handouts als Akteur) | über die Rechte |
| Gegenstände | über die Rechte |
| Szenen | über die Rechte |
| Token auf der Karte | über „versteckt" (*hidden*) |

**Wichtig und gut zu wissen:** Die Sperre ist keine Attrappe. PuzzleKey nimmt dem
Dokument wirklich die Rechte weg und merkt sich die alten Rechte. Ein Spieler
kann die Sperre also nicht umgehen, indem er das Modul bei sich abschaltet. Beim
Freigeben bekommt das Dokument **genau die Rechte zurück, die es vorher hatte**.

Typische Anwendungen:

* Ein Handout, das erst nach dem Knacken eines Zahlenschlosses lesbar wird.
* Eine Schatztruhe (Gegenstand), die ein Schalterrätsel bewacht.
* Ein geheimer Raum (Szene), der erst nach dem Kryptex-Rätsel betretbar ist.

---

## 2. Installation

1. Foundry starten und zur **Setup-Seite** gehen (die Seite mit den Reitern
   *Worlds*, *Systems*, *Modules*). Wenn du gerade in einer Welt bist:
   **Game Settings → Return to Setup**.
2. Reiter **Add-on Modules** öffnen.
3. Unten auf **Install Module** klicken.
4. Ganz unten im Fenster gibt es das Feld **Manifest URL**. Dort diese Adresse
   einfügen:

   ```
   https://github.com/caydednd/PuzzleKey/releases/latest/download/module.json
   ```

5. Auf **Install** klicken. Nach ein paar Sekunden erscheint **PuzzleKey** in der
   Modulliste.

Das war die Installation. Für ein Update später genügt es, auf der Setup-Seite
bei PuzzleKey auf **Update** zu klicken – die Manifest-URL zeigt immer auf die
neueste Version.

---

## 3. Modul in der Welt aktivieren

Ein installiertes Modul ist noch nicht aktiv. Es muss in **jeder Welt einzeln**
eingeschaltet werden:

1. Welt starten und als Spielleiter anmelden.
2. In der rechten Seitenleiste auf das Zahnrad **Game Settings** klicken.
3. **Manage Modules** öffnen.
4. In der Liste **PuzzleKey** anhaken.
5. Unten auf **Save Module Settings** klicken. Die Welt lädt neu.

Danach ist PuzzleKey einsatzbereit. Ob es wirklich läuft, siehst du am
schnellsten so: Rechtsklick auf einen Journaleintrag – im Menü muss **PuzzleKey**
stehen (siehe nächster Abschnitt).

---

## 4. Das erste Rätsel: ein Journaleintrag mit PIN-Schloss

Wir bauen ein komplettes Beispiel: eine verschlossene Truhe, deren Inhalt erst
sichtbar wird, wenn die Gruppe den Zahlencode findet.

### 4.1 Den Inhalt anlegen

1. Rechte Seitenleiste → Reiter **Journal** (Buchsymbol).
2. Oben auf **Create Entry** klicken, Name: *Die Truhe des Alchemisten*,
   **Create New Journal Entry** bestätigen.
3. Im geöffneten Eintrag eine Seite anlegen (**Add Page → Text**) und den
   geheimen Inhalt hineinschreiben, zum Beispiel:
   *„In der Truhe liegt ein Fläschchen mit grün schimmernder Flüssigkeit und eine
   Karte zum Turm."*
4. Fenster schließen. Der Eintrag steht jetzt in der Liste.

### 4.2 Das Rätsel anhängen

Mit der **rechten Maustaste** auf den Eintrag in der Liste klicken. Im
Kontextmenü gibt es den Punkt **PuzzleKey**:

![Kontextmenü mit dem Eintrag PuzzleKey](images/01-kontextmenue.png)

Ein Klick darauf öffnet das Konfigurationsfenster:

![Konfigurationsfenster, oberer Teil](images/02-konfiguration-oben.png)

Hier füllen wir aus:

* **Rätselart** (*Puzzle type*): `PIN lock` – das ist die Voreinstellung.
* **Überschrift** (*Heading*): bleibt leer, dann nimmt PuzzleKey automatisch den
  Namen des Dokuments („Die Truhe des Alchemisten").
* **Beschreibung für die Spieler** (*Description for the players*): der Text, den
  die Gruppe im Rätselfenster liest, zum Beispiel
  *„Ein schweres Zahlenschloss mit vier Rädern hält den Deckel verschlossen."*
* **Lösung (PIN)** (*Solution (PIN)*): `4711`.
* **Nur Ziffern** (*Digits only*): angehakt lassen, dann bekommen die Spieler ein
  Zahlenfeld statt eines Textfelds.

Weiter unten im Fenster stehen die Felder, die für alle Rätselarten gleich sind
(Versuche, Freigabe-Recht, Makros). Dazu später mehr – für das erste Rätsel
kannst du sie so lassen, wie sie sind.

> **Tipp:** Wenn das Fenster zu klein wirkt, zieh es an der unteren rechten Ecke
> größer. Der Inhalt lässt sich außerdem scrollen.

---

## 5. Speichern, Sperren, an die Gruppe schicken

Ganz unten im Konfigurationsfenster sitzen die Schaltflächen:

![Konfigurationsfenster, unterer Teil mit den Schaltflächen](images/03-konfiguration-unten.png)

Sie bedeuten:

| Schaltfläche | Was sie tut |
| --- | --- |
| **Vorschau** (*Preview*) | Zeigt dir das Rätsel so, wie die Spieler es sehen – ohne dass etwas passiert. Ideal zum Prüfen. |
| **Entfernen** (*Remove*) | Nimmt das Rätsel wieder vom Dokument und stellt die alten Rechte her. |
| **Speichern** (*Save*) | Speichert die Einstellungen. Das Dokument ist danach noch **nicht** gesperrt. |
| **Sperren** (*Lock*) | Jetzt greift die Sperre: die Spieler verlieren den Zugriff. |

Die übliche Reihenfolge ist: erst **Vorschau** zum Prüfen, dann **Speichern**,
dann **Sperren**.

Nach dem Sperren ändert sich die Fußzeile. Statt *Speichern* und *Sperren* stehen
dort nun:

![Fußzeile im gesperrten Zustand](images/04-fusszeile-gesperrt.png)

* **Freigeben** (*Release*) – hebt die Sperre von Hand auf, ohne dass jemand das
  Rätsel löst (zum Beispiel, wenn die Gruppe aufgibt).
* **An alle schicken** (*Send to everyone*) – öffnet das Rätselfenster sofort bei
  allen verbundenen Spielern. So startest du das Rätsel am Spieltisch.

Oben im Fenster steht jetzt der Zustand, hier **Locked.** („Gesperrt."):

![Fensterkopf im gesperrten Zustand](images/05-kopf-gesperrt.png)

Die vier möglichen Zustände sind:

| Anzeige | Bedeutung |
| --- | --- |
| *No puzzle saved yet.* | Noch kein Rätsel gespeichert. |
| *Saved, but open.* | Rätsel gespeichert, aber das Dokument ist noch frei zugänglich. |
| *Locked.* | Gesperrt, das Rätsel läuft. |
| *Solved and released.* | Gelöst, der Inhalt ist freigegeben. |

In der Seitenleiste bekommt ein gesperrter Eintrag ein **Schlosssymbol**:

![Journaleintrag mit Schlosssymbol in der Seitenleiste](images/06-sidebar-schloss.png)

> **Das Wichtigste für Spielleiter:** Ein Klick auf dieses Schlosssymbol öffnet
> für dich als SL die **Verwaltung**, nicht das Rätsel. Willst du das Rätsel so
> sehen wie deine Spieler, halte beim Klicken die **Umschalttaste (Shift)**
> gedrückt. Spieler brauchen das nicht – sie bekommen mit einem normalen Klick
> immer das Rätsel.

---

## 6. So sieht es für die Spieler aus

Ein Spieler (oder du mit Shift+Klick) sieht dieses Fenster:

![Rätselfenster mit PIN-Eingabe](images/07-pin-spieleransicht.png)

Oben die Überschrift, darunter deine Beschreibung, dann das Eingabefeld
**Enter the code** („Code eingeben") und zwei Schaltflächen:

* **Zurücksetzen** (*Reset*) – leert die Eingabe.
* **Versuchen** (*Try*) – prüft die Eingabe. Die Eingabetaste tut dasselbe.

Ist die Eingabe falsch, erscheint eine rote Meldung – das Fenster bleibt offen:

![Rote Meldung nach falscher Eingabe](images/08-pin-falsch.png)

Stimmt sie, gibt PuzzleKey den Inhalt sofort frei und meldet das grün:

![Grüne Meldung nach dem Lösen](images/09-pin-geloest.png)

Gleichzeitig passiert, je nach Einstellung, noch dies:

* Im Chat erscheint eine Meldung wie *„Gamemaster solved the puzzle on ‚Die Truhe
  des Alchemisten'."* (abschaltbar, siehe [Abschnitt 9](#9-moduleinstellungen)).
* Der Eintrag ist für die Spieler wieder anklickbar – das Schlosssymbol in der
  Seitenleiste ist jetzt offen.
* Ein hinterlegtes Erfolgsmakro läuft.

---

## 7. Die vier Rätselarten im Detail

Die Rätselart wählst du ganz oben im Konfigurationsfenster bei **Rätselart**
(*Puzzle type*). Der Abschnitt darunter wechselt dann automatisch.

### 7.1 PIN-Schloss (*PIN lock*)

Das einfachste Rätsel: Die Spieler tippen eine Zeichenfolge ein.

| Feld | Bedeutung |
| --- | --- |
| **Lösung (PIN)** (*Solution (PIN)*) | Was eingegeben werden muss, z. B. `4711` oder `ROSENHOLZ`. |
| **Nur Ziffern** (*Digits only*) | Angehakt: Zahlenfeld. Nicht angehakt: normales Textfeld, dann sind auch Buchstaben möglich. Groß- und Kleinschreibung spielt keine Rolle. |

Gut für: Zahlenschlösser, Türcodes, Jahreszahlen, Passwörter aus Handouts.

### 7.2 Schalter-Rätsel (*Switch puzzle*)

Die Spieler müssen benannte Schalter in der **richtigen Reihenfolge** umlegen.

![Konfiguration des Schalter-Rätsels](images/10-schalter-konfiguration.png)

| Feld | Bedeutung |
| --- | --- |
| **Schalterbeschriftungen** (*Switch labels*) | Durch Komma getrennt, in der Reihenfolge, in der sie angezeigt werden, z. B. `Löwe, Adler, Schlange, Hirsch`. |
| **Richtige Reihenfolge** (*Correct order*) | Positionsnummern, durch Komma getrennt. **1 ist der oberste Schalter.** `3, 1, 4, 2` heißt also: erst Schlange, dann Löwe, dann Hirsch, dann Adler. |

So sieht es für die Spieler aus – die Schalter sind durchnummeriert:

![Schalter-Rätsel in der Spieleransicht](images/11-schalter-spieleransicht.png)

Ein Klick legt einen Schalter um, ein weiterer Klick nimmt ihn zurück. Erst
**Versuchen** (*Try*) prüft die Reihenfolge.

Gut für: Hebel in einer Gruft, Runensteine, Orgelpfeifen – alles, wo die
Reihenfolge aus einem Hinweis im Spiel hervorgeht.

### 7.3 Kryptex (*Cryptex*)

Die Spieler drehen Messingwalzen, bis das Lösungswort zwischen den beiden
Pfeilen steht – wie bei einem Zahlenschloss am Fahrrad, nur mit Buchstaben.

![Konfiguration des Kryptex](images/12-kryptex-konfiguration.png)

| Feld | Bedeutung |
| --- | --- |
| **Lösungswort** (*Solution word*) | Das Wort, z. B. `ROSE`. Umlaute werden zu AE, OE, UE, ß wird zu SS. Für jedes Zeichen entsteht eine Walze. |
| **Zeichen auf den Walzen** (*Characters on the drums*) | **Buchstaben** (A–Z), **Ziffern** (0–9) oder **beides**. Zeichen, die nicht auf den Walzen stehen, fallen aus dem Lösungswort heraus – ein `É` zum Beispiel. |
| **Vorschau** (*Preview*) | Zeigt dir, was die Walzen am Ende wirklich ergeben müssen, und wie viele es werden. |

Mehr als zwölf Walzen nimmt das Rätsel nicht an; sonst passt es nicht mehr ins
Fenster. Vier bis acht sind eine gute Länge.

In der Spieleransicht steht eine Walze je Buchstabe. Ein Klick auf die Pfeile
über und unter einer Walze dreht sie weiter; wer lieber das Mausrad nimmt,
dreht damit direkt an der Walze, und mit den Pfeiltasten geht es ebenfalls,
sobald eine Walze angeklickt ist. Gezählt wird nur die mittlere Zeile zwischen
den beiden Pfeilen.

![Kryptex in der Spieleransicht](images/13-kryptex-spieleransicht.png)

Keine Walze startet auf ihrem eigenen Buchstaben – geschenkt bekommt die Gruppe
also nichts. Erst **Versuchen** (*Try*) prüft das Wort; **Zurücksetzen**
(*Reset*) verstellt die Walzen neu.

Gut für: alte Schlösser auf Truhen und Türen, Namen aus einer Inschrift,
Passwörter aus einem Handout.

### 7.4 Bilderrätsel (*Image puzzle*)

Die Spieler ziehen Bilder per Drag & Drop in die richtige Reihenfolge.

![Konfiguration des Bilderrätsels](images/14-bild-konfiguration.png)

| Feld | Bedeutung |
| --- | --- |
| **Bilder in der richtigen Reihenfolge** (*Images in the correct order*) | **Ein Pfad pro Zeile**, relativ zum Foundry-Datenverzeichnis. Die Reihenfolge hier **ist** die Lösung. Mindestens zwei Bilder. |
| **Feldbeschriftungen** (*Slot labels*) | Optional, durch Komma getrennt. Leer lassen für schlichte Nummerierung. |

Pfade findest du am einfachsten über den Dateibrowser von Foundry (zum Beispiel
im Token- oder Szenenfenster): Der Pfad, der dort im Feld steht, ist genau das,
was hier hineingehört. Die mitgelieferten Foundry-Symbole liegen unter
`icons/…`, eigene Bilder meist unter `worlds/…` oder in einem eigenen Ordner.

Beispiel aus dem Screenshot:

```
icons/svg/sun.svg
icons/svg/book.svg
icons/svg/skull.svg
icons/svg/mystery-man.svg
```

In der Spieleransicht stehen oben die leeren Felder (mit deinen Beschriftungen)
und unten die Bilder – **in zufälliger Reihenfolge**:

![Bilderrätsel in der Spieleransicht](images/15-bild-spieleransicht.png)

Ein Bild aus dem Vorrat in ein Feld ziehen, ein Bild zurück in den Vorrat ziehen
nimmt es wieder heraus. **Versuchen** (*Try*) prüft die Anordnung.

Gut für: Wappen in der richtigen Ordnung, Zeitabläufe, Tarotkarten, Siegel.

---

## 8. Alle Felder im Konfigurationsfenster

Diese Felder gibt es bei **jeder** Rätselart:

| Feld | Bedeutung |
| --- | --- |
| **Rätselart** (*Puzzle type*) | Wechselt zwischen den vier Arten. Die Einstellungen der anderen Arten bleiben dabei erhalten. |
| **Überschrift** (*Heading*) | Die Überschrift im Rätselfenster. Leer gelassen nimmt PuzzleKey den Namen des Dokuments. |
| **Beschreibung für die Spieler** (*Description for the players*) | Stimmungstext, der im Rätselfenster über dem Rätsel steht. Darf leer bleiben. |
| **Versuche** (*Attempts*) | `0` bedeutet unbegrenzt. Bei einer anderen Zahl sehen die Spieler, wie viele Versuche ihnen bleiben. Sind sie aufgebraucht, nimmt das Rätsel keine Antworten mehr an, bis du im Konfigurationsfenster auf **Versuche freigeben** klickst. Dabei läuft auch das Fehlschlag-Makro. |
| **Freigeben als** (*Release as*) | `Observer` (Beobachter, darf lesen) oder `Owner` (Besitzer, darf auch ändern). **Achtung:** Das greift nur, wenn vorher *niemand* Rechte hatte. Hatte jemand Rechte, bekommt er nach dem Lösen genau diese zurück. |
| **Makro bei Erfolg** (*Macro on success*) | Name oder ID eines Makros, das beim Lösen läuft. |
| **Makro bei Fehlschlag** (*Macro on failure*) | Name oder ID eines Makros, das läuft, wenn die Versuche aufgebraucht sind. |

---

## 9. Moduleinstellungen

Unter **Game Settings → Configure Settings → PuzzleKey** gibt es zwei Schalter,
die für die ganze Welt gelten:

| Einstellung | Bedeutung | Standard |
| --- | --- | --- |
| **Erfolg im Chat melden** (*Announce success in chat*) | Schreibt eine Chatnachricht, sobald ein Rätsel gelöst ist. | an |
| **Spieler dürfen erneut öffnen** (*Players may reopen*) | Lässt Spieler ein gesperrtes Dokument in der Liste noch einmal anklicken und das Rätsel erneut öffnen. Ausgeschaltet bekommen sie nur die eine Chance, die du ihnen mit **An alle schicken** gibst. | an |

---

## 10. Makros verwenden

Ein Makro ist ein kleines Skript, das Foundry auf Knopfdruck ausführt. PuzzleKey
kann eines beim Lösen und eines beim endgültigen Scheitern starten. Du trägst im
Konfigurationsfenster einfach den **Namen** des Makros ein.

Beispiel: ein Makro namens *Truhe öffnet sich*, das beim Lösen eine Nachricht in
den Chat schreibt:

```js
ChatMessage.create({ content: 'Mit einem Klacken springt der Deckel auf.' });
```

Dein Makro bekommt von PuzzleKey Zusatzinformationen mitgeliefert:

```js
const { document, lock, solvedBy } = scope.puzzlekey;
// document – das gesperrte Dokument
// lock     – die Rätseldaten (Art, Versuche, Einstellungen)
// solvedBy – die ID des Benutzers, der gelöst hat
```

Findet PuzzleKey das Makro nicht, bekommst du eine Warnung; das Rätsel selbst
funktioniert trotzdem.

---

## 11. Rätsel entfernen, von Hand freigeben, Spuren beseitigen

* **Von Hand freigeben:** Konfigurationsfenster öffnen → **Freigeben**
  (*Release*). Der Inhalt wird frei, das Rätsel bleibt gespeichert und lässt sich
  später wieder sperren.
* **Rätsel ganz entfernen:** Konfigurationsfenster öffnen → **Entfernen**
  (*Remove*). Das Rätsel verschwindet vom Dokument, die alten Rechte werden
  wiederhergestellt.
* **Über ein Makro**, wenn du viele Dokumente auf einmal behandeln willst:

  ```js
  const api = game.modules.get('puzzlekey').api;

  api.allLocked();                        // alle gesperrten Dokumente
  await api.release(journal);              // freigeben
  await api.removeLock(journal);           // Rätsel entfernen
  api.isLocked(journal);                   // true / false
  await api.openPuzzle(journal.uuid);      // Rätselfenster öffnen
  await api.openLockConfig(journal.uuid);  // SL-Fenster öffnen
  ```

Für **Token** gibt es kein Kontextmenü – dort führt der Weg über die API, zum
Beispiel `await api.openLockConfig(token.document.uuid)` für ein ausgewähltes
Token.

---

## 12. Häufige Fragen und Stolpersteine

**Ich klicke als SL auf das Schlosssymbol, aber es kommt kein Rätsel.**
Das ist so gewollt: Für den Spielleiter öffnet ein normaler Klick die Verwaltung.
Mit gedrückter **Umschalttaste (Shift)** bekommst du das Rätsel.

**Im Rechtsklick-Menü fehlt der Eintrag PuzzleKey.**
Dann ist das Modul in dieser Welt nicht aktiviert (siehe
[Abschnitt 3](#3-modul-in-der-welt-aktivieren)) – oder du bist nicht als
Spielleiter angemeldet. Spieler sehen den Eintrag nie.

**Ein Spieler sieht den Eintrag nach dem Sperren noch.**
Das Sperren nimmt die Rechte weg – wer vorher keine hatte, merkt keinen
Unterschied. Nach dem Lösen bekommt jeder die Rechte zurück, die er vorher hatte.
Soll jemand, der vorher gar nichts hatte, nach dem Lösen lesen dürfen, steuerst
du das über **Freigeben als** (*Release as*).

**Das Bilderrätsel zeigt leere Kästen.**
Dann stimmt mindestens ein Pfad nicht. Pfade sind relativ zum
Foundry-Datenverzeichnis und ohne führenden Schrägstrich, also
`icons/svg/book.svg`, nicht `/icons/svg/book.svg`. Prüfe sie mit **Vorschau**.

**Die Spieler haben alle Versuche verbraucht – was nun?**
Dann ist das Rätsel zu: Das Rätselfenster meldet, dass die Versuche
aufgebraucht sind, und nimmt keine Antworten mehr an – auch nicht, wenn die
Gruppe es erneut öffnet. Nur du kannst es wieder öffnen. Im
Konfigurationsfenster steht dafür der Knopf **Versuche freigeben** (*Give
attempts back*); danach hat die Gruppe wieder die volle Zahl an Versuchen.
Willst du den Inhalt stattdessen einfach herausgeben, nimm **Freigeben**
(*Release*). Wie viele Versuche schon verbraucht sind, steht oben im
Konfigurationsfenster.

**Kann ich ein gesperrtes Rätsel noch ändern?**
Nein, im gesperrten Zustand gibt es kein **Speichern** – dort stehen nur
*Vorschau*, *Entfernen*, *Freigeben* und *An alle schicken*. Zum Ändern erst
**Freigeben** (*Release*), dann bearbeiten, speichern und wieder sperren. Beim
Sperren wird der Versuchszähler ohnehin auf null gesetzt.
Nur für den Zähler allein reicht **Versuche freigeben**.

**Kann ich dasselbe Rätsel mehrfach verwenden?**
Ja. Nach dem Lösen bleibt die Konfiguration erhalten. Ein Klick auf **Sperren**
startet dasselbe Rätsel erneut.

**Die Spieler haben das Rätselfenster geschlossen.**
Solange **Spieler dürfen erneut öffnen** (*Players may reopen*) eingeschaltet ist,
klicken sie den Eintrag einfach noch einmal an. Sonst schickst du es mit
**An alle schicken** (*Send to everyone*) erneut.

---

Fragen, Fehler, Wünsche? Siehe [README](../README.md) oder das Repository auf
GitHub.
