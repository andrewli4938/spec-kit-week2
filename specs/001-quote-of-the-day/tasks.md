---

description: "Task list for the Quote of the Day feature"
---

# Tasks: Quote of the Day

**Input**: Design documents from `/specs/001-quote-of-the-day/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Required. Constitution Principle II makes test-first development non-negotiable, so each
test task must be run and seen failing before the implementation tasks that follow it.

**Organization**: Tasks are grouped by user story so each story can be delivered and tested in turn.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: The user story the task belongs to (US1, US2, US3)
- All paths are relative to the repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Tooling that enforces the constitution's quality gates

- [X] T001 Create `package.json` (private, `"type": "module"`, Node 24 in `engines`) with the `start`, `test`, and `check` scripts described in `specs/001-quote-of-the-day/quickstart.md`, including the 80% line coverage threshold; limit lint and format targets to this project's own files so `.claude/`, `.specify/`, and `.github/modernize/` are not checked; create `.gitignore` covering `node_modules/` and coverage output
- [X] T002 Install the development dependencies listed in `specs/001-quote-of-the-day/plan.md`, generating `package-lock.json`
- [X] T003 [P] Create `eslint.config.js` with the recommended rules, browser globals for `src/`, and Node globals for `tests/`; lint warnings must fail the check
- [X] T004 [P] Create `.github/workflows/ci.yml` to run `npm ci` and `npm run check` on Node 24 for every push and pull request

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The quote collection that every story displays

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Write failing tests in `tests/unit/quotes.test.js` for the collection size (FR-001) and the rules for `Quote.id`, `Quote.text`, and `Quote.author`, each as defined in the Quote section of `data-model.md`
- [X] T006 Create the collection in `src/quotes.js`, with `Quote.id`, `Quote.text`, and `Quote.author` each following its definition in the Quote section of `data-model.md`; include at least one quote by "Unknown", use only public-domain text, and check every attribution against a source as required by section 8 of `research.md`

**Checkpoint**: The quote tests pass and user story work can begin

---

## Phase 3: User Story 1 - See a Random Quote (Priority: P1) 🎯 MVP

**Goal**: Opening the page shows one random quote with its author.

**Independent Test**: Open the page several times and confirm exactly one quote with an author appears each time, and that the quote varies.

### Tests for User Story 1 ⚠️

> Write these first and confirm they fail.

- [X] T007 [P] [US1] Write unit tests in `tests/unit/random-quote.test.js` for `pickRandomQuote` without a current quote: first and last candidates at the limits of an injected `random`, and an `Error` for an empty collection
- [X] T008 [P] [US1] Write integration tests in `tests/integration/app.test.js` that load the real `src/index.html` in jsdom and call `startApp`: exactly one quote and author shown, "Unknown" displayed, different `random` values giving different quotes, and quote text containing markup shown as plain text

### Implementation for User Story 1

- [X] T009 [P] [US1] Implement `pickRandomQuote` for first load in `src/random-quote.js`, with JSDoc, per `contracts/ui-contract.md`
- [X] T010 [P] [US1] Create `src/index.html` with the page language, title, viewport setting, quote live region, stylesheet link, and module script for `src/main.js`
- [X] T011 [P] [US1] Create `src/styles.css` with a layout that stays readable from 320 px to desktop width and wraps long quotes and long words
- [X] T012 [US1] Implement `startApp` in `src/app.js` to display the first quote, with JSDoc (depends on T009, T010)
- [X] T013 [US1] Create `src/main.js` to call `startApp` with the real document and quote collection (depends on T012)
- [X] T014 [US1] Create `README.md` covering the page's purpose, prerequisites, and the setup, run, and check commands, including why `index.html` cannot be opened directly from disk

**Checkpoint**: `npm run check` passes and steps 1 and 11 of `quickstart.md` work. This is the MVP.

---

## Phase 4: User Story 2 - Get a New Quote (Priority: P2)

**Goal**: "New quote" replaces the current quote with a different one.

**Independent Test**: Press "New quote" repeatedly and confirm every press shows a quote different from the one before it.

### Tests for User Story 2 ⚠️

> Write these first and confirm they fail.

- [X] T015 [P] [US2] Add unit tests to `tests/unit/random-quote.test.js` for `currentId`: never returned for any candidate position, every other quote reachable, and an `Error` when it is the only quote
- [X] T016 [P] [US2] Add integration tests to `tests/integration/app.test.js`: a "New quote" button exists, 100 consecutive presses never repeat a quote back to back (SC-003), exactly one quote remains shown, and focus stays on the button

### Implementation for User Story 2

- [X] T017 [P] [US2] Exclude `currentId` from the candidates in `src/random-quote.js`, as decided in section 2 of `research.md`
- [X] T018 [P] [US2] Add the "New quote" button to `src/index.html`
- [X] T019 [P] [US2] Style the button in `src/styles.css`, with a visible keyboard focus indicator
- [X] T020 [US2] Connect the button in `src/app.js` so each press shows a different quote (depends on T017, T018)

**Checkpoint**: `npm run check` passes and steps 2 and 12 of `quickstart.md` work

---

## Phase 5: User Story 3 - Favorite Quotes That Persist (Priority: P3)

**Goal**: Visitors can favorite quotes, see and remove them in a list, and find them again after a reload.

**Independent Test**: Favorite two quotes, reload, and confirm both are listed and marked; remove one, reload, and confirm only the other remains.

### Tests for User Story 3 ⚠️

> Write these first and confirm they fail.

- [X] T021 [P] [US3] Write unit tests in `tests/unit/favorites.test.js` for every store member in `contracts/ui-contract.md` and every row of the validation and state transition tables in the Favorite section of `data-model.md`; include `getStorage` itself throwing, a failed write that keeps the change in memory, and two stores sharing one storage without losing each other's favorites
- [X] T022 [P] [US3] Add integration tests to `tests/integration/app.test.js` for the toggle and its `aria-pressed` state, "New quote" showing the correct state for each quote, favorites surviving a new page with the same storage, list content and order, the count, removal from the list (including the displayed quote), focus after removal, the empty state, rapid repeated toggling, and the storage notice appearing both at load and after a failed write

### Implementation for User Story 3

- [X] T023 [P] [US3] Implement `createFavoritesStore` in `src/favorites.js`, with JSDoc, following the Favorite section of `data-model.md` and sections 4 and 5 of `research.md`
- [X] T024 [P] [US3] Add the favorite toggle, favorites `<details>` list, empty state, and storage notice to `src/index.html`, per `contracts/ui-contract.md`
- [X] T025 [P] [US3] Style the toggle, list, empty state, and notice in `src/styles.css`; the favorited state must not rely on color alone
- [X] T026 [US3] Connect the toggle and storage notice in `src/app.js`, and update the toggle whenever the quote changes (depends on T023, T024)
- [X] T027 [US3] Render the favorites list in `src/app.js` with its count, remove buttons, empty state, and focus handling, keeping the list and toggle in agreement (depends on T026)
- [X] T028 [US3] Pass `getStorage` from `src/main.js` as a function that reads `window.localStorage` only when called (depends on T026)
- [X] T029 [US3] Add to `README.md` how favorites are stored, that they stay in one browser, and what happens when storage is blocked

**Checkpoint**: `npm run check` passes and steps 3 to 9 of `quickstart.md` work

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across all stories

- [X] T030 Review `src/` and `tests/` against `.specify/memory/constitution.md`, removing dead code and refactoring only while tests pass
- [X] T031 Run `npm ci` and `npm run check` from a clean install using the lockfile in `package-lock.json`, and confirm no test is skipped
- [X] T032 Complete all 13 manual steps in `specs/001-quote-of-the-day/quickstart.md` in a real browser, and report any step that fails or could not be performed

---

## Dependencies & Execution Order

### Phase Dependencies

```text
Setup (T001-T004) → Foundational (T005-T006) → US1 (T007-T014) → US2 (T015-T020) → US3 (T021-T029) → Polish (T030-T032)
```

- In Setup, T002 needs T001. T003 and T004 can then run in parallel.
- **US1** depends only on the Foundational phase.
- **US2** extends the page and `pickRandomQuote` from US1.
- **US3** extends the page from US1. Only its "New quote" test in T022 needs US2.
- The stories edit the same page files, so doing them in priority order avoids conflicts.

### Within Each User Story

- Tests are written and seen failing before implementation.
- Modules and markup come before the `src/app.js` task that connects them.
- The checkpoint passes before the next story begins.

### Parallel Opportunities

| Phase | Tasks that can run together |
|-------|-----------------------------|
| Setup | T003, T004 (after T002) |
| US1 | T007, T008; then T009, T010, T011 |
| US2 | T015, T016; then T017, T018, T019 |
| US3 | T021, T022; then T023, T024, T025 |

---

## Parallel Example: User Story 3

```text
# First, both test files:
T021 in tests/unit/favorites.test.js
T022 in tests/integration/app.test.js

# After confirming they fail, the separate source files:
T023 in src/favorites.js
T024 in src/index.html
T025 in src/styles.css
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup and Foundational (T001-T006).
2. Complete User Story 1 (T007-T014).
3. Stop and validate at the checkpoint. The page is usable at this point.

### Incremental Delivery

Add User Story 2, then User Story 3, validating at each checkpoint. Each adds value without
breaking the stories before it. Finish with Polish.

---

## Notes

- Commit after each task or logical group. The project needs `git init` first.
- T004 takes effect only once the project is on GitHub.
- SC-005, the 90% usability target, needs testing with real users and has no task here.

## Phase 7: Convergence

- [X] T033 CRITICAL: Split `startApp` in `src/app.js` (90 lines, limit about 50) into smaller single-purpose functions without changing behavior, keeping all tests passing before and after per Constitution I (contradicts)
- [X] T034 Review the dark theme in `src/styles.css`, which no artifact requests, and either record its justification in the Complexity Tracking section of `specs/001-quote-of-the-day/plan.md` or remove it per Constitution IV (unrequested)
