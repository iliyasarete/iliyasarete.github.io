# iliyasarete.github.io — Portfolio of Ilyas Arete

A single-page portfolio in pure **“ADITHYA PORTFOLIO”** style (same-to-same):
glowing dot → “!” → tumbling chrome letters spell ILYAS → letters morph
into PORTFOLIO → particles converge into the portrait hero → Intro with
scrolling stack rows → WHAT WE CAN DO service rows → FEATURED
ENGINEERING projects → BREAK IT IF YOU CAN pixel-breakout game →
LET’S BUILD INTELLIGENT contact finale.

## Run locally

No build step — plain HTML/CSS/JS.

```powershell
python -m http.server 8000
# open http://localhost:8000
```

## Make it yours (edit these)

| What | Where |
|---|---|
| Intro name / morph | `index.html` — `.intro-letter` spans + `TARGET` in `script.js` |
| Hero subtitle | `index.html` — `.hero-role` |
| Portrait photo | `assets/portrait.jpg` |
| About text | `index.html` — `#about` |
| Stack chips | `index.html` — `.stack-row-inner` spans |
| Services | `index.html` — `.service-rows` |
| Projects | `index.html` — `.project-row` entries |
| Game text (“AI THAT SHIPS”) | `script.js` — `GAME_LINES` + `FONT` bitmaps |
| Email button | `script.js` — set `CONTACT_EMAIL` |
| Intro timing | `index.html` delays in `style.css` (`.intro-*`) + morph delays in `script.js` |

## Deploy

This repo is **`iliyasarete.github.io`** under the `iliyasarete` account.
Pushing to `main` deploys automatically to **https://iliyasarete.github.io**

```powershell
git add .
git commit -m "Update portfolio"
git push
```
