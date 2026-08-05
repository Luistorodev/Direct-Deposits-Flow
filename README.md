# Direct Deposits · Flow Prototype

Interactive web harness to validate the mobile **add funds / direct deposit**
flow before it gets built. A phone frame you can navigate, a debug menu to jump
anywhere in the flow, and device presets to check how the layout holds up.

Source of truth: Figma **🔥 Global account · Revamp**
`qCWuW85WxRQajYiHKm3R29`, root node `20081:345921`.

## Run

```bash
cd app
npm install
npm run dev          # http://localhost:5173
```

## Deploy

`vercel.json` at the repo root points Vercel at the `app/` subfolder: install and
build run there, and `app/dist` is what gets served. Nothing else to configure —
no backend, no env vars.

Leave the Vercel project's **Root Directory** empty. If it's set to `app`, Vercel
reads the config from inside that folder and this root file is ignored (which is
fine, but then the settings have to be right in the dashboard instead).

## Harness

| Control | What it does |
| --- | --- |
| **Debug menu** (`D`) | Jump to any screen/sheet/overlay state, fire toasts, inspect live state |
| **Device presets** | iPhone SE → 16 Pro Max, Pixel 8, Galaxy A14, plus the exact 360px Figma frame |
| **Fit to window / zoom** | Renders at the device's real logical size, then scales visually — layout under test is never distorted |
| `Backspace` | Back (unwinds overlay → sheet → screen, like the real app) |
| `R` | Reset flow |

## Layout

```
app/src
  flow/          state machine — the prototype's "router"
    types.ts       ScreenId / SheetId / OverlayId / Action
    store.tsx      reducer + context
    manifest.ts    FLOW_MAP → generates the debug menu
    money.ts       quote math, limits, formatting
    banks.ts       the bank list from the SelectSheet
    transaction.ts fixed tx facts the outcome/detail screens share
    ScreenRouter.tsx
  harness/       everything outside the phone
    devices.ts     device presets (logical viewports + safe areas)
    DeviceFrame.tsx, DeviceContext.tsx, DebugMenu.tsx
  screens/       one file per screen (states are props, not extra files)
  ui/
    primitives.tsx StatusBar, NavBar, Card, Cell, Sheet, Keypad, PillToast…
    controls.tsx   SwipeButton, InputSelect, SummaryRow, SelectSheetBody
    figma.tsx      the exported-asset layer: icon registry + composite marks
  index.css      design tokens pulled from Figma
public/figma/    the exported Figma assets (see tools/fetch-assets.py)
design-refs/     unlabelled visual reference — see design-refs/README.txt
tools/           fetch-assets.py
```

**Navigation is state, not URLs.** Sheets and overlays are layers over the
current screen, so they live in their own state slice rather than as routes —
which is what lets the debug menu drop you into "screen X with sheet Y open".

Adding a screen: add its id to `ScreenId`, build it under `screens/`, register
it in `SCREENS` (ScreenRouter), and add a `FLOW_MAP` entry with `built: true`.
It appears in the debug menu automatically.

## Status

All 36 frames of the "Direct Deposits V2" section are reachable — every entry in
the debug menu is live, keyed by its real Figma node id.

The 36 frames collapse into 14 components, because Figma draws each *state* as
its own frame while the app has one screen with several states:

| Component | Frames it covers |
| --- | --- |
| `Dashboard` | Principal, Toast en Proceso / Fallido / Completado, Depósito Completado, Post-Depósito |
| ↳ | What differs between those frames is the feed and the balance, so `depositInFeed` + `status` drive it. Default is the fresh 0.00 account the Principal frame draws; the balance grows once a deposit completes. |
| `AddFunds` | Método de Fondeo + Bottom Sheet Opciones COP |
| `Amount` | Skeleton, Monto Vacío, Monto Ingresado, Alerta Límite |
| `UsdcExplainer` | Overlay Explicación Conversión USDc |
| `Review` | Banco Vacío, Bancolombia, Seleccionar Banco sheet |
| `Outcome` | Depósito en Proceso, Depósito Fallido |
| `TransactionDetail` | Completado, Fallido, COP Completado ×2 |
| `RequestAmount` | Monto Vacío, Monto Ingresado, Creando Link |
| `RequestQr` | QR y Link, Compartir Link, Link Copiado |
| `RequestManage` | Gestionar Links, Detalle Link sheet, Historial |
| `SendMoneyOnboarding` | Onboarding Transferencia |
| `PushPreview` | Push USD + COP |
| `EmailPreview` | Email USD + COP |

