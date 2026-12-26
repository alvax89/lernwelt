# Mega-Robo X

Grey-Box-Spiel für moderne Browser, v0.1 vom 27.12.2026. Es braucht keinen Build und keine npm-Pakete.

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
python3 tests/browser.py http://127.0.0.1:8000/mega-robo-x/
```
