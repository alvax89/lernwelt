# Mega-Robo X | Spielbeschreibung

**v1.0.0 · 27.12.2026 · Deutsch (Schweiz)**

Ares steuert Plasma-Robo selbst. Die Mitte der Weltauswahl zeigt die Autobahn. Nach dem ersten Sieg stehen die vier äusseren Porträts frei. Graue Porträts mit grünem Haken lassen sich erneut spielen. Nach jedem Sieg kehrt das Spiel zur Auswahl zurück.

## Die fünf Wege

| Welt und ID | Strecke | Freiwilliger Fund | Gegner am Ende | Belohnung |
| --- | --- | --- | --- | --- |
| Intro-Autobahn `intro` | Nachtstadt, tragende Auto-Roboter, rauchender und einstürzender Belag, Flieger, Summ-Kopter | Ladestation | Panzer-Brumm | Vier freie Welten |
| Eis-Gletscher `ice` | Eis mit langem Bremsweg, Klippen und Schnee | Dash-Stiefel | Frost-Pingu | Eis-Schuss, blau und weiss |
| Funken-Kraftwerk `volt` | Förderbänder und zeitweise verschwindende Strombrücken mit Taktanzeige | Schutz-Rüstung | Volt-Affe | Funken-Blitz, gelb und violett |
| Sturm-Luftschiff `storm` | Wolkendeck, bewegliche Plattformen und sichtbare Windböen | Mega-Buster | Sturm-Falke | Sturm-Tornado, grün und silbern |
| Feuer-Fabrik `fire` | Lava, versetzte Inseln und Förderbänder | Sub-Tank | Mega-Krallus | Krallen-Säge, rot und golden |

Alle Wege haben einen Aufstieg zwischen zwei Wänden. Über der linken Schachtwand der vier Boss-Welten liegt jeweils ein Herz-Tank. Jeder erhöht die maximale Energie einmal um zwei Punkte. Bei Lava oder einem Sturz verliert der Held zwei Punkte und landet auf dem letzten sicheren Boden. Nach einem Sturz warten Wind und Förderband bis zum nächsten Laufen, Springen oder Dash. Die Rüstung halbiert den Schaden. Bei leerer Energie startet er mit voller Energie am Checkpoint oder am Anfang der Welt.

Das äussere Boss-Tor verlangt drei Aufgaben. In der Schleuse schliesst es hinter dem Helden, erst dann fährt das innere Tor hoch. Jedes Tor braucht zwölf Schritte. Die Kollisionsfläche folgt dem Tor. Die Kamera fährt in 54 Schritten zur zweiten Tür und bleibt in der Arena stehen. Links liegen die Energieanzeigen des Helden, rechts die Lebensenergie des Bosses.

## Kampf und Ausrüstung

- Der Summ-Kopter steigt auf, zielt und sinkt wieder. Panzer-Brumm kündigt Sprints und Sprünge an.
- Frost-Pingu ist beim Rutschen geschützt. Er baut Eisblöcke und schiebt den Helden im Schneesturm zurück. Die Krallen-Säge trifft besonders stark.
- Volt-Affe sprintet, schickt Funken über Boden und Wände, hangelt sich an der Decke entlang und fällt herunter. Seine Schwäche ist der Eis-Schuss.
- Sturm-Falke greift im Sturzflug an und drückt den Helden mit Böen und Wirbelwind weg. Seine Schwäche ist der Funken-Blitz.
- Mega-Krallus wirft Säge und Feuer, erzeugt beim Landen Bodenwellen und kehrt das Förderband um. Seine Schwäche ist der Sturm-Tornado.

Die passende Waffe verursacht doppelten Schaden, einen Trefferblitz und 22 Schritte Betäubung. Jede Spezialwaffe hat 20 eigene Ladungen. Bei leerem Vorrat wechselt der nächste Schuss zum Blaster. Der Blaster braucht keine Munition. Bis zu drei Blaster-Schüsse können gleichzeitig fliegen. Der volle Schuss durchdringt Gegner. Der Mega-Buster erhöht seinen Schaden von 6 auf 10.

## Bedienung

| Aktion | Tastatur | Standard-Gamepad | Touch oder Maus |
| --- | --- | --- | --- |
| Bewegen und wählen | Pfeile oder WASD | Linker Stick oder Steuerkreuz | Links gleiten, Kachel antippen |
| Springen | Leertaste, Z, K, W, ↑ | A / Kreuz (0) | Sprungknopf oder ↑ |
| Schiessen und laden | X, J, F halten und loslassen | X / Viereck (2) | ◎ halten und loslassen |
| Dash nach Kapsel | Shift, C, L | B / Kreis (1) oder R2 (7) | Doppelpfeil |
| Waffe wechseln | Q / R oder 1 bis 5 | L1 (4) / R1 (5) | Wechseltaste oder Inventar |
| Tor oder Station | ↓ oder S | Stick oder Steuerkreuz nach unten | Öffnen oder ↓ |
| Inventar | I, E, Tab | Start (9) oder Y (3) | Tasche |
| Bestätigen | Enter, Leertaste, Z, K | A (0) | Kachel antippen |
| Antwort direkt | 1 bis 4, auch Ziffernblock | Auswahl und A | Zahl antippen |
| Pause und zurück | Esc, auch P für Pause | B im Menü, Inventar pausiert | Pause oder Rückpfeil |
| Controller-Test schliessen | Esc oder Enter | Start | Schaltfläche unten |

