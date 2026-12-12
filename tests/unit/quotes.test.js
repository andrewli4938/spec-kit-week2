import assert from "node:assert/strict";
import { test } from "node:test";

import { quotes } from "../../src/quotes.js";

test("the collection has at least 20 quotes", () => {
  assert.ok(quotes.length >= 20, `found only ${quotes.length}`);
});

test("every quote has a non-blank id, text, and author", () => {
  for (const quote of quotes) {
    for (const field of ["id", "text", "author"]) {
      assert.equal(typeof quote[field], "string", `${quote.id}: ${field}`);
      assert.notEqual(quote[field].trim(), "", `${quote.id}: ${field}`);
    }
  }
});

test("quote ids are unique", () => {
  const ids = quotes.map((quote) => quote.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('a quote with no known author is attributed to "Unknown"', () => {
  assert.ok(quotes.some((quote) => quote.author === "Unknown"));
});
