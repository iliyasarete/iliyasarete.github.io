# iliyasarete.github.io — Portfolio of Ilyas Arete

A single-page portfolio built from three video references:

| Reference | What was borrowed |
|---|---|
| Dark red portfolio (`@HANDRYAN_`) | Giant outlined `PORTFOLIO` type, red name block, stats row, “Background & Philosophy”, Flagship Projects + Project Matrix, “Build Something Extraordinary” CTA |
| Royal-pen portfolio (`debbie`) | Cream paper sections, handwritten headings, animated ink scribbles, “Talk, sketch, build, launch.” process, taped photo cards |
| `ECHO.` (“I hate boring Portfolio Websites”) | Glowing intro loader with morphing blob, spotlight hero beam, rotating **WORKS ’26** ring, “no boring websites” attitude |

## Run locally

No build step — plain HTML/CSS/JS.

```powershell
python -m http.server 8000
# open http://localhost:8000
```

## Make it yours (edit these)

| What | Where |
|---|---|
| Name / role | `index.html` — search `ILYAS`, `ARETE` |
| Portrait | `assets/portrait.jpg` — hero taped polaroid card (4:5 works best) |
| Pen animation | `index.html` — `.pen-svg` stroke paths; timing/speed in `script.js` (`SPEED`, lift pauses) |
| About story | `index.html` — `#about` paragraphs |
| Stats (100% / <2s / 24/7) | `index.html` — `.hero-stats` (use `data-count` for the animation) |
| Projects | `index.html` — `.flagship`, curved carousel (`.curve-card`), 3D Works ring (`.ring3d-card`), `.project-card` (`data-cat="web\|app\|auto"` for filtering) |
| WORKS ’26 ring cards | `index.html` — `.ring-card` |
| Email button | `script.js` — set `CONTACT_EMAIL` |
| Colours / fonts | `style.css` — `:root` variables |

## Deploy (GitHub Pages — user site)

This folder is meant to be the repo **`iliyasarete.github.io`** under the
`iliyasarete` account. Once pushed to `main`, GitHub Pages serves it
automatically at:

**https://iliyasarete.github.io**

```powershell
git init -b main
git add .
git commit -m "Portfolio: Ilyas Arete"
git remote add origin https://github.com/iliyasarete/iliyasarete.github.io.git
git push -u origin main
```
