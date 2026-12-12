import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { JSDOM } from "jsdom";

import { startApp } from "../../src/app.js";
import { createFakeStorage } from "../fake-storage.js";

const html = readFileSync(
  new URL("../../src/index.html", import.meta.url),
  "utf8",
);

const quotes = [
  { id: "a", text: "Alpha text", author: "Ann" },
  { id: "b", text: "Beta text", author: "Unknown" },
  { id: "c", text: "<b>Gamma</b> text", author: "Cy" },
];

/** Opens the real page with test quotes; `random` defaults to always showing the first quote. */
function openPage({ random = () => 0, storage = createFakeStorage() } = {}) {
  const { document } = new JSDOM(html).window;
  startApp({ document, quotes, random, getStorage: () => storage });
  return {
    document,
    texts: () =>
      [...document.querySelectorAll("#quote-text")].map((el) => el.textContent),
    author: () => document.querySelector("#quote-author").textContent,
    newQuote: () => document.querySelector("#new-quote").click(),
    toggle: () => document.querySelector("#favorite").click(),
    pressed: () =>
      document.querySelector("#favorite").getAttribute("aria-pressed"),
    summary: () =>
      document.querySelector("#favorites summary").textContent.trim(),
    listed: () =>
      [...document.querySelectorAll("#favorites-list li")].map((item) => [
        item.querySelector(".favorite-text").textContent,
        item.querySelector(".favorite-author").textContent,
      ]),
    removeButtons: () => [
      ...document.querySelectorAll("#favorites-list button"),
    ],
    emptyHidden: () => document.querySelector("#favorites-empty").hidden,
    notice: () => document.querySelector('[role="status"]').textContent,
  };
}

test("opening the page shows exactly one quote and its author", () => {
  const page = openPage();
  assert.deepEqual(page.texts(), ["Alpha text"]);
  assert.equal(page.author(), "Ann");
});

test("the first quote depends on the random source", () => {
  assert.deepEqual(openPage({ random: () => 0.5 }).texts(), ["Beta text"]);
});

test('a quote with no known author shows "Unknown"', () => {
  assert.equal(openPage({ random: () => 0.5 }).author(), "Unknown");
});

test("markup in a quote is shown as plain text", () => {
  const page = openPage({ random: () => 0.9 });
  assert.deepEqual(page.texts(), ["<b>Gamma</b> text"]);
  assert.equal(page.document.querySelector("#quote-text b"), null);
});

test("the quote is announced to assistive technology when it changes", () => {
  const { document } = openPage();
  assert.ok(
    document.querySelector("#quote-text").closest('[aria-live="polite"]'),
  );
});

test('100 presses of "New quote" never repeat a quote back to back', () => {
  const page = openPage({ random: Math.random });
  const button = page.document.querySelector("#new-quote");
  assert.equal(button.textContent.trim(), "New quote");

  let previous = page.texts()[0];
  for (let press = 0; press < 100; press += 1) {
    button.click();
    const shown = page.texts();
    assert.equal(shown.length, 1);
    assert.notEqual(shown[0], previous);
    previous = shown[0];
  }
});

test('"New quote" updates the author and keeps focus', () => {
  const page = openPage();
  const button = page.document.querySelector("#new-quote");
  button.focus();
  button.click();
  assert.deepEqual(page.texts(), ["Beta text"]);
  assert.equal(page.author(), "Unknown");
  assert.equal(page.document.activeElement, button);
});

/** Opens the page with Alpha, Beta, and Gamma already favorited, in that order. */
const openPageWithAllFavorites = () =>
  openPage({
    storage: createFakeStorage({
      "quote-of-the-day:favorites": '["a","b","c"]',
    }),
  });

test("the favorite button marks and unmarks the quote", () => {
  const page = openPage();
  assert.equal(
    page.document.querySelector("#favorite").textContent.trim(),
    "Favorite",
  );
  assert.equal(page.pressed(), "false");
  page.toggle();
  assert.equal(page.pressed(), "true");
  page.toggle();
  assert.equal(page.pressed(), "false");
  assert.deepEqual(page.listed(), []);
});

test("the favorite button matches each quote as it appears", () => {
  const page = openPage();
  page.toggle();
  page.newQuote();
  assert.equal(page.pressed(), "false");
  page.newQuote();
  assert.deepEqual(page.texts(), ["Alpha text"]);
  assert.equal(page.pressed(), "true");
});

test("favorites and removals survive a reload", () => {
  const storage = createFakeStorage();
  const first = openPage({ storage });
  first.toggle();
  first.newQuote();
  first.toggle();

  const second = openPage({ storage });
  assert.equal(second.pressed(), "true");
  assert.equal(second.summary(), "Favorites (2)");
  second.removeButtons()[0].click();

  const third = openPage({ storage });
  assert.equal(third.pressed(), "false");
  assert.deepEqual(third.listed(), [["Beta text", "Unknown"]]);
});

test("the list shows every favorite, oldest first, as plain text", () => {
  const page = openPageWithAllFavorites();
  assert.deepEqual(page.listed(), [
    ["Alpha text", "Ann"],
    ["Beta text", "Unknown"],
    ["<b>Gamma</b> text", "Cy"],
  ]);
  assert.equal(page.emptyHidden(), true);
  assert.equal(
    page.removeButtons()[1].getAttribute("aria-label"),
    "Remove from favorites: Beta text",
  );
});

test("removing the displayed quote from the list updates everything", () => {
  const page = openPageWithAllFavorites();
  page.removeButtons()[0].click();
  assert.equal(page.pressed(), "false");
  assert.equal(page.summary(), "Favorites (2)");
  assert.equal(page.listed().length, 2);
});

test("focus moves to the next entry, then the previous one, then the summary", () => {
  const page = openPageWithAllFavorites();
  const focusedLabel = () =>
    page.document.activeElement.getAttribute("aria-label");

  page.removeButtons()[1].click();
  assert.equal(focusedLabel(), "Remove from favorites: <b>Gamma</b> text");
  page.removeButtons()[1].click();
  assert.equal(focusedLabel(), "Remove from favorites: Alpha text");
  page.removeButtons()[0].click();
  assert.equal(page.document.activeElement.tagName, "SUMMARY");
});

test("an empty list explains how to add a favorite", () => {
  const page = openPage();
  assert.equal(page.summary(), "Favorites (0)");
  assert.equal(page.emptyHidden(), false);
  assert.match(
    page.document.querySelector("#favorites-empty").textContent,
    /Favorite/,
  );
});

test("rapid presses leave one quote and an accurate favorite state", () => {
  const page = openPage();
  for (let press = 0; press < 51; press += 1) page.toggle();
  assert.equal(page.pressed(), "true");
  assert.equal(page.listed().length, 1);
});

test("no storage notice is shown while favorites can be saved", () => {
  const page = openPage();
  page.toggle();
  assert.equal(page.notice(), "");
});

test("blocked storage shows a notice at load and the page still works", () => {
  const page = openPage({ storage: null });
  assert.match(page.notice(), /can't be saved/);
  page.toggle();
  assert.equal(page.pressed(), "true");
  page.newQuote();
  assert.deepEqual(page.texts(), ["Beta text"]);
});

test("a failed write shows the notice", () => {
  const storage = createFakeStorage();
  const page = openPage({ storage });
  storage.failWrites = true;
  page.toggle();
  assert.match(page.notice(), /can't be saved/);
  assert.equal(page.pressed(), "true");
});
