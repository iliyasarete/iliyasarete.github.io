# iliyasarete.github.io — Portfolio of Ilyas Arete

A single-page portfolio built entirely in the **royal-pen style** (Video 2):
cream paper, blue ink, handwritten headings — and one fountain pen that
writes the hero word, then flies back to add the dots and crosses, draws
the flourish underneath, writes every heading as you scroll, and traces
the winding path through the process cards.

## Run locally

No build step — plain HTML/CSS/JS.

```powershell
python -m http.server 8000
# open http://localhost:8000
```

## Make it yours (edit these)

| What | Where |
|---|---|
| Hero word the pen writes | `index.html` — `#penWord` SVG paths (one path per letter) |
| Pen speed / ghost lifts | `script.js` — `SPEED`, lift durations in the pen step builder |
| Headings the pen writes | `index.html` — `.pen-write` blocks (`.pw-line` per line) |
| About text + photo | `index.html` `#about` · `assets/portrait.jpg` |
| Process cards + path | `index.html` `#process` · `.step1–.step4` positions in `style.css` |
| Projects | `index.html` — `.project-card` entries |
| Email button | `script.js` — set `CONTACT_EMAIL` |
| Colours / fonts | `style.css` — `:root` variables |

## Deploy (GitHub Pages — user site)

This repo is **`iliyasarete.github.io`** under the `iliyasarete` account.
Pushing to `main` deploys automatically to:

**https://iliyasarete.github.io**

```powershell
git add .
git commit -m "Update portfolio"
git push
```
