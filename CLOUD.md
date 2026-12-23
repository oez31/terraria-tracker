# Optionale Cloud-Spielstände

Status: Web-App und Firestore im Spark-Projekt terraria-tracker-554d7 eingerichtet. GitHub OAuth und Live-Test vor Veröffentlichung prüfen. GitHub Pages bleibt unter derselben Adresse. Der Gaststand unter `terraria-yoyo-progress-v1` bleibt getrennt.

## Aktivierung

1. Eigenes Firebase-Projekt ohne Analytics und ohne kostenpflichtige Dienste anlegen, Web-App registrieren, Standard-Firestore in einer EU-Region im Produktionsmodus einrichten. Keine fremde Datenbank verwenden. In Authentication die autorisierte Domain `oez31.github.io` eintragen.
2. In Firebase Authentication GitHub als Anbieter wählen. In GitHub unter Developer settings eine OAuth App für https://oez31.github.io/terraria-tracker/ mit der exakten Callback-URL aus Firebase anlegen. Client-ID und Secret ausschließlich in Firebase Authentication eintragen. Keine Secrets ins Repo, in Chats oder ins Shared Memory.
3. Regeln aus `firestore.rules` im eigenen Projekt testen und veröffentlichen. Ohne Login und als anderes Konto müssen Lese- und Schreibversuche abgelehnt werden. Als Eigentümer Erstellen mit Revision 1, anschließende Transaktion samt History sowie Zurückweisen veralteter Revisionen testen. Nur GitHub-Konten. Jeder GitHub-Nutzer kann ein eigenes Profil anlegen. Kontingente überwachen.
4. Öffentliche Web-Konfiguration in src/cloud.js ist eingetragen. Cloud nur auf oez31.github.io aktiv. Vor Veröffentlichung in zwei getrennten Browserprofilen auf autorisierter Testdomain testen. Die lokale HTML-Datei bleibt Gastmodus. Mit den lokalen Originaldaten `python src/build.py` ausführen. Ohne Rohdaten lässt sich der unveränderte eingebettete cloud.js-Block in index.html exakt einmal durch die neue Datei ersetzen. Beide Fassungen gemeinsam committen.
5. Mit Testdaten Erstübernahme, zweiten Browser, Offline-Konflikt, Verlauf, JSON-Export, Abmelden, erneutes Anmelden und Gaststand testen. Erst danach nach main übernehmen. Zur ersten Übernahme auf dem Gerät mit Fortschritt unter Welt eine Sicherung exportieren, mit GitHub anmelden und Gerätestand hochladen. Auf weiteren Geräten Cloud-Stand laden.

## Grenzen

- Ein bestätigter Stand umfasst alle Welten, Builds und Einstellungen als JSON bis 900000 Byte. Konflikte werden als ganze Versionen entschieden. Vor Auswahl beide Stände prüfen. Der ersetzte lokale Konfliktstand kann als JSON heruntergeladen werden.
- Ein aktiver Tab pro Gerät empfohlen. Nur auf privaten Geräten anmelden. Kontokopien verbleiben lokal. Anmeldung gilt für die Browsersitzung. Nach Neuladen ohne Netz kann der Gaststand erscheinen, nach erneuter Anmeldung werden ausstehende Änderungen wieder abgeglichen. Der Tracker selbst ist keine installierbare Offline-App.
- Die letzten 20 Vorgängerversionen liegen im selben Projekt. Unabhängige JSON-Exporte bleiben nötig. Zeitangaben basieren auf der Geräteuhr, Reihenfolge auf Transaktionsrevisionen.
- `node tests/cloud.cjs` prüft die Logik mit simuliertem Transport. `python tests/cloud.py` benötigt Playwright und Chromium und simuliert das SDK. Beide ersetzen keine Prüfung mit realen Konten und Firestore-Regeln.
