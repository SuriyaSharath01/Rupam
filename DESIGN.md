# Rupam Editorial Design System

This system describes the visual and accessibility rules for Rupam, based on the real Tailwind classes and tokens in `app/src/index.css`.

## Colour

Use the existing production palette:

- Page: `#f8fafc`
- Body text: `#1e293b`
- Slate 900: `#0f172a`
- Low-arousal page: `#f4f6f4`
- Low-arousal text: `#334155`
- Symbol stroke: `#0F172A`
- Symbol accent: `#D45A1A`
- Clinical success: `#15803D`
- Clinical danger: `#DC2626`
- Surface: `#FFFFFF`
- Symbol tint: `#FEF3C7`
- High-contrast symbol surface: `#FFF04B`

Do not introduce a new colour token without documenting it and checking it against its intended foreground and background.

## Contrast and editorial modes

### WCAG 2.2 AA

- Normal text requires 4.5:1 contrast.
- Large text requires 3:1 contrast.
- UI components and meaningful boundaries require 3:1 against adjacent colours.
- Focus indicators require 3:1 against adjacent colours and a visible change in position or shape.

### WCAG 2.2 AAA editorial mode

- Normal text should use at least 7:1 contrast.
- Large text should use at least 4.5:1 contrast.
- Prefer the established slate and white combinations:
  - `#0f172a` on `#ffffff`: 17.85:1.
  - `#1e293b` on `#f8fafc`: 13.98:1.
  - `#334155` on `#f4f6f4`: 9.53:1.
- The current accent `#D45A1A` on white is 3.98:1 and is not valid for normal text. Use `#B84710` on white at 5.32:1 for accessible normal-text accents, or use it as an AAA editorial alternative.
- `#64748b` on white is 4.76:1 and can support AA normal text, but stronger slate colours are preferred for long editorial copy.
- Success `#15803D` on white is 5.02:1 and danger `#DC2626` on white is 4.83:1.

AAA editorial mode should not use lower-opacity text for required instructions, status or controls.

## Typography

The production typography scale is provided by Tailwind utilities:

- `text-xs`: 12px.
- `text-sm`: 14px.
- `text-base`: 16px.
- `text-lg`: 18px.
- `text-xl`: 20px.
- `text-2xl`: 24px.
- `text-3xl`: 30px.
- `text-4xl`: 36px.
- `text-5xl`: 48px.

Rules:

- Body and control copy should normally start at `text-base`.
- Editorial supporting copy should not be smaller than `text-sm` when it carries meaning.
- Use `text-xs` only for labels, secondary metadata or compact print notes.
- Use the self-hosted `OpenDyslexic` face when users select it. It is 400/700, with 0.04em letter spacing and 0.12em word spacing.
- Use 1.4 or greater line height for paragraphs, instructions and Easy Read copy.
- Do not rely on tracking, weight or colour alone to convey importance.
- Preserve `en-GB` language metadata.

The print engine also uses points in specific layouts, including 7pt, 8pt, 9pt, 11pt, 12pt and 17pt. These values are for print density only and do not replace the on-screen scale.

## Focus-visible state

The global focus-visible state uses a 2px `#d45a1a` outline with 2px offset for buttons, links, inputs and selects.

- Also provide focus-visible styling on `textarea`, `summary`, `[role="button"]` and other custom controls.
- Never remove `outline` without supplying an equivalent visible state.
- Keep at least a 2px gap around the focus ring.
- Verify the ring at 200% zoom and in high-contrast mode.
- Do not make focus disappear behind sticky bars or drawers.

## Touch and keyboard

- Primary actions should have a minimum 48px height and width.
- Use visible text or an `aria-label` for icon-only controls.
- Every control must have an accessible name and a keyboard-operable equivalent.
- Use native buttons, inputs and links before custom keyboard patterns.
- Tab order must follow visual order.
- Dialogs and drawers must trap or manage focus and return it to the trigger.
- Use `role="status"` or `aria-live="polite"` for non-critical updates and `role="alert"` only for urgent failures.

## Reduced motion

The existing `prefers-reduced-motion: reduce` rule disables the liquid, mist, lanyard and floating classes. Low-arousal mode also disables their animation and transform states.

For all motion:

- No autoplay.
- No flashing above seizure thresholds.
- No decorative loop used as the only cue.
- Stop looping motion for `prefers-reduced-motion: reduce`.
- Remove transforms and transitions in reduced-motion mode, not only the animation name.
- Keep essential state changes immediate and understandable.

## Printable Easy Read layout

- Use A4 portrait at 10mm or 12mm page margin as selected by the print format.
- Print in high contrast and never hide required text behind a background colour.
- Use 17pt copy for the main Easy Read reading style where the layout permits.
- Keep 7pt to 12pt text for print metadata, legal notes or compact clinical fields only.
- Prefer one clear action or idea per tile.
- Use short sentences and direct verbs.
- Keep symbol and text together, with no orphaned label at a tile edge.
- Print with `print:hidden` on controls and `print:block` on the selected print view.
- Test 1:1 boards, 6-up lanyards, A4 sheets, 5cm PECs cards and environmental signage separately.
- Exclude sticky navigation, drawers and editing controls from print output.

## Banned AI clichés

Do not use: `delve`, `furthermore`, `moreover`, `leverage`, `testament`, `underscore`, `tapestry`, `game-changer`, `seamlessly` or `elevate your`.
