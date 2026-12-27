# Mega-Robo X

**v0.2.0 vom 27.12.2026** bringt den Plasma-Robo-Look mit Pixel-Sprites, Nachtstadt, Stahlträgern und Bitmap-Schrift. Das Spiel läuft ohne Build und ohne npm-Pakete.

Im Inventar wechselt die grosse Vorschau beim Anwählen der Waffen zwischen Blau und Rot-Gold. Der Tank heilt, die beiden Blitze mit Plus laden Tank oder Waffe per Rechenaufgabe. Ein leuchtender Stiefel zeigt den freigeschalteten Dash.

## Lokal spielen

Im Repo-Hauptordner `python3 -m http.server 8000 --bind 127.0.0.1` starten und [Mega-Robo X öffnen](http://127.0.0.1:8000/mega-robo-x/). Bei einem Server direkt im Spielordner liegt das Spiel unter [localhost](http://127.0.0.1:8000/). ES-Module brauchen HTTP.

## Tastenhilfe

Auf dem Titelbild und in der Pause zeigt das Spiel die wichtigsten Tasten. Mit **←/→** oder **A/D** laufen, mit **Leertaste** oder **Z** springen. **X** schiesst. Zum Laden **X halten** und dann loslassen. **↓** oder **S** öffnet Stationen. **Tab** oder **I** öffnet das Inventar, **Esc** pausiert das Spiel.

Im Schacht an der Wand nochmals springen und zur anderen Seite lenken. Nach der Kapsel zeigt der Stiefel **Shift** für den Dash an. Alle Tasten, auch **W** für den Sprung, stehen in [SPEC.md](SPEC.md).

## Prüfen

Im Spielordner mit Node.js 24 ausführen.

```sh
node --test tests/
node --test --test-isolation=none tests/*.test.js
```

Die zweite Variante zeigt jeden Test einzeln. Für den zusätzlichen Browsercheck bei laufendem Server im Repo-Hauptordner braucht es Python-Playwright und Chromium. Bei lokal installiertem Chrome kann die Option `--chrome` ergänzt werden.

```sh
python3 tests/browser.py http://127.0.0.1:8000/mega-robo-x/ --output ./vorschau
```

Der Test speichert sechs Bilder mit 1280 × 720 Pixeln und die Handyansichten mit 844 × 390 Pixeln unter `handy/`. Ohne `--output` verwendet er `/workspace/mega-robo-x-preview/`. Mit `--reference PFAD` lässt sich zusätzlich die lokale Plasma-Robo-HTML-Datei zum Vergleich aufnehmen.
