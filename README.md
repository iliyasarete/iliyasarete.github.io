# iliyasarete.github.io — Portfolio of Ilyas Arete

A single-page portfolio built in pure **ECHO** style (same-to-same):
glowing blob intro · “EXPLORE MY PORTFOLIO” silhouette hero · starry
ABOUT ME with tilting card · spotlight beams scene · scrolling
typography journey · curved LANDING PAGES treadmill · rotating
WORKS ’26 3D ring · scroll-scrubbed stacked showcase · services ·
giant LET’S TALK finale.

## Run locally

No build step — plain HTML/CSS/JS.

```powershell
python -m http.server 8000
# open http://localhost:8000
```

## Make it yours (edit these)

| What | Where |
|---|---|
| Name in intro / hero | `index.html` — loader word, `EXPLORE MY PORTFOLIO` |
| Silhouette photo | `assets/portrait.jpg` |
| About text | `index.html` — `#about` card |
| Spotlight copy | `index.html` — `.spot-top`, `.spot-text` |
| Timeline | `index.html` — `.timeline` items |
| Projects (curve, ring, stack) | `index.html` — `.curve-card`, `.ring3d-card`, `.stack-card` + `STACK_DATA` in `script.js` |
| Services | `index.html` — `.service-list` |
| Email button | `script.js` — set `CONTACT_EMAIL` |
| Colours | `style.css` — `:root` variables |

## Deploy

This repo is **`iliyasarete.github.io`** under the `iliyasarete` account.
Pushing to `main` deploys automatically to **https://iliyasarete.github.io**

```powershell
git add .
git commit -m "Update portfolio"
git push
```
