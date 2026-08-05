import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useDevice } from '../harness/DeviceContext'
import { SelectSheetBody } from './controls'
import { Icon, MaskIcon, StatusGlyphs } from './figma'
import { Spinner } from './Spinner'

/* ---- OS chrome --------------------------------------------------------- */

/** Status bar as the design lays it out: the clock centred on x=48 and the
 *  three glyphs pinned to the right edge. */
export function StatusBar() {
  const device = useDevice()
  return (
    <div className="relative shrink-0" style={{ height: device.safeTop }}>
      <p
        className="absolute -translate-x-1/2 text-center text-[15px] leading-none font-semibold tracking-[-0.3px] text-black"
        style={{ left: 48, top: 'calc(50% - 4px)' }}
      >
        9:41
      </p>
      <div
        className="absolute -translate-y-1/2"
        style={{ right: 14.34, top: 'calc(50% + 1px)' }}
      >
        <StatusGlyphs />
      </div>
    </div>
  )
}

export function HomeIndicator() {
  const device = useDevice()
  if (device.safeBottom < 20) return <div className="h-2 shrink-0" />
  return (
    <div className="relative shrink-0" style={{ height: device.safeBottom }}>
      <div className="absolute bottom-[8px] left-1/2 h-[5px] w-[134px] -translate-x-1/2 rounded-[100px] bg-black" />
    </div>
  )
}

/* ---- App chrome -------------------------------------------------------- */

export function NavBar({
  title,
  onBack,
  onInfo,
}: {
  title: string
  onBack?: () => void
  onInfo?: () => void
}) {
  return (
    <div className="flex h-[56px] shrink-0 items-center gap-[16px] px-[16px] py-[8px]">
      <div className="flex size-[32px] shrink-0 items-center justify-center">
        {onBack && (
          <button
            onClick={onBack}
            aria-label="Back"
            className="flex size-full items-center justify-center transition active:scale-90"
          >
            <Icon name="arrow-narrow-left" />
          </button>
        )}
      </div>
      <p className="flex-1 truncate text-center text-[18px] leading-[22px] font-semibold tracking-[-0.36px] text-ink">
        {title}
      </p>
      <div className="flex size-[32px] shrink-0 items-center justify-center">
        {onInfo && (
          <button
            onClick={onInfo}
            aria-label="More information"
            className="flex size-full items-center justify-center transition active:scale-90"
          >
            <Icon name="info-circle" />
          </button>
        )}
      </div>
    </div>
  )
}

/** Scrollable body. Screens are flex columns; this is the part that gives, so
 *  headers and keypads stay pinned. */
export function ScreenBody({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`no-scrollbar flex-1 overflow-y-auto ${className}`}>
      {children}
    </div>
  )
}

/** Page title + supporting copy — Title lg over Body lg. */
export function PageTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex flex-col gap-[8px]">
      <p className="text-[20px] leading-[24px] font-semibold text-ink">{title}</p>
      {subtitle && (
        <p className="text-[16px] leading-[24px] text-muted">{subtitle}</p>
      )}
    </div>
  )
}

/** Section heading — Title sm semibold. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[16px] leading-[22px] font-semibold text-ink">{children}</p>
  )
}

/* ---- Cards and rows ---------------------------------------------------- */

/** "Buttom Card" in the design: white, 1px Grey/200 border, 16px radius,
 *  16px padding, 16px gap between rows — no dividers. */
export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex flex-col gap-[16px] overflow-clip rounded-[16px] border border-line bg-white p-[16px] ${className}`}
    >
      {children}
    </div>
  )
}

/** "Featured icon[Mobile]" — 40px rounded-8 frame with a 20px glyph centred. */
export function FeaturedIcon({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'brand'
}) {
  return (
    <div
      className={`relative size-[40px] shrink-0 rounded-[8px] ${
        tone === 'brand' ? 'bg-purple-100' : 'border border-line-soft'
      }`}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        {children}
      </div>
    </div>
  )
}

export function Badge({
  children,
  tone = 'brand',
}: {
  children: ReactNode
  tone?: 'brand' | 'success' | 'error' | 'info'
}) {
  const tones = {
    brand: 'bg-purple-50 text-purple-600',
    success: 'bg-success-tint text-success',
    error: 'bg-danger-tint text-danger-strong',
    info: 'bg-purple-50 text-purple-600',
  }
  return (
    <span
      className={`flex h-[20px] shrink-0 items-center justify-center rounded-[100px] px-[8px] py-[2px] text-[12px] leading-[16px] font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

