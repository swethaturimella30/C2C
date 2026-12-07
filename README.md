# C2C Field Desk | Local presentation kit

## Open it in VS Code

1. Extract the ZIP. Open the **C2C-Field-Desk** folder in VS Code. You should see `start.mjs` beside this README.
2. Choose **Terminal → New Terminal**. Type `node --version`. Use Node.js 24 or newer. If your computer needs Node, the installer is at https://nodejs.org/en/download. Reopen VS Code after installing it.
3. Start a fresh practice board.

   ```sh
   node start.mjs --practice
   ```

4. Leave the terminal running and open **http://localhost:3000** in a browser. Press **Ctrl+C** in the terminal to stop the server. If port 3000 is busy, run `node start.mjs --practice --port=3001` and open http://localhost:3001.

Once Node is installed, the demo works offline. It uses the SQLite database engine included with Node. You can skip npm installation and start the server directly. A SQLite experimental warning on some Node versions is informational.

## Start with the school map

The homepage is the **School atlas**. It includes 78 mapped government schools (40 rural and 38 urban). **Show → Reported needs** selects schools with at least one flagged field in their 2025–26 UDISE+ facility report. A colored pin is a reason for a follow-up. The school can tell you what has already been repaired.

1. Open **GHPS Munnekolala**, selected on first load. Its source report counted four classrooms needing major repair. The campus photo was taken in 2012. Both dates are visible.
2. Choose **Save and assess school**. The school goes into **My shortlist**, its report checks appear, and the included CLIP model reads any available photo on your computer. A wide campus view may return “No clear visual match.”
3. Choose **Add a school photo** to upload a dated facility image. New photos are assessed automatically. The model compares the image with descriptions of window glazing, furniture, wall finishes and ceiling finishes. Review its suggestions before acting. A picture cannot establish water quality or certify a building’s safety.
4. Under **What to check**, confirm or dismiss a suggestion. Under **Add a field observation**, enter a dated note in English or Kannada. **Open school request** carries confirmed checks and field notes into the existing school request form. Review and submit it.
5. For a quick live ML demonstration, expand **Try the photo assessment** below the map and select **Analyse practice image**. The app runs the same image encoder on a separate broken-window photograph. The demonstration never writes into a school record.

### Where to show the algorithms in VS Code

| File | What it does |
| --- | --- |
| `discovery/data/schools.json` | Real school coordinates, exact UDISE identifiers, source links and dated facility indicators. The public source URLs are available on each record. |
| `discovery/assessment.mjs` | Reads the original report fields, adds classroom repair counts and checks explicit facility gaps. The same rules determine which map pins display a reported need. |
| `discovery/vision-worker.js` | Runs the quantized CLIP image encoder in the browser. It compares a photo embedding with paired text descriptions and checks neutral images as alternatives. Ambiguous results yield no visual suggestion. |
| `discovery/prompts.json` and `discovery/anchors.json` | Human-readable prompts and their precomputed text embeddings, produced with the same CLIP model family. |
| `server/discovery.mjs` | Stores shortlisted schools, field photos, notes, review decisions and local scan results in SQLite. |
| `screening/scoring.mjs` and `matching.mjs` | The earlier weighted screening and volunteer matching algorithms. Run `node demo/explain.mjs` for a short worked example. |

The ZIP includes the image model and runtime. The default regional map, archive photos and model work offline after extraction. **Street map (online)** and links to original reports require internet. The coordinates are a directory snapshot; the facility data is collected annually. Current school conditions require local verification. Two schools have bundled archive images. You can add field photos to any saved school. Credits, licenses and the pilot sampling method are in `discovery/data/credits.txt`.

**Saving work.** `node start.mjs` keeps the shortlist, photos, notes and request board in `local-data/field-desk.sqlite`. `node start.mjs --practice` starts an in-memory session; stopping it clears the practice board and atlas edits. Earlier CSV screening notes remain in the browser. The local installation opens as a demo coordinator.

## Show the volunteer workflow

Select **Request board** for intake and follow-up, or **Plan Saturday** to match the demo team.

| Time | What to do | What to say |
| --- | --- | --- |
| 0:00 | Open **School screening**. Press **Load demo** if a roster was imported previously. Select **Demo rural school A**. | “The school reports a drinking-water gap and a toilet gap. That gives 40 + 35 = 75 urgency points. Building safety is unknown and could add 25, so we see 75–100. This tells the coordinator what to check on a call or visit.” |
| 0:45 | Return to the **Request board**, then **Plan Saturday**. Enter **Campus team**, keep the suggested Saturday, set **6** volunteers and **40** maximum one-way km. Select **Kannada** and **Science**. Leave **Science kit** unchecked. Click **Find matching visits** and expand **Other open requests**. | “We know what schools asked for. Can this particular team deliver? Lake School needs a kit the team hasn’t packed.” |
| 1:30 | Select **Science kit** and click **Find matching visits** again. | “Lake School now fits. Hill School is 55 km away, beyond our 40 km limit. Market School’s exposed wiring needs a specialist. The coordinator can explain every decision.” |
| 2:00 | Under Lake School, choose **Book this visit**, enter an owner and confirm. Fill in **What was done?** and **What should the school check?** and request confirmation. Record **No, reopen this request** and enter “The kit was missing a measuring cup.” | “A delivery can look complete while the class still can’t use it. The school’s answer puts the request back on the board with its history.” |
| 2:45 | Use the language switch to select **ಕನ್ನಡ**, then return to **English**. | “The coordinator and the school can use the interface in their preferred language. Notes keep the words the person entered.” |

The screening schools and the three board requests are separate fictional examples. The bundled CSV contains 13 historical Bengaluru school identities from 2018–19 and blank facility fields. Current needs require a dated school report or field verification.

The PDFs in `docs/` describe the original screening and volunteer workflows. This README covers the newer map and photo assessment.
