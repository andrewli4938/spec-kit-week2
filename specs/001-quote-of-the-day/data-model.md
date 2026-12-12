# Data Model: Quote of the Day

## Quote

Fixed data shipped in `src/quotes.js`.

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | Required, unique, never reused or changed once released |
| `text` | string | Required, not blank |
| `author` | string | Required, not blank; `"Unknown"` when there is no known author |

The collection holds at least 20 quotes (FR-001). A unit test checks every rule except id stability,
which is a review concern.

## Favorite

A quote id saved by the visitor. It has no other fields.

- **Storage key**: `quote-of-the-day:favorites`
- **Value**: JSON array of quote ids, in the order they were added, for example `["q03","q17"]`
- **Relationship**: each id refers to one Quote; a Quote is favorited at most once

### Validation on read

| Stored value | Result |
|--------------|--------|
| Missing | Empty list |
| Invalid JSON, or not an array | Empty list, no notice |
| Entry that is not a known quote id | Entry ignored |
| Duplicate id | First occurrence kept |
| Storage access throws | In-memory list, notice shown |

Reading never writes. Ignored entries disappear from storage at the next successful change.

### State transitions

| From | Action | To |
|------|--------|----|
| Not favorited | Add | Favorited, appended to the list |
| Favorited | Add | Unchanged |
| Favorited | Remove | Not favorited |
| Not favorited | Remove | Unchanged |

### Persistence state

The store starts **persistent** and becomes **memory-only** on the first storage access failure. It
stays memory-only until the page is reloaded.

## Page state

Only the currently displayed Quote is held in memory. It is not saved, so each load picks again.