/** "Cell Transfer" — the repeated icon · title · subtitle · chevron row. */
export function Cell({
  icon,
  title,
  badge,
  subtitle,
  trailing,
  onClick,
  alignTop,
}: {
  icon: ReactNode
  title: string
  badge?: string
  subtitle?: string
  trailing?: ReactNode
  onClick?: () => void
  alignTop?: boolean
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    // No background of its own: the parent card supplies the surface. The
    // funding-method cells carry bg-white in Figma only because they sit on a
    // white card — forcing it here painted a white block inside the purple
    // "Funds arrive in" card.
    <Tag
      onClick={onClick}
      className={`flex w-full items-center justify-between text-left ${
        onClick ? 'transition active:opacity-60' : ''
      }`}
    >
      <span
        className={`flex min-w-0 flex-1 gap-[12px] ${
          alignTop ? 'items-start' : 'items-center'
        }`}
      >
        {icon}
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="flex w-full items-start gap-[8px]">
            <span className="truncate text-[14px] leading-[20px] font-medium text-ink">
              {title}
            </span>
            {badge && <Badge>{badge}</Badge>}
          </span>
          {subtitle && (
            <span className="w-full text-[12px] leading-[16px] text-muted">
              {subtitle}
            </span>
          )}
        </span>
      </span>
      {trailing ?? (
        <span className="flex shrink-0 items-center px-[8px] py-[8px]">
          <Icon name="chevron-right" />
        </span>
      )}
    </Tag>
  )
}

/* ---- Buttons ----------------------------------------------------------- */

/** Primary · Filled. `md` is the 44px button; `lg` the 52px one the quote and
 *  outcome screens use. */
export function PrimaryButton({
  children,
  onClick,
  disabled,
  loading,
  size = 'lg',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  size?: 'md' | 'lg'
}) {
  const sizes = {
    md: 'h-[44px] px-[20px] py-[10px] text-[14px] leading-[20px]',
    lg: 'h-[52px] px-[24px] py-[12px] text-[16px] leading-[24px]',
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`flex w-full items-center justify-center gap-[6px] overflow-clip rounded-[100px]
                  bg-brand font-medium text-white transition active:scale-[0.98]
                  disabled:bg-line disabled:text-faint ${sizes[size]}`}
    >
      {loading ? <Spinner className="text-white" /> : children}
    </button>
  )
}

/** Primary · Outline · MD */
export function OutlineButton({
  children,
  onClick,
}: {
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex h-[44px] w-full items-center justify-center gap-[6px] rounded-[100px] border-[1.5px]
                 border-purple-500 bg-white px-[20px] py-[10px] text-[14px] leading-[20px] font-medium
                 text-purple-600 shadow-[0px_1px_3px_0px_rgba(13,12,12,0.1),0px_1px_2px_0px_rgba(13,12,12,0.06)]
                 transition active:scale-[0.98]"
    >
      {children}
    </button>
  )
}

export { Spinner } from './Spinner'

/* ---- Layers ------------------------------------------------------------ */

/** Bottom sheet: springs up over a scrim, dismissed by the scrim or a drag. */
export function Sheet({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  const device = useDevice()
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="absolute inset-0 z-20 bg-black/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 z-30 rounded-t-[24px] bg-white pt-[8px]"
            style={{ paddingBottom: Math.max(device.safeBottom, 16) }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80 || info.velocity.y > 500) onClose()
            }}
          >
            {/* The design ships the grabber as a 58×5 bar in #d0d5dd. */}
            <div className="mx-auto mb-[8px] h-[5px] w-[58px] rounded-[100px] bg-[#d0d5dd]" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/** A Sheet preloaded with the SelectSheet body — title, search, option rows. */
export function SelectSheet({
  open,
  onClose,
  title,
  subtitle,
  items,
  onPick,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  items: string[]
  onPick: (value: string) => void
}) {
  return (
    <Sheet open={open} onClose={onClose}>
      <SelectSheetBody
        title={title}
        subtitle={subtitle}
        items={items}
        onPick={(v) => {
          onPick(v)
          onClose()
        }}
      />
    </Sheet>
  )
}

/** Where a toast sits: just below the status bar, overlapping the header — the
 *  design drops them in from the top, not up from the bottom. */
export function useToastTop() {
  const device = useDevice()
  return device.safeTop + 8
}

