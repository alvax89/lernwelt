# Mega-Robo X | Projektregeln

**v1.0.0 · 27.12.2026**

## Plattform und Technik

- Aktuelle Desktop-, Tablet- und Handy-Browser. Handy quer, iPad quer und hoch. Auf Touch-Geräten bleiben Bedienelemente innerhalb der sicheren Ränder. Im Hochformat liegen sie unter dem Bild.
- Statische ES-Module mit relativen Pfaden, keine externen Assets, keine CDNs, kein Build. Ton per Web Audio. Gespeichert wird nur lokal.
- Canvas 2D mit 400 × 225 Pixeln, proportional und ohne Bildglättung. 60 feste Simulationsschritte pro Sekunde, Darstellung per requestAnimationFrame. Kulissen und Sprites zwischenspeichern.
- Deutsch (Schweiz), ss und kurze Texte ohne Gedankenstriche. Grosse Symbole, Zählhilfe bei Fehlern, keine Aufgabe in der Luft oder im Kampf. Das Kind bestimmt das Tempo.

## Aufbau

`index.html` und `styles.css` bilden den Rahmen. `main.js` verbindet Spiel, Speicher, Eingabe, Grafik und Ton. `level.js`, `physics.js`, `enemies.js`, `boss.js`, `weapons.js`, `inventory.js`, `math.js` und `game.js` bleiben ohne DOM testbar. Pixelreihen, Farbpaletten und Effekte verwenden die vorhandene Plasma-Robo-Grafik. `worlds.js`, `portraits.js` und `select.js` ergänzen die Welten. `menu.js`, `pause.js` und `ui.js` teilen sich die anklickbaren Bereiche.

## Abnahme

1. Alle JS-Dateien mit `node --check` prüfen. Verzeichnislauf und Einzeltests gemäss README müssen ohne Fehler oder übersprungene Tests bestehen.
2. Playwright mit 1280 × 720 ohne Touch sowie 1024 × 768, 768 × 1024 und 844 × 390 mit Touch ausführen. Keine Konsolen- oder Seitenfehler, kein Überlauf, keine ausgeblendeten Bedienelemente im Spiel auf Touch-Geräten. Drei gleichzeitige Berührungen mit Richtungswechsel, Sprung und Schuss prüfen. Alle acht Ansichten visuell kontrollieren.
3. Auf echten Geräten Eingabeverzögerung, Wechsel zwischen Ausrichtungen, Mehrfingersteuerung, Controller-Verbindung und Trennung, Ton und Bildrate prüfen. Fokusverlust und Rückkehr testen.
4. Vor der Freigabe die Kampagne mit Eingaben vom Titelbild bis zum letzten Sieg und die 270 Varianten gemäss README prüfen. Spielbarkeit, Rechenpausen, Levelgrenzen, Speicherdaten und Regressionen nochmals prüfen lassen.

Nur eigene oder bereitgestellte Figuren, Strecken, Formen und Klänge einsetzen. Keine fremden Grafiken, Logos oder kopierten Level. Kein automatisches Laufen. Kein Commit oder Deployment im Bauauftrag.
