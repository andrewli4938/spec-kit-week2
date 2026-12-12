import assert from "node:assert/strict";
import { test } from "node:test";

import { createFavoritesStore } from "../../src/favorites.js";
import { createFakeStorage } from "../fake-storage.js";

const KEY = "quote-of-the-day:favorites";
const KNOWN_IDS = ["a", "b", "c"];

const openStore = (storage) => createFavoritesStore(() => storage, KNOWN_IDS);
const storeWith = (value) => openStore(createFakeStorage({ [KEY]: value }));

test("a first visit has no favorites and is persistent", () => {
  const store = openStore(createFakeStorage());
  assert.deepEqual(store.list(), []);
  assert.equal(store.has("a"), false);
  assert.equal(store.isPersistent(), true);
});

test("favorites are saved as a JSON array in the order added", () => {
  const storage = createFakeStorage();
  const store = openStore(storage);
  store.add("b");
  store.add("a");
  assert.equal(storage.getItem(KEY), '["b","a"]');
  assert.equal(store.has("b"), true);
  assert.deepEqual(openStore(storage).list(), ["b", "a"]);
});

test("adding a favorite twice keeps one entry", () => {
  const store = openStore(createFakeStorage());
  store.add("a");
  store.add("a");
  assert.deepEqual(store.list(), ["a"]);
});

test("an unknown id cannot be added", () => {
  const store = openStore(createFakeStorage());
  store.add("nope");
  assert.deepEqual(store.list(), []);
});

test("a removal is saved, and removing an absent id changes nothing", () => {
  const storage = createFakeStorage({ [KEY]: '["a","b"]' });
  const store = openStore(storage);
  store.remove("a");
  store.remove("c");
  assert.deepEqual(store.list(), ["b"]);
  assert.deepEqual(openStore(storage).list(), ["b"]);
});

test("changing the returned list does not change the store", () => {
  const store = storeWith('["a"]');
  store.list().push("b");
  assert.deepEqual(store.list(), ["a"]);
});

for (const value of ["not json", "null", '{"a":1}', '"a"']) {
  test(`unreadable saved data is ignored without losing persistence: ${value}`, () => {
    const store = storeWith(value);
    assert.deepEqual(store.list(), []);
    assert.equal(store.isPersistent(), true);
  });
}

test("unknown, malformed, and duplicate saved entries are ignored", () => {
  assert.deepEqual(storeWith('["b","gone",7,null,"a","b"]').list(), ["b", "a"]);
});

test("reading never rewrites saved data", () => {
  const storage = createFakeStorage({ [KEY]: '["gone","a"]' });
  openStore(storage).list();
  assert.equal(storage.getItem(KEY), '["gone","a"]');
});

const blockedStorage = {
  "getStorage throws": () => {
    throw new Error("Access denied");
  },
  "storage is missing": () => null,
  "reading throws": () =>
    Object.assign(createFakeStorage(), { failReads: true }),
};

for (const [name, getStorage] of Object.entries(blockedStorage)) {
  test(`favorites work in memory when ${name}`, () => {
    const store = createFavoritesStore(getStorage, KNOWN_IDS);
    assert.equal(store.isPersistent(), false);
    store.add("a");
    store.add("b");
    store.remove("a");
    assert.deepEqual(store.list(), ["b"]);
  });
}

test("after a failed write, changes stay in memory for the rest of the visit", () => {
  const storage = createFakeStorage({ [KEY]: '["a"]' });
  const store = openStore(storage);
  storage.failWrites = true;
  store.add("b");
  assert.equal(store.isPersistent(), false);
  storage.failWrites = false;
  store.add("c");
  assert.deepEqual(store.list(), ["a", "b", "c"]);
});

test("two tabs sharing storage keep each other's changes", () => {
  const storage = createFakeStorage({ [KEY]: '["c"]' });
  const [first, second] = [openStore(storage), openStore(storage)];
  first.add("a");
  second.add("b");
  first.remove("c");
  assert.deepEqual(openStore(storage).list(), ["a", "b"]);
});
