# Birds Scorecard

A Progressive Web App (PWA) score sheet for bird-themed board games. Tracks
up to 6 players, supports all expansions, and calculates final scores with
tiebreaker notes.

**Live site:** enable GitHub Pages on this repo and it'll be served from
`https://<your-username>.github.io/birds-scorecard/`.

## Features

- Installable on iOS, Android, and desktop via the browser's "Add to Home
  Screen" / "Install" prompt
- Fully offline after first load (service worker caches the app shell and
  Google Fonts)
- Custom cardinal icon and birds-pattern splash
- Keyboard-friendly number inputs with live running totals
- Expansion toggles: European, Oceania, Asia, Americas

## Layout

```
index.html          App (single file — HTML + CSS + JS)
manifest.json       PWA manifest
sw.js               Service worker (cache-first, versioned)
icons/              App icons (48 → 512, maskable, favicons)
images/             Birds pattern watermark and splash
.nojekyll           Tells GitHub Pages to serve files as-is
```

## Deploying

Any static host will work — GitHub Pages, Netlify, Cloudflare Pages,
Vercel. For GitHub Pages:

1. Push this directory to a GitHub repo.
2. Repo → **Settings** → **Pages** → **Build and deployment** → **Deploy
   from a branch** → select `main` and `/ (root)`.
3. Wait a minute for the first build, then open the URL Pages gives you.

## Updating

Bump `CACHE_VERSION` in `sw.js` whenever you change assets. Users' browsers
will swap to the new cache on next load.

## Licence

Game mechanics and names are property of their respective owners. This
scoring utility is an independent fan project.