/** Slides a PillToast down from above the status bar. */
export function ToastLayer({
  toast,
  onClose,
}: {
  toast: { tone: ToastTone; title: string } | null
  onClose: () => void
}) {
  const top = useToastTop()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="absolute inset-x-0 z-40 flex justify-center px-[16px]"
          style={{ top }}
          initial={{ y: -(top + 72), opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -(top + 72), opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        >
          <PillToast tone={toast.tone} onClose={onClose}>
            {toast.title}
          </PillToast>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---- Keypad ------------------------------------------------------------ */

const KEYS: Array<[string, string]> = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
]

/** The iOS numeric keypad from the design (node 19990:47446): 238px tall,
 *  Keyboard/Light #d4d6dc, 46px keys with the digit at the top and the letter
 *  row beneath. The delete glyph is the exported asset. */
export function Keypad({
  onDigit,
  onBackspace,
}: {
  onDigit: (d: string) => void
  onBackspace: () => void
}) {
  const device = useDevice()
  const key =
    'relative h-[46px] flex-1 rounded-[5px] bg-[#fcfcfe] drop-shadow-[0px_1px_0px_rgba(0,0,0,0.35)] transition active:bg-[#e6e7ea]'
  const digit =
    'absolute inset-x-0 top-[2.17%] bottom-[32.61%] text-center text-[25px] leading-none tracking-[0.2912px] text-black keypad-font'
  const letters =
    'absolute inset-x-0 top-[63.04%] bottom-[10.87%] text-center text-[10px] leading-none tracking-[2px] text-black keypad-font'

  return (
    <div className="flex shrink-0 flex-col items-center bg-[#d4d6dc] px-[6px] pt-[6px]">
      <div className="flex w-full flex-col gap-[8px]">
        {[KEYS.slice(0, 3), KEYS.slice(3, 6), KEYS.slice(6, 9)].map((row, i) => (
          <div key={i} className="flex w-full items-center justify-center gap-[6px]">
            {row.map(([d, l]) => (
              <button key={d} className={key} onClick={() => onDigit(d)}>
                <span className={digit}>{d}</span>
                {l && <span className={letters}>{l}</span>}
              </button>
            ))}
          </div>
        ))}
        <div className="flex w-full items-start gap-[6px]">
          {/* The design leaves this key blank. */}
          <div className="h-[46px] flex-1 rounded-[5px]" />
          <button className={key} onClick={() => onDigit('0')}>
            <span className="absolute inset-x-0 top-[15.22%] bottom-[19.57%] text-center text-[25px] leading-none tracking-[0.2912px] text-black keypad-font">
              0
            </span>
          </button>
          <button
            className="relative h-[46px] flex-1 rounded-[5px] transition active:bg-[#bfc2c9]"
            onClick={onBackspace}
            aria-label="Delete"
          >
            <img
              alt=""
              src="/figma/key-remove.svg"
              className="absolute top-[calc(50%-1px)] left-[calc(50%+2.47px)] -translate-x-1/2 -translate-y-1/2"
              style={{ width: 23.062, height: 17 }}
            />
          </button>
        </div>
      </div>
      {/* Keyboard home bar. On keypad screens the indicator belongs to the
          keyboard — the screen must NOT also render <HomeIndicator />, or you
          get two bars stacked at the bottom edge. */}
      <div
        className="relative w-full shrink-0"
        style={{ height: device.safeBottom > 0 ? 22 : 8 }}
      >
        {device.safeBottom > 0 && (
          <div className="absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-[100px] bg-black" />
        )}
      </div>
    </div>
  )
}

export type ToastTone = 'info' | 'success' | 'error'

/** Per-tone badge fill and glyph. The glyphs are the Toast component's own
 *  exported vectors; their colour is a Figma variable, so it's applied here via
 *  MaskIcon rather than taken from the baked SVG fill. */
const TOAST_TONES: Record<
  ToastTone,
  { badge: string; glyph: string; color: string }
> = {
  info: { badge: '#f5f8ff', glyph: 'announcement-01', color: '#528bff' },
  success: { badge: '#f6fef9', glyph: 'check-circle', color: '#32d583' },
  error: { badge: '#fff3f0', glyph: 'toast-alert', color: '#d93128' },
}

/** Toast (node 15608:15006) — a 328-wide dark pill, always on GB-900 whatever
 *  the surface, with a 40px semantic badge and a single line of 14px white
 *  copy. This is the only toast in the product; nothing else should invent one. */
export function PillToast({
  children,
  tone = 'info',
  onClose,
}: {
  children: ReactNode
  tone?: ToastTone
  onClose?: () => void
}) {
  const t = TOAST_TONES[tone]
  return (
    <div
      className="flex w-full max-w-[328px] items-center justify-center gap-[12px] rounded-[99999px] bg-[#101828] p-[12px]
                 drop-shadow-[0px_12px_8px_rgba(13,12,12,0.08),0px_4px_3px_rgba(13,12,12,0.03)]"
    >
      <div
        className="flex size-[40px] shrink-0 items-center justify-center rounded-[32px]"
        style={{ backgroundColor: t.badge }}
      >
        <MaskIcon name={t.glyph} color={t.color} size={22} />
      </div>
      <div className="flex min-w-0 flex-1 items-center">
        <p className="max-h-[40px] overflow-hidden text-[14px] leading-[20px] text-white">
          {children}
        </p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss"
          className="shrink-0 pr-[4px] text-white/80 transition active:opacity-60"
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
            <path
              d="M5 5l10 10M15 5L5 15"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  )
}
