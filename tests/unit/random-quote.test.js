import assert from "node:assert/strict";
import { test } from "node:test";

import { pickRandomQuote } from "../../src/random-quote.js";

const quotes = ["a", "b", "c"].map((id) => ({ id, text: id, author: id }));
const ALMOST_ONE = 1 - Number.EPSILON;

test("the lowest random value picks the first quote", () => {
  assert.equal(pickRandomQuote(quotes, undefined, () => 0).id, "a");
});

test("the highest random value picks the last quote", () => {
  assert.equal(pickRandomQuote(quotes, undefined, () => ALMOST_ONE).id, "c");
});

test("the default random source picks a quote from the collection", () => {
  assert.ok(quotes.includes(pickRandomQuote(quotes)));
});

test("an empty collection is an error", () => {
  assert.throws(() => pickRandomQuote([]), /no quote/i);
});

test("the current quote is never picked and every other quote can be", () => {
  for (const current of quotes) {
    const picked = [0, ALMOST_ONE].map((value) =>
      pickRandomQuote(quotes, current.id, () => value),
    );
    const others = quotes.filter((quote) => quote !== current);
    assert.deepEqual(picked, others);
  }
});

test("having only the current quote is an error", () => {
  assert.throws(() => pickRandomQuote([quotes[0]], "a"), /no quote/i);
});
