/** Real exported Figma assets.
 *
 *  Every glyph here is the SVG Figma exported — nothing is hand-drawn. Files
 *  live in /public/figma (see tools/fetch-assets.py, which names them by the
 *  layer name Figma bakes into each SVG and de-dupes by content hash).
 *
 *  Multi-layer marks (flags, the USDc badge) are reassembled with the exact
 *  insets from the design context, so they composite the way Figma does.
 */

const BASE = '/figma'

/** A single exported asset, absolutely positioned inside its parent box.
 *  `inset` is the value the design context specifies for that layer. */
function Layer({
  name,
  ext = 'svg',
  inset = '0',
  cover,
}: {
  name: string
  ext?: 'svg' | 'png'
  inset?: string
  cover?: boolean
}) {
  return (
    <div className="absolute" style={{ inset }}>
      <img
        alt=""
        src={`${BASE}/${name}.${ext}`}
        className={`absolute inset-0 block size-full max-w-none ${
          cover ? 'object-cover' : ''
        }`}
      />
    </div>
  )
}

/** Icons that are a single exported layer. `box` is the touch/frame size the
 *  design gives the icon; `inset` is how the glyph sits inside that frame. */
const SINGLE = {
  /* add-funds flow */
  'arrow-narrow-left': { box: 24, inset: '20.83% 12.5%' },
  'info-circle': { box: 24, inset: '4.17%' },
  'chevron-right': { box: 24, inset: '20.83% 33.33%' },
  'chevron-right-alt': { box: 24, inset: '20.83% 33.33%' },
  'globe-01': { box: 20, inset: '4.17%' },
  'coins-swap-02': { box: 20, inset: '4.17%' },
  'link-03': { box: 20, inset: '4.44% 4.4%' },
  'radio-checked': { box: 20, inset: '0' },

  /* dashboard */
  'plus-circle': { box: 20, inset: '4.17%' },
  'bell-04': { box: 24, inset: '4.27% 10.29% 5.03% 13.16%' },
  'shield-tick': { box: 24, inset: '4.45% 12.5% 4.74% 12.5%' },
  'info-circle-dash': { box: 20, inset: '4.17%' },
  eye: { box: 20, inset: '16.67% 4.81% 16.67% 4.82%' },
  'trend-up-01': { box: 14, inset: '0' },
  /** Paper plane — the Send action. */
  'send-01': { box: 20, inset: '5.79% 5.8% 5.74% 5.74%' },
  /** Bare plus — the Add funds action (not the circled plus-circle). */
  'plus-sm': { box: 16, inset: '16.67%' },
  'dots-horizontal': { box: 24, inset: '41.67% 12.5%' },
  'arrow-down-left': { box: 12, inset: '0' },
  'arrow-narrow-up-right': { box: 24, inset: '20.83%' },
  'home-05': { box: 24, inset: '5.28% 8.33% 8.33% 8.33%' },
  'credit-card-02': { box: 24, inset: '16.67% 4.17%' },
  'switch-horizontal-01': { box: 24, inset: '8.33% 12.5%' },
  'rocket-02': { box: 24, inset: '4.17% 4.17% 6.25% 6.25%' },
  'stars-01': { box: 24, inset: '4.17%' },
  'check-circle': { box: 20, inset: '4.17%' },
  'x-close': { box: 24, inset: '0' },
  'ontop-isologo': { box: 32, inset: '0' },

  /* quote screen */
  'announcement-01': { box: 24, inset: '7.85% 4.17% 8.33% 4.17%' },
  'switch-arrow': { box: 16, inset: '20.83% 12.5%' },

  /* review + pickers */
  'chevron-down': { box: 24, inset: '33.33% 20.83%' },
  'chevron-right-double': { box: 20, inset: '25% 20.83%' },
  'search-sm': { box: 20, inset: '8.33%' },

  /* transaction detail */
  'arrow-narrow-down-left': { box: 30, inset: '20.83%' },
  'share-07': { box: 20, inset: '4.17% 8.33%' },
  'headphones-02': { box: 20, inset: '8.33% 4.17%' },

  /* request payment */
  'copy-06': { box: 20, inset: '8.33%' },
  plus: { box: 20, inset: '4.17%' },
  'x-circle': { box: 24, inset: '4.17%' },
} satisfies Record<string, { box: number; inset: string }>

