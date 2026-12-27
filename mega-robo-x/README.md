# Mega-Robo X

**Version 1.0.0 · 27.12.2026** · Mathe und Action für Ares

Plasma-Robo startet auf der Nacht-Autobahn. Besiege den Summ-Kopter und Panzer-Brumm, dann kannst du die vier weiteren Welten in beliebiger Reihenfolge spielen. In jeder wartet eine neue Waffe. Alle Wege sind ohne Dash möglich.

## Lokal spielen

Im Ordner `mega-robo-x/` ausführen und [das Spiel öffnen](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Auch ein statischer Server im übergeordneten Projekt funktioniert mit dem Pfad `/mega-robo-x/`. ES-Module benötigen HTTP. Alle Grafiken, Schriften und Klänge entstehen lokal. Es gibt keinen Build und keine Paketinstallation fürs Spiel.

## Erste Schritte

- **Start** und dann das Bild in der Mitte wählen. Mit den Pfeilen oder A/D laufen. Leertaste zum Springen halten, X zum Schiessen und Laden.
- **Schacht** an der Wand hochspringen. Beim Kontakt kurz loslassen, nochmals springen und zur anderen Wand lenken. Einfacher geht es mit gedrückter Richtung zur rechten Wand und wiederholten Sprüngen. Über dem Schacht lohnt sich ein Blick nach links.
- **Tore** am Boden mit ↓ oder S öffnen. Nach einem Fehler helfen Zählkugeln. Es gibt keinen Zeitdruck. Nach dem Checkpoint sind Energie und Munition wieder voll.
- **Inventar** mit I, E oder Tab öffnen. Die fünf Waffen liegen oben. Die Karte unten links führt zur Weltauswahl. Das Zahnrad öffnet die Elternoptionen. Der Rückpfeil setzt das Spiel fort.
- **Touch** links lenken, rechts springen, schiessen, dashen und wechseln. Auf dem iPad ist Hochformat möglich. Auf dem Handy ist Querformat vorgesehen.
- **Controller** per Bluetooth oder Kabel im Betriebssystem verbinden. Im Spiel eine Taste drücken. Bricht die Verbindung bei einer aktiven Eingabe ab, pausiert das Spiel. Unter Eltern lässt sich der Controller testen. Start schliesst den Test.

Die [Spielbeschreibung](SPEC.md) enthält Steuerung, Ausrüstung, Speicherdaten und Quellen.

## Prüfen

Im Spielordner mit Node.js 24 ausführen. Der zweite Testbefehl zeigt die Einzeltests.

```sh
for file in src/*.js tests/*.js; do node --check "$file" || exit 1; done
node --test tests/
node --test --test-isolation=none tests/*.test.js
```

Der ausführliche Durchlauf prüft 270 Kombinationen aus fünf Welten, 18 Startzeiten und drei Absprungpunkten bis zum Sieg mit dem Blaster.

```sh
MRX_SWEEP=1 node --test --test-isolation=none tests/e2e.test.js
```

Für die Browserabnahme den lokalen Server laufen lassen. Python-Playwright und Chrome werden nur für diesen Test benötigt.

```sh
python3 tests/browser.py http://127.0.0.1:8000/ --out ./vorschau
```

Vorgabe ist `/usr/bin/google-chrome`. Mit `--chrome PFAD` lässt sich eine andere Installation wählen. Der Check erzeugt acht PNG-Dateien direkt im Ausgabeordner und prüft Desktop, beide iPad-Ausrichtungen und Handy. Hinweise zur Geräteabnahme stehen in [REGELN.md](REGELN.md).
