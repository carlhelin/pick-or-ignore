# Pick or Ignore test specification

**Status:** Active  
**Version:** 1.1.0  
**Last updated:** 2026-11-25  
**Owner:** Curious Learning

Tests cover requirements in `DEVSPEC.md` and `UISPEC.md`. Requirement-changing
failures update the specs before an implementation patch is approved.

## Gates

**TEST-GATE-001:** Run `pnpm test`. All Vitest files and assertions must pass.

**TEST-GATE-002:** Run `pnpm build`. TypeScript, Vite, and the file-compatible
entry conversion must complete successfully.

**TEST-GATE-003:** Open `dist/index.html` through `file://`. The game must load
its local JSON, show the machine, and contain no external network resource.

## Unit and data tests

| ID | Requirement | Procedure | Pass condition |
|---|---|---|---|
| TEST-DATA-001 | DEV-DATA-001–005 | Parse `public/data/english.json`. | All trials parse. |
| TEST-DATA-002 | DEV-DATA-003 | Replace one target with an object for another letter. | Parser rejects mismatch. |
| TEST-DATA-003 | DEV-DATA-004 | Change `number_missing` without changing targets. | Parser rejects count mismatch. |
| TEST-DATA-004 | DEV-DATA-002 | Use an invalid word shape. | Parser rejects trial. |
| TEST-DATA-005 | DEV-ODDS-001–002, DEV-STATE-003 | Inject deterministic random values below, at, and above 0.60; use a trial without foils. | Source selection respects target/foil boundary; no-foil trials always offer a target. |
| TEST-DATA-006 | DEV-DATA-006 | List a level's trials apart. | Parser rejects data. |

## Interaction tests

| ID | Requirement | Procedure | Pass condition |
|---|---|---|---|
| TEST-FLOW-001 | DEV-STATE-002 | Load a trial and activate the switch. | Switch reports ON and bubble appears; switching OFF cancels it. |
| TEST-FLOW-002 | DEV-BUBBLE-001–004 | Advance fake time through active, expired, popped, and revealed states. | No state contains overlapping bubbles; next bubble appears after resolution. |
| TEST-FLOW-003 | DEV-TIME-002 | Pop or inspect bubble before and at 3999/4000 ms. | Bubble exists before 4000 ms and expires at 4000 ms. |
| TEST-FLOW-004 | DEV-TIME-003 | Reveal a letter, then advance to 3000 ms. | Letter expires and gameplay continues. |
| TEST-FLOW-005 | DEV-STATE-004–005 | Drag a needed object to its matching open slot. | Slot locks and completion state eventually appears. |
| TEST-FLOW-006 | DEV-STATE-004 | Drag a foil or correct letter to a wrong slot. | Letter disappears; target remains open. |
| TEST-FLOW-007 | DEV-STATE-007 | Complete the last trial in a level. | Recap lists completed words once each. |
| TEST-FLOW-008 | UI-STATUS-001 | Visit all gameplay phases. | Correct live-region instruction is visible. |
| TEST-FLOW-009 | DEV-BUBBLE-005 | Hold a letter past its window, cancel, then wait the remaining time. | Letter survives while held and expires after the remaining time. |
| TEST-FLOW-010 | DEV-BUBBLE-005 | Release a letter away from every slot. | Letter returns; no wrong feedback. |

## UI and accessibility checks

| ID | Requirement | Procedure | Pass condition |
|---|---|---|---|
| TEST-UI-001 | UI-LAYOUT-002 | Render at 1200×700 and 375×812. | No horizontal overflow; all controls remain visible. |
| TEST-UI-002 | UI-MACHINE-002 | Inspect active-bubble animation timing. | Exactly one bubble and 4-second animation. |
| TEST-UI-003 | UI-A11Y-001–003 | Query controls and slots by accessible role/name. | All required elements are discoverable. |
| TEST-UI-004 | UI-A11Y-002 | Inspect drag and feedback states with no audio. | Labels and status remain sufficient. |
| TEST-UI-005 | UI-LAYOUT-002, UI-LAYOUT-004 | Render at 844×390, 1200×800, and 390×844. | Word area is always above machine; short viewports scroll; no control is smaller than 44px. |

## Offline and build checks

**TEST-OFFLINE-001:** Inspect `dist/index.html` and bundled JavaScript for
`http://`, `https://`, external CSS, font imports, and module script tags. None
may be required for game startup.

**TEST-OFFLINE-002:** Confirm `dist/data/english.json` exists and loads through
status 0 in an offline WebView, while desktop `file://` uses embedded
`window.__PICK_OR_IGNORE_DATA__` without creating an XHR request.

**TEST-OFFLINE-003:** Disable network access and restart the package. Startup
and at least one full spelling trial must work.

## Coverage matrix

| Area | Requirements | Tests |
|---|---|---|
| Product flow | PRD-ACCEPT-001–004 | TEST-FLOW-001–008, TEST-OFFLINE-003 |
| Data | DEV-DATA-001–005 | TEST-DATA-001–004 |
| Timing and bubbles | DEV-TIME-001–004, DEV-BUBBLE-001–004 | TEST-FLOW-002–004, TEST-UI-002 |
| Interaction | DEV-STATE-001–007, UI-WORD-001–004 | TEST-FLOW-001, TEST-FLOW-005–008 |
| Offline build | DEV-RUNTIME-001–003, DEV-BUILD-001–002 | TEST-GATE-001–003, TEST-OFFLINE-001–003 |
| Accessibility | DEV-A11Y-001–002, UI-A11Y-001–003 | TEST-UI-003–004 |

## Changelog

2026-11-25 — Curious Learning — Added drag-pause, release-outside, no-foil, and grouped-level tests.

2026-11-25 — Curious Learning — Added embedded file-data launch verification.
2026-11-25 — Curious Learning — Initial test specification authored.
