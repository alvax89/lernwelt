# Mega-Robo X | Steckbrief

**v0.2 · 27.12.2026 · Plasma-Robo-Look**

Die Pixelgrafik und die Bitmap-Schrift stammen aus Aylx’ Plasma-Robo. Im Spiel werden die Sprites an der Fusskante ausgerichtet. Die Trefferflächen bleiben gleich. Die Kamera wackelt bei Explosionen kurz, die Anzeigen bleiben ruhig. Links zeigen grüne Segmente die Lebensenergie und orange Segmente die Energie der Krallen-Säge. Rechts erscheint im Bosskampf das Lebensband.

Das Inventar zeigt acht Symbole in vier Reihen. Oben stehen die Waffen mit Munitionsbalken, darunter Tank und Tankladung, dann Waffenladung und Dash-Stiefel. Zahnrad und Rückpfeil schliessen das Raster ab. Die dreifach vergrösserte Vorschau folgt der Waffenwahl. Die Schaltflächen haben weiterhin ihre zugänglichen Namen.

## Ziel und Zielgruppe

Ares (5) steuert Plasma-Robo selbst durchs Wolkenwerk. Kurze Rechenpausen öffnen Tore und laden Ausrüstung. Die Aufgaben können ohne Zeitdruck wiederholt werden.

**Fertig sieht so aus.** Ein Kind kommt vom Start über den Schacht und beide Tore bis zu Mega-Krallus, besiegt ihn und probiert die Krallen-Säge an wiederkehrenden Zielscheiben aus. Das geht auch ohne Dash.

**Geräte und Grenzen.** Aktuelle Desktop- und Handy-Browser, Handy bevorzugt quer. Canvas mit 400 × 225 Pixeln, 60 Simulationsschritte pro Sekunde. Eine Sitzung umfasst ein Level. Die Elternoptionen bleiben nach dem Neuladen gespeichert, der Spielfortschritt gilt für die laufende Partie.

**Verboten** sind fremde Spielgrafiken, kopierte Figuren oder Level, externe Laufzeitdienste, automatisches Laufen und Rechenunterbrüche in der Luft oder im Kampf.

## Steuerung

Die Tastenhilfe steht auf dem Titelbild und im Pause-Menü. Sie zeigt Pfeile und WASD, das Leertastensymbol mit Z als Alternative, X für Schuss, «X halten» mit Ladeblitz, Shift mit Stiefel, Tab/I für Inventar und Esc für Pause. Das Schloss beim Stiefel verschwindet nach der Kapsel. Dann erscheint kurz der Stiefel mit «Shift». Buchstaben folgen der Tastenbeschriftung auf QWERTZ und QWERTY.

Bei Fokusverlust pausiert das Spiel. Nach der Rückkehr das Gamepad loslassen, die Sticks zentrieren und zum Weiterspielen neu drücken.

| Aktion | Tastatur | Standard-Gamepad | Touch oder Maus |
| --- | --- | --- | --- |
| Laufen | A/D, Pfeile links/rechts | Stick, Steuerkreuz | Steuerkreuz |
| Springen | Leertaste, Z, K, W, Pfeil hoch | A (0) | Pfeil hoch |
| Schuss, zum Laden halten | X, J, F | X (2) | Kreis |
| Dash mit Stiefeln | Shift, C, L | B (1), RB (5) | Doppelpfeil |
| Station benutzen | S, Pfeil runter | Stick oder Steuerkreuz nach unten | Öffnen oder Pfeil runter |
| Inventar | I, E, Tab, Enter | Start (9), Y (3) | Tasche |
| Menü wählen | Pfeile, WASD | Stick, Steuerkreuz | Kachel antippen |
| Bestätigen | Enter, Leertaste, Z, K | A (0) | Kachel antippen |
| Antwort direkt | 1 bis 4 | Auswahl und A | Zahl antippen |
| Zurück | Esc | B (1) | Zurück |
| Pause | Esc, P | Inventar pausiert ebenfalls | Pausensymbol |

Sprung halten für mehr Höhe. An eine Wand drücken, beim Rutschen erneut springen. Für einen Dash-Sprung während des Dashs abspringen. Für den schnellen Wandsprung beim Absprung Dash halten. Der Blaster lädt nach 0,55 und 1,25 Sekunden. Die zweite Stufe durchschlägt Gegner.

## Level und Mathe

1. Brumm-Bot und Turbo-Rolli im unteren Teil. Der Schacht führt per Wandsprung nach oben.
2. Freiwillige Dash-Kapsel mit drei Aufgaben. Danach folgen Kanonen-Kater und Brumm-Bot.
3. Zwei Aufgaben öffnen das Checkpoint-Tor und füllen alle Energien auf. Nach einem Sturz oder bei leerer Lebensenergie geht es hier oder am Start weiter. Freischaltungen bleiben erhalten.
4. Die freiwillige Ladestation füllt Tank und Waffen-Energie nach zwei Aufgaben. Danach folgen drei Gruben und ein Turbo-Rolli.
5. Drei Aufgaben öffnen die Boss-Tür. In der Arena wechseln sich angekündigter Sprint, Sprung mit Sägenwurf und Verschnaufpause ab. Der Sieg schaltet die Krallen-Säge mit rot-goldenem Anzug und den Übungsmodus frei.

Aufgaben starten am Boden durch Interaktion. Im Inventar genügt je eine Aufgabe für Tank oder Waffen-Energie an einem sicheren Ort. Eigene Schüsse auf Kollisionskurs und die ersten 0,75 Sekunden nach jedem Gegnertreffer sperren die Aufgaben. Übungsziele sind ausgenommen. Der volle Tank heilt einmal vollständig. Die Welt ruht in Inventar und Rechenfenster.

Vier verschiedene Antworten liegen im gewählten Zahlenraum. Bei Plus sind beide Summanden mindestens 1. Bei Minus wird mindestens 1 abgezogen, das Ergebnis darf 0 sein. Fehlversuche blenden farbige Kugeln ein. Bei Minus sind die weggenommenen Kugeln durchgestrichen.

Das Eltern-Menü ist am Titel und im Inventar erreichbar. Vorgaben sind Plus bis 10 und Ton an. Möglich sind auch bis 20, Plus und Minus sowie Ton aus. Speichername ist `mrx-settings-v1`.

## Checks und offene Punkte

Node-Tests prüfen Physik, Eingaben, Mathe, Kämpfe, Inventar, Oberflächenlogik und vollständige Wege mit und ohne Dash. Playwright prüft beide Zielgrössen gemäss README. Spielgefühl, Ton und Leistung sind am Gerät zu beurteilen.

Weitere Bosse, Waffen und Levels mit Eis-Block, Feuer-Welle und Titan-Kater bleiben offen.
