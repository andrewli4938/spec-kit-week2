# Writeup: Quote of the Day with Spec Kit

A static page that shows a random quote, swaps it with a "New quote" button, and remembers
favorites across reloads.

## Prompts

Listed in the order I ran them.

| # | Skill | Prompt |
|---|-------|--------|
| 1 | `/speckit-constitution` | Create principles focused on code quality, testing, and maintainability. |
| 2 | `/speckit-specify` | A quote-of-the-day page: one random quote from a built-in list, a "New quote" button, and favoriting that persists across reloads. |
| 3 | `/speckit-plan` | Use plain HTML/CSS/JavaScript, no backend; persist favorites in localStorage. |
| 4 | `/speckit-tasks` | No prompt |
| 5 | `/speckit-implement` | No prompt |
| 6 | `/speckit-converge` | No prompt |
| 7 | `/speckit-implement` | No prompt (completed the tasks added by step 6) |
| 8 | `/speckit-converge` | No prompt (confirmed nothing was left) |

## Before and after: refining how favorites persist

**Before (spec).** The spec said what had to happen and left the storage method open:

> **FR-006**: Favorites MUST persist across page reloads and browser restarts on the same browser
> and device, without requiring an account or sign-in.

**Refinement (plan).** My plan prompt chose `localStorage` with no backend. Checking that choice
against the spec's edge cases led to two more decisions in `research.md`: read the saved list again
before every change, and fall back to memory if storage fails.

**After (code).** Both decisions are visible in `src/favorites.js`:

```js
add(id) {
  load(); // Another tab may have changed the saved list.
  if (!known.has(id) || ids.includes(id)) return;
  ids.push(id);
  save();
},
```

Without the `load()` call, a tab holding an old list could erase a favorite added in another tab.
The refinement also produced tests for two tabs sharing storage and for blocked storage, and a
notice on the page when favorites can't be saved.

## Convergence outcome

| Run | Result |
|-----|--------|
| First | Every requirement was met, but there were two gaps against the constitution, added as T033 and T034 |
| Second | Converged: 34 of 34 tasks done, no gaps, `tasks.md` unchanged |

- **T033 (critical):** `startApp` was 90 lines against a limit of about 50. It was split up and is
  now 49 lines, with no change in behavior.
- **T034 (low):** the dark theme was never requested. It was kept, and the reason was recorded in
  `plan.md`.

At the end, all 45 automated tests passed, and all 13 quickstart steps had passed in headless
Chrome. Other browsers, screen readers, and the usability target (SC-005) were not tested.

## What I learned

SDD felt like overhead for an app this small: the spec, plan, research, contract, and task list came
before any code, and together they are longer than the source files. It paid off in the edge cases,
because writing them down early meant blocked storage, damaged data, and multiple tabs were designed
and tested from the start. Convergence was also worth running, since it caught an oversized function
and an unrequested feature even though every task was checked off and every test passed. Next time I
would keep the spec and the convergence check for a project this size, but use a much shorter plan.