## Interactions worth poking at

- **Swipe to confirm** — the review CTA and "Create payment link" are the design
  system's `SwipeButton`: drag the thumb past 60% and it completes the travel
  itself, shows the loading indicator (the design system aliases loading to the
  disabled tokens), then hands off to the caller. Under 60% it springs back.
  Disabled until a bank is picked. Travel is measured from the real track width,
  so it works on every device preset rather than only the 360px one.
- **Keypad, both directions** — on the quote screen either field is an input.
  Tap a field, or the switch control between them, to choose which side the
  keypad drives: "I want to send 200,000 COP" or "I want to receive 50 USDc".
  The active field gets the brand border and a caret, and flipping converts the
  current value so the number doesn't reset. Over-limit still raises the dark
  toast. `entry` in `FlowState` holds the direction; `money.ts` quotes from
  whichever side was typed.
- **Bottom sheets** — drag down or tap the scrim to dismiss; the bank picker
  filters as you type.
- **Back semantics** — unwinds overlay → sheet → screen, so `Backspace` behaves
  like the platform back gesture.
- **Copy link** — writes to the clipboard and fires the toast.
- **Toasts** — one component only: the design system's `Toast` (node
  15608:15006). A 328-wide dark GB-900 pill with a 40px semantic badge and a
  single line of 14px white copy, dropping in from above the status bar and
  overlapping the header. Fire all three tones from the debug menu. The badge
  glyphs are exported vectors tinted through a CSS mask (`MaskIcon`), because
  Figma bakes them in a neutral colour and applies the real one as a variable
  per variant.

## Notes on fidelity

- **Every icon, flag, illustration, and logo is the asset Figma exported.**
  `tools/fetch-assets.py` downloads them into `app/public/figma`, names each
  file from the layer name Figma bakes into the SVG, and de-dupes by content
  hash. Multi-layer marks (flags, the USDc badge) are re-composited with the
  exact insets from the design context, so they stack the way Figma does. The
  registry in `src/ui/figma.tsx` also stores each glyph's frame size and inset.
- **The design uses two text ramps.** The add-funds flow is on the gray-blue
  ramp (`#1d2939` / `#475467`); the dashboard, review title, and Request Payment
  copy are on the warm ramp (`#0d0c0c` / `#423d3e` / `#776e6f`). Both are in
  `index.css` — `text-ink`/`text-muted` vs `text-warm-*`. Not a mistake to
  "fix": the file is mid-migration.
- **Quote numbers are computed, not copied.** The amount frame shows
  `2,000.00 COP → 3,800,000 USDc` while its own rate line reads
  `1 USDc = 3,800 COP` — they contradict each other, so the frames are
  placeholders. `money.ts` derives real values from the stated rate, which is
  what makes the keypad worth testing. The min/max limits there (10 / 10,000
  USD) are assumed — replace with the real ones.
- **Two places the design pastes a screenshot** rather than composing UI: the
  iOS keyboard on the Request Payment amount frame, and the share sheet. Both
  are rebuilt as live components here, so they're interactive but not
  pixel-identical to those bitmaps.
- **`design-refs/` is unlabelled.** The 35 PNGs captured in an earlier session
  lost their screenshot→node mapping and it could not be reconstructed (one file
  provably did not match its inferred node). `app/src/flow/manifest.ts` is the
  authoritative screen list. Re-capture per node id if you need labelled refs.
- **Asset weight**: ~8.6 MB of PNGs, mostly three large illustrations
  (`illus-coin-1`, `onb-hero`, `card-bg-2`). Fine for a local prototype; compress
  before hosting this anywhere.
