# 🚨 LÖSUNG FÜR DEINE PROBLEME

## 1. Fehler "404: NOT_FOUND" beheben
Dieser Fehler bedeutet, dass Vercel den Startpunkt (`index.html`) nicht findet. Das liegt meist an den "Build Settings".

**So behebst du es in Vercel:**
1.  Gehe in dein Projekt auf Vercel.
2.  Klicke oben auf den Reiter **"Settings"**.
3.  Gehe links auf **"General"**.
4.  Scrolle zu **"Build & Development Settings"**.
5.  Bei **"Output Directory"**:
    *   Klicke auf "Override".
    *   Schreibe in das Feld: `dist`
6.  Klicke auf **"Save"**.

## 2. "Wo kann ich den Code (Passwort) festlegen?"
Das Passwort legst du **nicht** im Quellcode fest (das wäre unsicher), sondern in den Vercel-Einstellungen.

1.  Gehe in Vercel auf **"Settings"** -> **"Environment Variables"**.
2.  Füge eine neue Variable hinzu:
    *   **Key:** `ACCESS_PASSWORD`
    *   **Value:** `DeinGeheimesPasswort` (z.B. `Start123!`)
3.  Klicke auf **"Add"**.

## 3. "Wie bekomme ich die neue Version online?"

### Option A: Der einfache Weg (Empfohlen für dich)
Da du kein Programmierer-Setup hast, ist das der schnellste Weg:

1.  Gehe zu deinem Repository auf **GitHub.com**.
2.  Klicke oben rechts auf **"Add file"** -> **"Upload files"**.
3.  Ziehe **alle Dateien** aus deinem Ordner auf dem Computer noch einmal in das Fenster (besonders wichtig: `vercel.json` und `App.tsx`).
4.  Schreibe unten bei "Commit changes" kurz: "Update Vercel Config".
5.  Klicke auf den grünen Button **"Commit changes"**.
    *   *Vercel bemerkt das automatisch und aktualisiert deine Seite in ca. 1-2 Minuten.*

### Option B: Der Profi-Weg (Mit Git)
Wenn du Git nutzen möchtest (Methode A aus der vorherigen Nachricht):

1.  **Download:** Lade Git hier herunter: [https://git-scm.com/downloads](https://git-scm.com/downloads)
2.  **Installation:** Installiere es (einfach immer auf "Next" klicken).
3.  **Nutzung:**
    *   Öffne dein Terminal (oder PowerShell auf Windows).
    *   Gehe in deinen Ordner.
    *   Tippe: `git add .`
    *   Tippe: `git commit -m "Update"`
    *   Tippe: `git push`

*Meine Empfehlung: Nutze Option A (Upload auf der Website), das spart dir die Installation und Einrichtung von Git.*

---

### Letzter Schritt: Redeploy (Wichtig!)
Nachdem du die Einstellungen (Punkt 1 & 2) geändert hast, musst du einmal manuell neu starten, falls der automatische Push nicht reicht:

1.  Gehe in Vercel auf den Reiter **"Deployments"**.
2.  Klicke auf die drei Punkte `...` neben dem obersten Eintrag.
3.  Wähle **"Redeploy"**.
4.  Warte bis es grün ist. Dann ist der 404-Fehler weg und der Login ist da.

---

# AutoScrape AI - Web Design Lead Hunter

Eine KI-gestützte Anwendung zur automatisierten Lead-Generierung für Webdesign-Agenturen.

## 📂 Checkliste für den Upload

Stelle sicher, dass diese Dateien in deinem Repository liegen:

*   [ ] `vercel.json` (NEU! Wichtig für den 404 Fix)
*   [ ] `package.json`
*   [ ] `tsconfig.json`
*   [ ] `vite.config.ts`
*   [ ] `index.html`
*   [ ] `App.tsx`
*   [ ] `types.ts`
*   [ ] `constants.ts`
*   [ ] `metadata.json`
*   [ ] `.gitignore`
*   [ ] Ordner `components/`
*   [ ] Ordner `services/`
