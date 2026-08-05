import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './figma'
import { Spinner } from './Spinner'

/** Height of the track and of the thumb's visible head. */
const H = 44
/** Fraction of the track the thumb must cross to commit. */
const COMMIT_AT = 0.6

/** SwipeButton (node 15515:40228) — swipe-to-confirm.
 *
 *  The thumb is a full-width pill offset left so only its rounded head shows;
 *  dragging right reveals the fill. Past 60% of the track it completes the
 *  travel itself, shows the loading indicator (the design system aliases
 *  loading to the disabled tokens), and only then fires `onConfirm` — so the
 *  commit reads as one gesture instead of a jump.
 *
 *  The travel distance is measured from the real track width rather than
 *  assumed to be 328px, so it behaves on every device preset.
 */
export function SwipeButton({
  label,
  onConfirm,
  disabled,
  loading,
}: {
  label: string
  onConfirm: () => void
  disabled?: boolean
  /** Force the loading state from outside (e.g. a request already in flight). */
  loading?: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [committed, setCommitted] = useState(false)
  const x = useMotionValue(0)

  // Measure the track; the thumb's travel depends on it.
  useLayoutEffect(() => {
    const el = trackRef.current
    if (!el) return
    const measure = () => setWidth(el.offsetWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const travel = Math.max(0, width - H)
  const busy = committed || !!loading
  const interactive = !disabled && !busy && travel > 0

  // Snap back if the control becomes non-interactive mid-drag.
  useEffect(() => {
    if (disabled) x.set(0)
  }, [disabled, x])

  // The label fades as the thumb covers it.
  const labelOpacity = useTransform(x, [0, travel * 0.45 || 1], [1, 0])
  const chevronOpacity = useTransform(x, [travel * 0.7 || 1, travel || 1], [1, 0])

  const complete = () => {
    setCommitted(true)
    // Finish the travel, then hand off — the caller navigates from here.
    animate(x, travel, {
      type: 'spring',
      stiffness: 420,
      damping: 34,
      onComplete: () => {
        // A beat of loading so the state is legible before the screen changes.
        window.setTimeout(onConfirm, 420)
      },
    })
  }

  return (
    <div
      ref={trackRef}
      className={`relative w-full overflow-clip rounded-[32px] shadow-[0px_1px_2px_0px_rgba(13,12,12,0.05)] ${
        disabled || busy ? 'bg-purple-100' : 'bg-purple-200'
      }`}
      style={{ height: H }}
    >
      {/* Track label */}
      {!busy && (
        <motion.p
          style={{ opacity: disabled ? 1 : labelOpacity }}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-[14px]
                      leading-[20px] font-medium whitespace-nowrap ${
                        disabled ? 'text-[#fcfcfd]' : 'text-[#291b52]'
                      }`}
        >
          {label}
        </motion.p>
      )}

      {/* Thumb. Same width as the track, parked at -travel so only its 44px
          head shows; dragging the full travel lands it flush over the track. */}
      <motion.div
        drag={interactive ? 'x' : false}
        dragConstraints={{ left: 0, right: travel }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x, left: -travel, width, height: H }}
        onDragEnd={() => {
          if (x.get() >= travel * COMMIT_AT) complete()
          else animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
        }}
        className={`absolute top-0 overflow-clip rounded-[32px] ${
          disabled ? 'bg-[#a68afa]' : busy ? 'bg-[#a68afa]' : 'bg-brand'
        } ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        {busy ? (
          // Loading indicator, centred over the filled track.
          <span
            className="absolute top-1/2 -translate-y-1/2 text-white"
            style={{ left: width / 2 - 10 }}
          >
            <Spinner className="text-white" />
          </span>
        ) : (
          // Sits inside the visible 44px head, 12px from its right edge.
          <motion.span
            aria-hidden
            style={{ opacity: chevronOpacity, left: travel + 12 }}
            className="absolute top-1/2 -translate-y-1/2"
          >
            <Icon name="chevron-right-double" />
          </motion.span>
        )}
      </motion.div>
    </div>
  )
}

/** InputSelect (node 19037:5685) — read-only field that opens a SelectSheet. */
export function InputSelect({
  label,
  value,
  placeholder,
  onClick,
  hint,
}: {
  label: string
  value?: string
  placeholder: string
  onClick?: () => void
  hint?: string
}) {
  return (
    <div className="flex w-full flex-col items-start gap-[4px]">
      <div className="flex w-full items-center justify-center gap-[4px]">
        <p className="h-[20px] flex-1 text-[14px] leading-[20px] font-medium text-[#101828]">
          {label}
        </p>
      </div>
      <button
        onClick={onClick}
        className="flex h-[48px] w-full items-center gap-[10px] rounded-[12px] border border-[#d0d5dd]
                   bg-white p-[12px] text-left drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]
                   transition active:bg-canvas"
      >
        <span
          className={`min-w-0 flex-1 truncate text-[16px] leading-[24px] ${
            value ? 'text-black' : 'text-[#d0d5dd]'
          }`}
        >
          {value ?? placeholder}
        </span>
        <Icon name="chevron-down" />
      </button>
      {hint && (
        <p className="w-full text-[14px] leading-[20px] text-muted">{hint}</p>
      )}
    </div>
  )
}

/** A label/value line from the deposit summary. Bottom rule is GB-300. */
export function SummaryRow({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex w-full items-center justify-center gap-[4px] border-b border-[#eaecf0] pt-[4px] pb-[12px]">
      <div className="flex min-w-0 flex-1 items-center">
        <p className="text-[14px] leading-[20px] font-medium whitespace-nowrap text-muted">
          {label}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-end">
        <p className="text-[14px] leading-[20px] font-medium whitespace-nowrap text-ink">
          {value}
        </p>
      </div>
    </div>
  )
}

/** SelectSheet body (node 20081:344596): title, subtitle, search filter, and a
 *  scrollable list of SelectItem rows. */
export function SelectSheetBody({
  title,
  subtitle,
  items,
  onPick,
}: {
  title: string
  subtitle?: string
  items: string[]
  onPick: (value: string) => void
}) {
  const [query, setQuery] = useState('')
  const filtered = items.filter((i) =>
    i.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div className="flex max-h-[600px] w-full flex-col items-start gap-[16px] pt-[16px]">
      <div className="flex w-full flex-col items-center gap-[4px] px-[16px]">
        <div className="flex w-full items-center justify-center">
          <p className="flex-1 text-[18px] leading-[22px] font-semibold tracking-[-0.36px] text-[#344054]">
            {title}
          </p>
        </div>
        {subtitle && (
          <p className="w-full text-[14px] leading-[20px] text-muted">{subtitle}</p>
        )}
      </div>

      <div className="w-full px-[16px]">
        <div className="flex w-full items-center gap-[8px] rounded-[99999px] border border-[#d0d5dd] bg-white px-[12px] py-[10px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
          <Icon name="search-sm" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-[24px] min-w-0 flex-1 text-[16px] leading-[24px] text-black outline-none placeholder:text-[#667085]"
          />
        </div>
      </div>

      <div className="no-scrollbar w-full flex-1 overflow-y-auto">
        {filtered.map((item) => (
          <button
            key={item}
            onClick={() => onPick(item)}
            className="flex w-full items-center px-[16px] py-[10px] text-left transition active:bg-[#f9fafb]"
          >
            <span className="min-w-0 flex-1 text-[16px] leading-[24px] text-black">
              {item}
            </span>
          </button>
        ))}
        {!filtered.length && (
          <p className="px-[16px] py-[10px] text-[16px] leading-[24px] text-muted">
            No matches
          </p>
        )}
      </div>
    </div>
  )
}
