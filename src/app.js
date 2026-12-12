import { createFavoritesStore } from "./favorites.js";
import { pickRandomQuote } from "./random-quote.js";

const STORAGE_NOTICE =
  "Favorites can't be saved in this browser, so they may be lost when you reload.";

/** Builds one entry of the favorites list. */
function createFavoriteItem(document, quote, onRemove) {
  const text = document.createElement("p");
  text.className = "favorite-text";
  text.textContent = quote.text;

  const author = document.createElement("p");
  author.className = "favorite-author";
  author.textContent = quote.author;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Remove";
  removeButton.setAttribute(
    "aria-label",
    `Remove from favorites: ${quote.text}`,
  );
  removeButton.addEventListener("click", () => onRemove(quote.id));

  const item = document.createElement("li");
  item.append(text, author, removeButton);
  return item;
}

/** Controls the favorites section. `onRemove` receives the id of the quote to remove. */
function createFavoritesPanel(document, onRemove) {
  const summary = document.querySelector("#favorites summary");
  const count = document.querySelector("#favorites-count");
  const emptyMessage = document.querySelector("#favorites-empty");
  const list = document.querySelector("#favorites-list");

  return {
    /** Shows the given quotes, replacing any shown before. */
    render(quotes) {
      count.textContent = quotes.length;
      emptyMessage.hidden = quotes.length > 0;
      list.replaceChildren(
        ...quotes.map((quote) => createFavoriteItem(document, quote, onRemove)),
      );
    },

    /** Focuses the entry at a position, or else the last entry, or else the summary. */
    focusNear(position) {
      const buttons = list.querySelectorAll("button");
      (buttons[position] ?? buttons[buttons.length - 1] ?? summary).focus();
    },
  };
}

/**
 * Shows the first quote and connects the controls. Expects the markup in index.html.
 *
 * @param {object} options
 * @param {Document} options.document The page to run in.
 * @param {{ id: string, text: string, author: string }[]} options.quotes The quote collection.
 * @param {() => Storage} options.getStorage Returns the storage that keeps favorites.
 * @param {() => number} [options.random] Returns a number from 0 up to but not including 1.
 */
export function startApp({ document, quotes, getStorage, random }) {
  const quoteText = document.querySelector("#quote-text");
  const quoteAuthor = document.querySelector("#quote-author");
  const favoriteButton = document.querySelector("#favorite");
  const storageNotice = document.querySelector("#storage-notice");

  const quotesById = new Map(quotes.map((quote) => [quote.id, quote]));
  const favorites = createFavoritesStore(getStorage, [...quotesById.keys()]);
  const favoritesPanel = createFavoritesPanel(document, removeFromList);
  let currentQuote;

  function showNewQuote() {
    currentQuote = pickRandomQuote(quotes, currentQuote?.id, random);
    quoteText.textContent = currentQuote.text;
    quoteAuthor.textContent = currentQuote.author;
    renderFavoriteButton();
  }

  function renderFavoriteButton() {
    const isFavorite = favorites.has(currentQuote.id);
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  }

  function renderFavorites() {
    favoritesPanel.render(favorites.list().map((id) => quotesById.get(id)));
    storageNotice.textContent = favorites.isPersistent() ? "" : STORAGE_NOTICE;
    renderFavoriteButton();
  }

  function toggleFavorite() {
    const { id } = currentQuote;
    if (favorites.has(id)) favorites.remove(id);
    else favorites.add(id);
    renderFavorites();
  }

  function removeFromList(id) {
    const position = favorites.list().indexOf(id);
    favorites.remove(id);
    renderFavorites();
    // The pressed button is gone, so keep keyboard users near where they were.
    favoritesPanel.focusNear(position);
  }

  document.querySelector("#new-quote").addEventListener("click", showNewQuote);
  favoriteButton.addEventListener("click", toggleFavorite);
  showNewQuote();
  renderFavorites();
}
