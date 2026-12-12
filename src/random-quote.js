/**
 * Picks a quote at random, never the one now on display.
 *
 * @param {{ id: string }[]} quotes The quotes to choose from.
 * @param {string} [currentId] The id of the quote now on display.
 * @param {() => number} [random] Returns a number from 0 up to but not including 1.
 * @returns {object} The chosen quote.
 * @throws {Error} If there is no quote to choose.
 */
export function pickRandomQuote(quotes, currentId, random = Math.random) {
  const candidates = quotes.filter((quote) => quote.id !== currentId);
  if (candidates.length === 0) {
    throw new Error("There is no quote to choose from.");
  }
  return candidates[Math.floor(random() * candidates.length)];
}
