# Spec Kit Week 2 Constitution

## Core Principles

### I. Code Quality & Readability

Code is written to be read by humans first and executed by machines second.

- All code MUST pass the project's configured linter and formatter with zero errors before
  merge; warnings MUST NOT be suppressed without an inline justification.
- Names (variables, functions, types, files) MUST describe intent; single-letter names are
  permitted only for conventional loop indices or well-known math notation.
- Functions MUST do one thing. A function exceeding ~50 lines or 3 levels of nesting MUST be
  refactored or carry a written justification in review.
- Dead code, commented-out code, and unused imports/dependencies MUST NOT be merged.
- Errors MUST be handled explicitly: no silently swallowed exceptions; failures surface with
  actionable messages.

**Rationale**: Readable code reduces defect rates and onboarding time, and makes every other
principle (testing, refactoring, review) cheaper to uphold.

### II. Test-First Development (NON-NEGOTIABLE)

Behavior is specified by tests before it is implemented.

- For every new feature or bug fix, a failing test that captures the expected behavior MUST
  be written before the production code that makes it pass.
- The Red → Green → Refactor cycle MUST be followed: observe the test fail, make it pass with
  the simplest change, then refactor with tests green.
- Every bug fix MUST include a regression test that fails without the fix.
- Code MUST NOT be merged while any test in the suite is failing, skipped without a linked
  issue, or marked flaky without an owner.

**Rationale**: Writing tests first forces clear requirements, guarantees testable design, and
ensures the suite actually detects the behavior it claims to cover.

### III. Meaningful Test Coverage

Tests exist to give confidence in behavior, not to hit a number.

- Every public interface (module API, CLI command, HTTP endpoint, or equivalent) MUST have
  unit tests for its success path, its documented error paths, and relevant boundary values.
- Interactions between components, external services, and persisted data MUST be covered by
  integration or contract tests.
- Line coverage for new or changed code MUST be at least 80%; coverage of the overall project
  MUST NOT decrease with a change.
- Tests MUST be deterministic, isolated (no shared mutable state or ordering dependence), and
  fast enough that the unit suite runs locally in under a few minutes.
- Tests MUST assert on observable behavior rather than implementation details, so that a
  refactor that preserves behavior does not break them.

**Rationale**: Coverage targets catch neglected areas; behavioral, deterministic tests keep the
suite trustworthy and cheap to maintain.

### IV. Maintainability & Simplicity

The simplest design that satisfies current, specified requirements wins.

- YAGNI: speculative abstractions, configuration options, or extension points for unspecified
  future needs MUST NOT be added.
- Modules MUST have a single, clearly stated responsibility and communicate through explicit
  interfaces; circular dependencies are prohibited.
- Duplication MUST be removed once the same logic appears a third time (rule of three), and
  not earlier at the cost of clarity.
- New third-party dependencies MUST be justified in the plan or PR (purpose, maintenance
  status, license, and why existing code or the standard library is insufficient).
- Any deviation from these rules MUST be recorded in the plan's Complexity Tracking section
  with the simpler alternative that was rejected and why.

**Rationale**: Every abstraction and dependency is a long-term cost. Keeping the system small
and modular keeps it changeable.

### V. Consistency & Documentation

A contributor unfamiliar with a module can understand and safely change it.

- Code MUST follow the established conventions of the codebase (structure, naming, error
  handling, logging) over personal preference; changing a convention requires updating it
  project-wide or documenting the migration.
- Every public interface MUST document its purpose, inputs, outputs, and error behavior.
- Comments MUST explain *why* (intent, constraints, trade-offs), not restate *what* the code
  does.
- The README and quickstart MUST be updated in the same change that alters setup, usage, or
  public behavior.

**Rationale**: Consistency lowers cognitive load; current documentation prevents knowledge from
living only in individual contributors' heads.

## Quality Standards

- **Static analysis**: A linter, formatter, and (where the language supports it) a type checker
  MUST be configured in the repository and run identically locally and in CI.
- **Type safety**: Where the language supports static types, public interfaces MUST be fully
  typed; escape hatches (e.g., `any`, unchecked casts) require an inline justification.
- **Automated checks**: Lint, format, type check, and the full test suite with coverage report
  MUST run automatically on every proposed change.
- **Reproducibility**: Dependencies MUST be pinned via a lockfile; builds and tests MUST be
  reproducible from a clean checkout using documented commands.
- **Security hygiene**: Secrets MUST NOT be committed; inputs crossing a trust boundary MUST be
  validated.

## Development Workflow & Quality Gates

- **Spec-driven flow**: Work proceeds through specification → plan → tasks → implementation.
  Each plan MUST include a Constitution Check that confirms compliance or records justified
  deviations.
- **Small changes**: Changes SHOULD be small and focused on a single concern so they can be
  reviewed thoroughly; unrelated refactors belong in separate changes.
- **Code review**: Every change MUST be reviewed before merge. Reviewers MUST verify that tests
  were written first and meaningfully cover the change, that quality gates pass, and that the
  principles above are upheld.
- **Merge gates** (all MUST pass):
  1. Linter, formatter, and type checker report zero errors.
  2. All tests pass; none are newly skipped.
  3. Coverage thresholds from Principle III are met.
  4. Documentation is updated per Principle V.
  5. Any complexity deviations are justified per Principle IV.
- **Refactoring**: Refactors MUST be behavior-preserving and performed with a green test suite
  before and after.

## Governance

This constitution supersedes all other development practices and guidelines for this project.
Where a conflict exists, the constitution prevails.

- **Amendments**: Proposed by a documented change to this file stating the motivation and
  impact. Amendments take effect once reviewed and merged, and MUST include a migration plan
  for any existing code that becomes non-compliant.
- **Versioning**: The constitution follows semantic versioning:
  - MAJOR: Removal or backward-incompatible redefinition of a principle or governance rule.
  - MINOR: A new principle or section, or materially expanded guidance.
  - PATCH: Clarifications, wording, and typo fixes with no semantic change.
- **Compliance review**: Every plan's Constitution Check and every code review MUST verify
  compliance. Unjustified violations block merge. Compliance with the constitution as a whole
  SHOULD be reassessed at the start of each new feature cycle.
- **Exceptions**: Any exception to a MUST rule requires a written justification in the plan or
  PR, approval in review, and a follow-up issue if the exception is temporary.

**Version**: 1.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