Die Waffennummern entsprechen der Tabellenreihenfolge ab Blaster, dann Eis, Funken, Sturm und Säge. Im Rechenfenster haben Antworten Vorrang. Die Tastatur nutzt physische Codes und berücksichtigt das auf QWERTZ und QWERTY aufgedruckte Z. Die Stickrichtung wird über 0,4 aktiv und bei 0,3 wieder neutral. Das verhindert doppelte Schritte im Menü. Nach Fokusverlust oder Trennung des gerade benutzten Controllers pausiert das Spiel. Vor der nächsten Eingabe den Controller kurz loslassen.

## Physik und Bild

400 × 225 Pixel, 60 feste Simulationsschritte pro Sekunde. Horizontale Referenzwerte sind mit 400/256 skaliert und gerundet. Laufen erreicht 2,34, Dash 5,47 Pixel pro Schritt für 30 Schritte. Sprungtempo 5 nach oben, Schwerkraft 0,25, Fallgrenze 5,75. Loslassen verkürzt den Sprung. Ein Wandabsprung drückt neun Schritte von der Wand weg. Danach kann der Held sofort zur selben Wand zurücklenken. Beim Rutschen entstehen Funken. Dash beim Wandabsprung oder Abspringen im Dash hält das schnelle Tempo bis zur Landung, Wand oder Gegensteuerung.

Die Ladefarben wechseln nach 30 und 90 Schritten. Treffer geben Rückstoss und 60 Schritte Blinkschutz. Die Kamera folgt in beiden Achsen. Erschütterungen bei Explosionen verschieben nur die Spielwelt. Der Held nutzt die bestehenden Pixelreihen mit getauschten Rüstungsfarben. Stadt, Parallax-Ebenen, Träger, Sprites und Effekte werden auf separaten Canvas-Flächen vorbereitet und wiederverwendet.

## Rechnen und Speichern

Aufgaben beginnen nur auf ausdrückliche Eingabe am Boden ausserhalb von Kampf und Schleuse. Die Prüfung berücksichtigt nahende Geschosse, eigene Schüsse auf Kollisionskurs und eine Pause nach Treffern. Im Inventar und beim Rechnen ruht die Welt. Die vier Antworten sind verschieden. Plus nutzt positive Summanden, Minus erlaubt als Ergebnis null. Nach Fehlern helfen farbige Kugeln, bei Minus mit durchgestrichenen Kugeln. Es gibt unbegrenzt Versuche ohne Energieverlust.

Der Checkpoint verlangt zwei Aufgaben und füllt Leben, Waffen und den vorhandenen Sub-Tank. Kapseln verlangen drei Aufgaben. Die Ladestation der Autobahn verlangt zwei. Im Inventar lädt jeweils eine Aufgabe den Tank oder die Waffen. Der volle Sub-Tank heilt einmal komplett und bleibt bei voller Gesundheit erhalten.

Eltern wählen Plus oder Plus und Minus, bis 10 oder 20 und Ton an oder aus. Die Vorgaben sind Plus bis 10 und Ton an. Der Controller-Test zeigt Stick und Tasten. Zurücksetzen braucht eine zweite Bestätigung und behält die Elternoptionen.

`mrx-settings-v1` speichert die Optionen. `mrx-progress-v1` speichert abgeschlossene Welten, Checkpoints, Ausrüstung, Herz-Tanks und Tankfüllung. Waffen ergeben sich aus den Siegen. Nach einem Sieg beginnt eine Wiederholung am Start. Angebrochene Waffenmunition gilt für die Sitzung. Alte oder beschädigte Einträge werden validiert oder verworfen. Ohne lokalen Speicher funktioniert das Spiel für die laufende Sitzung.

## Testschnittstelle

`window.__MRX` bietet `gotoStageSelect()`, `startStage(id)`, `toBoss(id)`, `teleport(x,y)`, `openInventory()`, `closeInventory()`, `openMath(kind)`, `answerWrong()`, `answerCorrect()`, `equip(id)`, `giveDash()`, `unlockAll()`, `defeatBoss()`, `setTouch(bool)` und `state()`. Die Direktwahl umgeht für Tests die Freischaltsperre. Für Screenshots ein separates Browserprofil verwenden.

## Grundlagen und Quellen

Die mitgelieferte Recherche von Pixel vom 27.12.2026 dokumentiert die folgenden Referenzen. Deren Seiten waren beim eigenen Abruf gesperrt oder nicht erreichbar. Verwendet wurden die im Auftrag enthaltenen Mechanikbeschreibungen und Zahlen. Die Strecken und neuen Pixelgrafiken sind eigene Entwürfe.

- [TASVideos, Bewegungsdaten](https://tasvideos.org/GameResources/SNES/MegamanX/Data?revision=2)
- [StrategyWiki, Highway Stage](https://strategywiki.org/wiki/Mega_Man_X/Highway_Stage)
- [StrategyWiki, Bossmuster](https://strategywiki.org/wiki/Mega_Man_X/Bosses)
- [MMKB, Stage Select Screen](https://megaman.fandom.com/wiki/Stage_Select_Screen)

Beim Review dienten die W3C-Beschreibungen zu [Standard-Gamepads](https://www.w3.org/TR/gamepad/) und [Pointer Events](https://www.w3.org/TR/pointerevents3/) sowie [MDN zu KeyboardEvent.code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) als Referenzen. Für die Eingabe separat nachgeschlagen wurden [MDN zur Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API) und [MDN zu Multi-Touch mit Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction).
