# UI Contract: Quote of the Day

## Page elements

Tests find controls by role and name where practical.

| Element | Role and name | Behavior |
|---------|---------------|----------|
| Quote | Polite live region | Shows the text and author of exactly one quote |
| New quote | Button, "New quote" | Replaces the quote with a different one |
| Favorite | Toggle button, "Favorite" | `aria-pressed` is `true` when the quote is a favorite; the state is also visible without relying on color alone |
| Favorites list | `<details>`, summary "Favorites (N)" | Lists every favorite's text and author, oldest first |
| Remove | Button, "Remove from favorites: {quote text}" | Removes that entry |
| Empty state | Text inside the list | Explains how to add a favorite; shown only when N is 0 |
| Storage notice | Status region | "Favorites can't be saved in this browser, so they may be lost when you reload." Shown only when the store is memory-only |

**Rules**

- The toggle, count, and list always agree, including when the displayed quote is removed through
  the list.
- "New quote" keeps focus on its button. Focus after a removal follows
  [research.md section 7](../research.md#7-accessibility).
- Quote text is inserted as text, never as HTML.

## Modules

### `src/quotes.js`

`quotes`: the array of Quotes described in the [data model](../data-model.md).

### `src/random-quote.js`

`pickRandomQuote(quotes, currentId, random = Math.random)` returns a Quote.

- Never returns the quote whose id is `currentId`; omit `currentId` on first load.
- `random` returns a number from 0 up to but not including 1.
- Throws an `Error` if no quote is available to choose.

### `src/favorites.js`

`createFavoritesStore(getStorage, knownIds)` returns a store. `getStorage` is a function so that a
browser that throws on access to `localStorage` is handled inside the store.

| Member | Result |
|--------|--------|
| `list()` | Copy of the favorite ids, oldest first |
| `has(id)` | Whether the id is a favorite |
| `add(id)` | Adds the id if known and absent |
| `remove(id)` | Removes the id if present |
| `isPersistent()` | `false` once a storage access has failed |

No member throws because of storage. While persistent, `add` and `remove` re-read storage first.

### `src/app.js`

`startApp({ document, quotes, getStorage, random })` shows the first quote and connects the
controls. It expects the markup in `src/index.html`.

## Storage

The key and format are defined in the [data model](../data-model.md#favorite). Changing either
breaks visitors' saved favorites and requires a migration.
