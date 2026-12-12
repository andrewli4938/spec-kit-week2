# Quote of the Day

A static page that shows a random quote each time you open it, and a different one each time you
press "New quote". It is plain HTML, CSS, and JavaScript, with no backend and no runtime
dependencies.

## Run it

You need Node.js 24, npm, and Python 3 (used only as a local file server).

```bash
npm ci
npm start
```

Then open <http://localhost:8000>. Opening `src/index.html` directly from disk does not work,
because browsers block JavaScript modules on pages loaded that way.

## Favorites

Press "Favorite" to keep a quote. Favorites are stored in the browser's `localStorage`, so they
survive reloads and restarts but stay in that one browser. If the browser blocks storage, they last
until the page is reloaded and the page shows a notice.

The saved list refers to quotes by `id`. When editing `src/quotes.js`, never change or reuse an
existing `id`.

## Check it

```bash
npm test         # Tests, with a minimum of 80% line coverage
npm run check    # Lint, format check, and tests; CI runs the same command
npm run format   # Fix formatting
```

## Deploy it

Upload the contents of `src/` to any static web host. There is no build step.