export type IconName = keyof typeof SINGLE

export function Icon({
  name,
  size,
  className = '',
}: {
  name: IconName
  size?: number
  className?: string
}) {
  const spec = SINGLE[name]
  const box = size ?? spec.box
  return (
    <div
      className={`relative shrink-0 overflow-clip ${className}`}
      style={{ width: box, height: box }}
    >
      <Layer name={name} inset={spec.inset} />
    </div>
  )
}

/** A one-colour exported glyph rendered through a CSS mask, so its fill comes
 *  from a design token instead of the colour Figma happened to bake in.
 *
 *  Needed because some component glyphs are exported in a neutral colour — the
 *  real colour is a Figma variable applied per variant (the Toast badges do
 *  this). The geometry is still the exported vector. */
export function MaskIcon({
  name,
  size = 22,
  color,
  className = '',
}: {
  name: string
  size?: number
  color: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        maskImage: `url(${BASE}/${name}.svg)`,
        WebkitMaskImage: `url(${BASE}/${name}.svg)`,
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
      }}
    />
  )
}

/* ---- Composite marks --------------------------------------------------- */

/** Colombian flag — three clipped bands, as exported. */
export function FlagCO({ size = 20 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 overflow-clip"
      style={{ width: size, height: size }}
    >
      <Layer name="flag-co-1" inset="0 0 45.65% 0" />
      <Layer name="flag-co-2" inset="71.74% 6.69% 0 6.69%" />
      <Layer name="flag-co-3" inset="50% 0 25% 0" />
    </div>
  )
}

/** U.S. flag — disc, stripes group, canton. */
export function FlagUS({ size = 20 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 overflow-clip"
      style={{ width: size, height: size }}
    >
      <Layer name="flag-us-1" />
      <Layer name="flag-us-2" inset="10.87% 0 0 1.72%" />
      <Layer name="flag-us-3" inset="0 50% 50% 0" />
    </div>
  )
}

/** The USDc account mark: U.S. flag disc with the coin badge overlapping the
 *  bottom-right quadrant. */
export function UsdcMark({ size = 20 }: { size?: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-0 overflow-clip">
        <Layer name="usdc-flag-1" />
        <Layer name="usdc-flag-2" inset="10.87% 0 0 1.72%" />
        <Layer name="usdc-flag-3" inset="0 50% 50% 0" />
      </div>
      <Layer name="usdc-badge" ext="png" inset="50% 0 0 50%" cover />
    </div>
  )
}

/** The standalone USDC coin logo (used for the Crypto row). */
export function UsdcCoin({ size = 20 }: { size?: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <Layer name="usdc-coin-1" />
      <Layer name="usdc-coin-2" inset="25.4% 36.25% 24.39% 35.81%" />
      <Layer name="usdc-coin-3" inset="14.57% 12.44% 13.33% 12.41%" />
    </div>
  )
}

/** iOS status-bar glyphs, exported from the design's status bar component. */
export function StatusGlyphs() {
  return (
    <div className="flex items-center gap-[5px]">
      <img
        alt=""
        src={`${BASE}/sb-cellular.svg`}
        style={{ width: 17, height: 10.667 }}
      />
      <img
        alt=""
        src={`${BASE}/sb-wifi.svg`}
        style={{ width: 15.333, height: 11 }}
      />
      <img
        alt=""
        src={`${BASE}/sb-battery.svg`}
        style={{ width: 24.328, height: 11.333 }}
      />
    </div>
  )
}
