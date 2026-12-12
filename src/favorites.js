const STORAGE_KEY = "quote-of-the-day:favorites";

/** Returns the known ids in a saved value, without duplicates, ignoring anything unreadable. */
function parseFavorites(saved, known) {
  let value;
  try {
    value = JSON.parse(saved);
  } catch {
    // Damaged data is treated as having no favorites; the next change replaces it.
    return [];
  }
  return Array.isArray(value)
    ? [...new Set(value)].filter((id) => known.has(id))
    : [];
}

/**
 * Creates the store of favorite quote ids. Storage problems never throw: the store switches to
 * memory for the rest of the visit, and `isPersistent()` reports it.
 *
 * @param {() => Storage} getStorage Returns the storage to use. It is a function because reading
 *   `window.localStorage` can itself throw when the browser blocks it.
 * @param {string[]} knownIds The ids of every quote in the collection.
 */
export function createFavoritesStore(getStorage, knownIds) {
  const known = new Set(knownIds);
  let ids = [];
  let persistent = true;

  function load() {
    if (!persistent) return;
    try {
      ids = parseFavorites(getStorage().getItem(STORAGE_KEY), known);
    } catch {
      persistent = false;
    }
  }

  function save() {
    if (!persistent) return;
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      persistent = false;
    }
  }

  load();

  return {
    /** Returns a copy of the favorite ids, oldest first. */
    list: () => [...ids],

    /** Returns whether the id is a favorite. */
    has: (id) => ids.includes(id),

    /** Returns false once storage has failed and favorites are only in memory. */
    isPersistent: () => persistent,

    /** Adds a known id that is not already a favorite. */
    add(id) {
      load(); // Another tab may have changed the saved list.
      if (!known.has(id) || ids.includes(id)) return;
      ids.push(id);
      save();
    },

    /** Removes the id if it is a favorite. */
    remove(id) {
      load(); // Another tab may have changed the saved list.
      if (!ids.includes(id)) return;
      ids = ids.filter((favorite) => favorite !== id);
      save();
    },
  };
}
