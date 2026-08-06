# Running & Deploying Readverse

## 1. Prerequisites
Install **Node.js** (version 18 or newer) if you don't have it: https://nodejs.org
Check it worked:
```
node -v
npm -v
```

## 2. Run it locally
1. Unzip the project and open a terminal in the `library-app` folder.
2. Install dependencies:
   ```
   npm install
   ```
3. Start the dev server:
   ```
   npm run dev
   ```
4. Open the URL it prints (usually `http://localhost:5173`) — it should open automatically.

The first time you load the app, it imports all 285 books from the Excel file
(baked in as `src/data/seedBooks.json`) into your browser's local storage.
From then on, every add/edit/delete/issue/return is saved automatically —
just refreshing or closing the tab won't lose anything.

> Data lives in **that browser's** local storage. Clearing site data/cookies
> for the app, or opening it in a different browser, starts fresh from the
> seed data again.

## 3. Build for production
```
npm run build
```
This creates a `dist/` folder with a fully static site (HTML/CSS/JS only).
Preview the production build locally with:
```
npm run preview
```

## 4. Deploy it
Since it's a static site with no backend, any static host works. Two easy free options:

### Option A — Vercel (recommended, simplest)
1. Push this folder to a GitHub repo (or use `npx vercel` directly from the folder).
2. Go to https://vercel.com → **New Project** → import the repo.
3. Framework preset: **Vite**. Leave build command (`npm run build`) and output
   directory (`dist`) as detected. Click **Deploy**.

### Option B — Netlify
1. Go to https://app.netlify.com → **Add new site** → **Deploy manually**.
2. Run `npm run build` locally, then drag-and-drop the generated `dist/` folder
   onto the Netlify upload area.
   (Or connect the GitHub repo and set build command `npm run build`, publish
   directory `dist`.)

### Option C — GitHub Pages
1. `npm run build`
2. Push the contents of `dist/` to a `gh-pages` branch (or use the
   `gh-pages` npm package: `npm i -D gh-pages`, add a `"deploy": "gh-pages -d dist"`
   script to `package.json`, then `npm run deploy`).
3. Enable Pages for that branch in the repo settings.

## 5. Install it on your Android phone
Readverse is a **PWA (Progressive Web App)** — once it's deployed to a URL
(Step 4), you can install it on Android so it behaves like a real app: its
own icon on your home screen, opens full-screen with no browser bar, and
still opens (with your saved data) even with no signal.

1. Deploy the app first (see Option A/B/C above) — you need a live URL. A
   local `http://localhost` link only works on the same computer, not your phone.
2. On your Android phone, open that URL in **Chrome**.
3. Tap the **⋮** menu (top right) → **Add to Home screen** (Chrome may also
   show an automatic "Install app" banner/button — tap that instead if you see it).
4. Confirm the name ("Readverse") and tap **Add** / **Install**.
5. Find the Readverse icon on your home screen and open it — it launches
   like a native app, no address bar.

That's it — no Play Store listing needed for personal use. Your book data
still lives in that browser's local storage on your phone, seeded from the
same Excel import; it's separate from the data on your computer's browser
unless you enter it independently on each device.

> If you'd ever want one shared collection across your phone and computer,
> that needs a real backend/database — intentionally out of scope for V1.

## Notes on the "database"
V1 intentionally keeps things simple: your book data lives in the browser's
local storage, seeded once from the Excel import. There's no server, so
nothing to host or pay for beyond static file hosting. If a future version
needs the data shared across devices, that's the natural place to add a
small backend — out of scope for V1 by design.

## Project structure
```
library-app/
├── src/
│   ├── data/seedBooks.json      # your 285 books, imported from RV.xlsx
│   ├── utils/storage.js         # localStorage load/save logic
│   ├── utils/genreColor.js      # genre → color mapping for card accents
│   ├── context/BooksContext.jsx # all CRUD + issue/return logic, single source of truth
│   ├── components/              # UI pieces (cards, modals, sidebar, etc.)
│   └── App.jsx                  # wires state, filters and modals together
├── index.html
└── package.json
```
