# Wochenplanner lokal entwickeln

Im Projektordner Web-Wochenplanner mit Node.js 24.2 oder neuer arbeiten.
Vor Änderungen mit `git status -sb` den Branch prüfen. Die Einrichtung liegt auf
`dev/setup`. Der lokale Stand vor der Einrichtung ist `6c0e6b0`.

## Start und Prüfung

- `npm run dev` startet die lokale Vorschau unter http://127.0.0.1:5173.
  Nach einer Codeänderung die Seite manuell neu laden. Mit Ctrl+C beenden.
- `npm run check` prüft die JavaScript-Syntax und führt die Tests aus.
- `npm test` startet nur die Tests.

Diese Befehle funktionieren ohne Paketinstallation. Der kleine Node-Server
liefert die HTML-Dateien unverändert aus, weil die App für den HTML-Download
das angezeigte Dokument kopiert. Ein automatisch eingefügtes Skript zum
Neuladen der Seite könnte sonst im exportierten Kalender landen.

In der Vorschau verhindert der HTTP-Header Content-Security-Policy mit
`connect-src 'none'` die GitHub-Anfragen der App. Die Vorschau blendet die
Verbindungseinstellungen per CSS aus. Dieser Schutz gilt nur über den
Vorschauserver. Keine Tokens eingeben. Änderungen im Tab gehen beim Neuladen
verloren. Eine heruntergeladene HTML-Datei separat aufbewahren.

## Ideen für später

Für die lokale Vorschau und das Veröffentlichen des Branches ist keiner
dieser Schritte erforderlich. Die vier vorhandenen Tests laufen nur auf Abruf.

- [ ] ESLint und Prettier installieren und ausprobieren.
- [ ] VS Code bei Bedarf für dieses Projekt konfigurieren.
- [ ] Weitere Tests schreiben, etwa für den Wechsel der Kalenderwoche.
- [ ] Mit Playwright die Bedienung im Browser testen.
- [ ] Mit GitHub Actions die Tests bei jedem Push ausführen.

### Optionale Einrichtung von ESLint und Prettier

Einmal mit Internetzugang `npm install` ausführen und die erzeugte
package-lock.json zusammen mit dem Setup versionieren. Danach bei einer
Neuinstallation `npm ci` verwenden.

- `npm run lint` prüft die App, den Server und die Tests mit ESLint.
- `npm run format:check` prüft die Formatierung der Entwicklungsdateien.
- `npm run format` formatiert nur diese Entwicklungsdateien.

## Kalenderdaten und Wiederherstellung

Die App speichert Termine direkt in wochenuebersicht.html auf GitHub.
Vor einer Zusammenführung den aktuellen Stand von origin/main abrufen und
die Kalenderdaten vergleichen. Keine ältere Kalenderdatei darüberkopieren.

Für eine separate Kopie des lokalen Ausgangsstands im übergeordneten Ordner
ausführen, sofern die Sicherungsdatei dort liegt.

```sh
git clone -b main Wochenplanner-6c0e6b0.bundle Wochenplanner-Wiederherstellung
```

Die Sicherung enthält die lokale Git-Historie inklusive Terminen. Privat
aufbewahren. Spätere Änderungen auf GitHub sind darin nicht enthalten.

## Geplanter Fotoimport

Ein Importbutton soll später handschriftliche Wochenpläne als Foto annehmen.
Vor dem Übernehmen sollen erkannte Termine einzeln prüfbar und korrigierbar
sein. Zum Testen Beispieldaten verwenden und bestehende Termine bewahren.
