# Reusable prompt · Figma → interactive flow prototype

Paste everything below the line into Claude Code from an empty project directory.
Fill the four `<<...>>` placeholders first; leave the rest as-is.

Requirements in the target session: the **Figma MCP server** (desktop app running,
file open or accessible), **Node 20+**, **Python 3** (for the asset fetcher).

---

Build an interactive web harness that validates the mobile **<<FLOW NAME, e.g. "add funds / direct deposit">>**
flow before it gets built: a navigable phone frame, a debug menu that can jump to
any state in the flow, and device presets to check how the layout holds up.

Source of truth is Figma:

- file key `<<FIGMA FILE KEY>>`
- root node `<<ROOT NODE ID>>` (the section that contains the flow's frames)
- design file name: `<<FIGMA FILE / SECTION NAME>>`

This is a **fidelity prototype, not a production app**: no backend, no routing, no
auth, no tests. What matters is that every frame in that section is reachable and
looks and behaves like the design.

## Ground rules (these are the ones that make or break it)

1. **Nothing visual is hand-drawn.** Every icon, flag, logo, and illustration is
   the asset Figma exported. If a glyph is missing, export it — do not approximate
   it with an icon library, an emoji, or inline SVG you wrote yourself.
2. **Figma draws one frame per state; the app has one screen with several states.**
   Collapse the frames into components and drive the differences with props/state.
   Never create one file per state.
3. **Navigation is state, not URLs.** Sheets and overlays are layers over the
   current screen and live in their own state slice — that is what lets the debug
   menu drop you into "screen X with sheet Y open".
4. **Every debug-menu entry is keyed by its real Figma node id and carries the
   frame's original name verbatim** (including its original language), so any state
   can be traced back to the design.
5. **Do not silently "fix" the design.** When frames contradict each other, when a
   value is a placeholder, or when you had to assume something (limits, rates,
   copy), implement something sensible and write it down in the README's fidelity
   notes. Flag it; don't bury it.
6. Code and comments in English. Comments explain *why* a decision matches the
   design, not what the line does.

## Phase 0 — Recon before any code

- Load the `figma-design-to-code` skill before calling `get_design_context` (it is
  a mandatory prerequisite).
- `get_metadata` on the root node to enumerate every frame; `get_screenshot` for an
  overview plus per-frame captures.
- Produce two artifacts and show them to me before scaffolding:
  - **Frame inventory** — every frame: node id + exact name.
  - **Frame → component map** — which frames collapse into which component, and
    which piece of state distinguishes them (e.g. "these five Home frames differ
    only by feed contents + status, so `itemInFeed` + `status` drive it").
- If you capture reference PNGs, name each file after its node id. Unlabelled
  screenshots are worthless later.

## Phase 1 — Scaffold

`app/` subfolder: Vite + React 19 + TypeScript, Tailwind v4 via `@tailwindcss/vite`,
`framer-motion` for sheets/transitions, `oxlint` for lint. Delete the template
boilerplate (`App.css`, `src/assets/*`). Scripts: `dev`, `build` (`tsc -b && vite build`),
`lint`, `preview`.

## Phase 2 — Assets

Write `tools/fetch-assets.py` with this contract:

- input: a text file, one asset URL per line, optionally `<url> <hint>` to force a name;
- names each SVG from the layer name Figma bakes into the outermost `<g id="...">`
  (skipping generic ids like `icon`, `vector`, `group`, `union`, `frame`, `shape`),
  falling back to a hash-based name;
- de-dupes by sha256 of the bytes, so re-running across different nodes never
  writes the same icon twice;
- never clobbers a name already taken by different content (`-2`, `-3`, …);
- writes everything to `app/public/figma/` plus a `manifest.json` recording
  name → {hash, file, bytes};
- keep the per-node URL lists under `tools/urls-*.txt` so a re-fetch is repeatable.

Then build `app/src/ui/figma.tsx` as the single asset layer:

- a registry mapping each glyph to its **frame size (`box`) and `inset`** exactly as
  the design context reports them;
- multi-layer marks (flags, badges, coin stacks) re-composited with those insets so
  they stack the way Figma does;
- for glyphs Figma exports in a neutral colour and tints via a variable per variant,
  render them through a CSS `mask` (`MaskIcon`) instead of shipping one file per colour.

## Phase 3 — Design tokens

Pull the variable definitions (`get_variable_defs`) into `app/src/index.css` as CSS
custom properties + Tailwind theme tokens. If the file is mid-migration and uses two
type/colour ramps, encode **both** with names that say which is which, and note it in
the README so nobody "corrects" it later.

## Phase 4 — Flow state machine (`app/src/flow/`)

- `types.ts` — `ScreenId`, `SheetId`, `OverlayId` (sheets/overlays nullable, one at a
  time), `FlowState`, and an `Action` union. `FlowState` holds a `history: ScreenId[]`
  so back is real, and `dir: 'forward' | 'back' | 'jump'` so push and pop animate
  opposite ways and debug jumps skip the transition. Numeric input lives as a **raw
  digit string**, not a number, so the keypad behaves like the native one.
- `store.tsx` — reducer + context. `back` unwinds **overlay → sheet → screen**, like
  the platform back gesture. Include a `debug-jump` action taking `Partial<FlowState>`
  and a `reset`.
- `manifest.ts` — `FLOW_MAP: JumpGroup[]`, grouped by stage. Each target:
  `{ id, label, node, built, patch }` where `label` is the Figma frame name, `node`
  its id, `patch` the state that reproduces it, and `built` gates clickability. The
  debug menu is generated from this list, so adding an entry is all it takes. Add
  `TOAST_PRESETS` for toasts, which are independent of screens.
- `ScreenRouter.tsx` — `SCREENS` id → component.
- One small module per domain concern (quote/limit math and formatting, pickable
  lists, fixed record facts shared by outcome/detail screens). **Derive computed
  numbers from the stated rate rather than copying the numbers off the frames** — the
  frames are usually placeholders, and derived values are what makes the input worth
  testing.

## Phase 5 — Harness (`app/src/harness/`)

- `devices.ts` — presets as *logical* CSS-pixel viewports with `bezel`, `radius`,
  `notch` (`island | notch | punch-hole | none`), `safeTop`, `safeBottom`, and a
  `note` for why the preset matters. Cover: shortest common iPhone, a mid iPhone, the
  largest iPhone, a Pixel, the most common low-end Android in the target market, and
  **a preset at the exact width the design was drawn at**.
- `DeviceFrame.tsx` — render the app at the device's true logical size, then scale the
  whole frame visually (`transform: scale`, `transformOrigin: top left`, wrapper sized
  to the scaled footprint). Nothing inside the viewport knows it was scaled, so the
  layout under test is never distorted. Draw the notch/island/punch-hole over the app
  the way the hardware occludes it.
- `DeviceContext.tsx` — device + safe-area insets for the screens.
- `DebugMenu.tsx` — generated from `FLOW_MAP`: grouped jump targets showing node ids,
  toast triggers, device picker, fit-to-window / zoom, and a live state inspector.
- Keyboard: `D` toggles the menu, `Backspace` = back, `R` = reset.

## Phase 6 — Screens (`app/src/screens/`, `app/src/ui/`)

One file per screen, states as props. Split UI into `primitives.tsx` (status bar, nav
bar, card, cell, sheet, keypad, toast) and `controls.tsx` (the composite,
interaction-heavy controls). Build the interactions for real, not as static images:

- **Swipe / drag confirm buttons** — measure travel from the real track width so it
  works at every device preset; past ~60% it completes the travel itself, shows the
  loading state, then hands off; under 60% it springs back. Respect the design
  system's disabled/loading token aliasing.
- **Keypad-driven amount fields** — if the design has two linked amounts, let either
  side be the input: tapping a field (or the switch control) picks which one the
  keypad drives, the active field gets the brand border and a caret, and flipping
  converts the current value so the number on screen doesn't reset.
- **Bottom sheets** — drag down or tap the scrim to dismiss; pickers filter as you type.
- **Toasts** — one component for every tone, matching the design system's node.
- **Copy actions** — write to the real clipboard and fire the toast.
- Where the design pastes a **screenshot** instead of composing UI (OS keyboards, share
  sheets), rebuild it as a live component and say so in the fidelity notes.

## Phase 7 — Verify before you report done

- `npm run build` clean, `npm run lint` clean.
- Dev server returns 200, and a couple of `/figma/*` assets are actually served.
- Walk **every** `FLOW_MAP` entry: it renders, and it matches its node's screenshot.
  Fix or downgrade to `built: false` anything that doesn't.
- Report what you verified and what you couldn't.

## Phase 8 — README.md at the repo root

Sections, in this order: one-paragraph purpose + Figma source of truth (file key +
root node) · **Run** · **Harness** control table · **Layout** tree with a one-line
comment per file · **Status** (frames reachable, and the frames → components table
with the state that distinguishes each group) · **Interactions worth poking at** ·
**Notes on fidelity** — placeholders, contradictions in the design, assumptions you
made, anything unlabelled or unresolved, and total asset weight.

Work in phases and check in with me after Phase 0's inventory and after the first
screen renders end-to-end. If the design contradicts itself, tell me and keep going
with a stated assumption.
