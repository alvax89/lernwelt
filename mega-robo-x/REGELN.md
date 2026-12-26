# Mega-Robo X | Projektregeln

**v0.1 · 27.12.2026**

## Plattform und Technik

- Aktuelles Chrome, Edge, Firefox und Safari auf Desktop, Laptop und Handy. Kein iOS-9-Limit. Auf dem Handy ist Querformat vorgesehen.
- ES-Module, statischer HTTP-Server, relative Pfade auch unter `/lernwelt/mega-robo-x/`. Kein Build, keine npm-Pflicht, keine CDNs.
- Canvas 2D mit 400 × 225 Pixeln, pixelig und proportional skaliert. Freie Ränder bleiben dunkel. 60 feste Simulationsschritte pro Sekunde, Darstellung über requestAnimationFrame.
- Deutsch (Schweiz), kurze Wörter, grosse Symbole und klare Rückmeldungen. Falsche Antworten lösen eine Zählhilfe aus und kosten keine Energie.

## Aufbau

`index.html` und `styles.css` bilden den Rahmen. Unter `src/` verbindet `main.js` Eingabe, Spiel, Darstellung, Ton und Speicher. Die Spiellogik bleibt ohne DOM in Node ausführbar. `art.js`, `scenery.js`, `menu.js` und `render.js` zeichnen das Spiel. `ui.js` verwaltet Touch, Tastaturereignisse und die anklickbaren Bereiche. Tests liegen unter `tests/`.

## Abnahme

- Alle JS-Dateien mit `node --check` prüfen. `node --test tests/` und die Einzelanzeige gemäss README müssen ohne Fehler und ohne übersprungene Tests durchlaufen.
- Playwright-Browsercheck mit 1280 × 720 und 844 × 390. Dazu auf echten Geräten Eingabeverzögerung, Ton, Bildrate, Touch und Bluetooth-Controller erproben.
- Vor der Freigabe frische Prüfung durch Codex oder Claude mit Fokus auf Spielbarkeit, Mathe, Levelgrenzen und Regressionen.

## Grenzen

Nur eigene Figuren, Level, Formen und Klänge. Keine fremden Grafiken oder Marken im Spiel, keine 1:1-Capcom-Sprites, keine externen Assets. Kein Auto-Runner. Kein Commit oder Deployment im Bauauftrag.
