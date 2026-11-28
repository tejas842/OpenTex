# OpenTex

Minimal, AMOLED Black (`#000000`), mobile-first **Class 10 Maharashtra State Board (SSC)** study material website powered by static HTML, CSS, JavaScript, and JSON.

## How to Add PDFs
1. Upload your PDF directly into the matching subject folder — for example:
   - `english/1.5_Workshop.pdf` → accessible & shareable at `https://opentex.vercel.app/english/1.5_Workshop.pdf`
   - `marathi/1_Swadhyay.pdf` → `https://opentex.vercel.app/marathi/1_Swadhyay.pdf`
   - `science1/1_Notes.pdf` → `https://opentex.vercel.app/science1/1_Notes.pdf`
2. All official Std. 10 SSC chapter names and expected PDF paths are already pre-filled inside `data/*.json`. If you use a different filename, just update the `"url"` field in the corresponding JSON file.

## How to Add YouTube Videos (Math-I, Math-II, Science-I, Science-II)
Open `data/math1.json`, `data/math2.json`, `data/science1.json`, or `data/science2.json` and paste either the 11-character YouTube video ID (e.g. `"abc123XYZ00"`) or the full YouTube URL into `"youtubeId"`.

## Deploy to Vercel
Upload the extracted files (so `index.html` is at the repository root) to GitHub and import into Vercel (Framework Preset: **Other**, no build command required). `vercel.json` automatically enables clean URLs (`/english/`, `/marathi/`, etc.) and PDF inline preview headers.
