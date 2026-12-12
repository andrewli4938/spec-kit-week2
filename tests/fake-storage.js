/**
 * An in-memory stand-in for localStorage. Set `failReads` or `failWrites` to make access throw.
 *
 * @param {Record<string, string>} [initial] Starting contents.
 */
export function createFakeStorage(initial = {}) {
  const items = new Map(Object.entries(initial));
  return {
    failReads: false,
    failWrites: false,
    getItem(key) {
      if (this.failReads) throw new Error("Reading is blocked");
      return items.get(key) ?? null;
    },
    setItem(key, value) {
      if (this.failWrites) throw new Error("Writing is blocked");
      items.set(key, value);
    },
  };
}
