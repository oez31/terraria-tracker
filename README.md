# Terraria Tracker

Fortschritts-Tracker und Rezeptbuch für Terraria 1.4.6.2, auf Deutsch und Englisch.

**[Seite öffnen](https://oez31.github.io/terraria-tracker/)**

![Rezepte im Terraria Tracker](docs/screenshot.jpg)

## Funktionen

- Route durch 10 Spielphasen mit Fundorten, Bossen und Dropchancen
- Builds für Jojo, Schwert, Schütze, Magier und Beschwörer, dazu eigene Builds
- 3603 Rezepte mit Suche, Verwendungen und Herstellungsbaum
- „Mit meinen Sachen“: zeigt, was sich aus vorhandenen Zutaten bauen lässt
- Mehrere Spielstände, Export und Import als Datei
- Läuft am PC und am Handy, ohne Konto

Der Fortschritt bleibt im Browser. Zwischen Geräten lässt er sich per Export und Import mitnehmen.

## Technik

Eine einzelne HTML-Datei ohne Framework. Im Gastmodus werden keine externen Dienste nachgeladen. Optionale Synchronisierung siehe [Einrichtung](CLOUD.md). `src/` enthält JavaScript, CSS und die Python-Skripte, die `index.html` erzeugen. Die aus dem Spiel gelesenen Rohdaten und Bilder liegen nicht im Repository, deshalb lässt sich die Seite daraus allein nicht neu bauen.

## Mit KI erstellt

Code, Gestaltung und Texte wurden größtenteils mit KI erstellt: Claude (Anthropic), eine frühere Fassung mit ChatGPT (OpenAI). Idee, Vorgaben und Auswahl stammen vom Autor.

## Rechtliches

Inoffizielles, nicht kommerzielles Fanprojekt zur Unterhaltung, nicht mit Re-Logic verbunden und ohne Gewähr. Terraria und alle Spielinhalte gehören Re-Logic, siehe [NOTICE.md](NOTICE.md).

**Kein Open Source.** Alle Rechte am eigenen Code und den eigenen Texten vorbehalten, siehe [LICENSE](LICENSE).

---

**English:** Unofficial, non-commercial Terraria progress tracker and recipe book, made largely with AI and for entertainment only. Not affiliated with Re-Logic. Source is visible for portfolio purposes; this is not open source. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
