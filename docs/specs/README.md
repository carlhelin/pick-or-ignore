# Pick or Ignore specification set

**Status:** Active  
**Version:** 1.0.0  
**Last updated:** 2026-11-25  
**Owner:** Curious Learning

These four living documents are the source of truth for Pick or Ignore.

## Reference chain

| File | Answers | Stability |
|---|---|---|
| [`PRD.md`](./PRD.md) | Product intent, users, scope, and outcomes | Stable |
| [`DEVSPEC.md`](./DEVSPEC.md) | Runtime behavior, data contract, state, and constraints | Active |
| [`UISPEC.md`](./UISPEC.md) | Visible interface and interaction states | Active |
| [`TESTSPEC.md`](./TESTSPEC.md) | Verification and requirement coverage | Active |

Information flows `PRD → DEVSPEC → UISPEC → TESTSPEC`. Update downstream
documents when an upstream requirement changes. DEVSPEC is authoritative for
behavioral constants.

Every specification uses stable requirement IDs, semantic versions, a
last-updated field, and a descending changelog. Tests or implementation must not
silently replace a written requirement. Record assumptions and unresolved
decisions explicitly.

## Source material

- `Pick or Ignore Spec Brief.docx`
- The offline, file-compatible patterns used by the sibling
  `spin-the-wheels-spelling` and `word-smash` games
- The current `pick-or-ignore` implementation

## Changelog

2026-11-25 — Curious Learning — Initial specification set created.
