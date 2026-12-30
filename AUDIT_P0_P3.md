# P0-P3 Repository Audit

Audit status: completed items are separated from outstanding work. The `site_audit.py` result below is the supplied 4/4 PASS result; that script is not present in this checkout.

## Resolved

| Severity | File or scope | Resolution |
|---|---|---|
| P0 | Core Zero-PII browser workflows | Resolved: core photo, document, print and export workflows stay in the browser; hosted features are separate from the local workflow. |
| P1 | `DESIGN.md`, `app/src/index.css` | Resolved: the editorial contrast baseline documents WCAG 2.2 AA and AAA targets, including the accessible `#B84710` text accent. |
| P1 | `ARCHITECTURE.md` | Resolved: rewritten to describe the Rupam repository layout, runtime data flow, offline assets and development commands. |
| P1 | `app/ExitBar.tsx` | Resolved: removed the unused root duplicate after confirming that no imports remain. |
| P1 | `site_audit.py` | Resolved: reported result is 4/4 PASS. The script is not included in this checkout. |

## Outstanding P1

| File or scope | Evidence-backed issue | Next action |
|---|---|---|
| `app/scripts/handoff.py`, `.github/prompts/plan.prompt.md`, `app/middleware.ts`, `app/public/sw.js` | Legacy `care-comm-studio`, Spark and related runtime identifiers remain. | Inventory references and migrate operational identifiers without breaking compatibility. |
| `app/src/index.css`, `app/src/StudioWorkspace.tsx`, `app/src/components/` | Legacy `spark-*` implementation names remain, and `StudioWorkspace.tsx` still combines several responsibilities. | Continue incremental naming migration and split workspace responsibilities with focused tests. |

## Outstanding P2

| File or scope | Evidence-backed issue | Next action |
|---|---|---|
| `app/src/StudioWorkspace.tsx`, `app/src/components/` | Studio-level skip-link, landmark, heading and tab-panel naming coverage needs a complete audit. | Add and verify named navigation and panel boundaries, a skip link and a logical heading structure. |
| `app/src/StudioWorkspace.tsx`, `app/src/components/` | Icon-only controls, keyboard-only flows and touch targets need a consistent audit. | Test menus, drawers and print actions with keyboard only; ensure primary targets are at least 48px. |
| `app/src/index.css` | Focus-visible rules and reduced-motion handling do not yet cover every custom control and motion state. | Extend shared focus rules and apply a global reduced-motion policy; verify focus visibility and essential state changes. |
| `app/index.html`, `app/src/index.css`, `app/vercel.json` | Content Security Policy still permits external origins that may not be required. | Remove unused external origins and keep core asset policies same-origin. |
| `app/src/index.css` | Print formats and zoom behaviour lack a central automated/manual verification pass. | Smoke-test each print format and verify the 200% zoom and Easy Read layouts. |
| `app/src/components/public/SparkShowcaseReel.tsx`, `app/src/index.css` | Showcase motion and reduced-motion behaviour need a complete state review. | Stop decorative motion for reduced-motion preferences while preserving all content and controls. |

## Outstanding P3

| File or scope | Evidence-backed issue | Next action |
|---|---|---|
| `app/src/index.css`, `app/src/components/` | Legacy `spark-*` names remain across styles and components. | Rename incrementally, starting with public/runtime identifiers, and keep asset paths stable until migration checks pass. |
| `app/package.json`, `app/scripts/PROJECT_LEDGER.md` | Symbol workflow labels and scripts still refer to Spark Core and Spark-led workflows. | Update descriptive labels while retaining compatibility aliases until the asset migration is verified. |
