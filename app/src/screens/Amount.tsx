import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import {
  CURRENCY,
  MAX_AMOUNT,
  formatAmount,
  formatCop,
  quote,
} from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import {
  Keypad,
  NavBar,
  PillToast,
  PrimaryButton,
  ScreenBody,
  StatusBar,
  useToastTop,
} from '../ui/primitives'
import { FlagCO, FlagUS, Icon, UsdcCoin, UsdcMark } from '../ui/figma'

/** Add Funds / Cotización — node 19990:47587 (refs: skeleton, empty, filled,
 *  over-limit).
 *
 *  Either field is an input: the keypad drives whichever one is active, and
 *  the switch control (or tapping the other field) flips the direction. So the
 *  user can say "I want to send 200,000 COP" or "I want to receive 50 USDc". */
export function Amount() {
  const { amountRaw, method, loadingQuote, entry, rateTick } = useFlow()
  const dispatch = useDispatch()
  const m = method ?? 'cop'
  const { send, receive, rate, notice } = quote(m, amountRaw, entry, rateTick)
  const source = CURRENCY[m]
  const toastTop = useToastTop()

  // The skeleton resolves on its own, so loading is a real transition rather
  // than a state you get stuck in.
  useEffect(() => {
    if (!loadingQuote) return
    const t = setTimeout(
      () => dispatch({ type: 'set-loading-quote', value: false }),
      1400,
    )
    return () => clearTimeout(t)
  }, [loadingQuote, dispatch])

  const typedSomething = amountRaw !== ''
  // The documentation notice never gates Continue — it is advisory only, and
  // there is no minimum, so any amount above zero can go through.
  const canContinue = send > 0 && !loadingQuote

  return (
    <div className="relative flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar
        title="Add funds"
        onBack={() => dispatch({ type: 'back' })}
        onInfo={() => dispatch({ type: 'open-overlay', overlay: 'usdc-explainer' })}
      />

      <ScreenBody>
        <div className="flex flex-col gap-[24px] px-[16px] pt-[16px]">
          <div className="flex flex-col gap-[16px]">
            <p className="text-[20px] leading-[24px] font-semibold text-ink">
              How much would you like to add?
            </p>

            {loadingQuote ? (
              <QuoteSkeleton />
            ) : (
              <div className="relative flex flex-col gap-[4px]">
                <QuoteField
                  label="You send"
                  value={send > 0 ? formatAmount(send) : '0.00'}
                  dim={!typedSomething}
                  active={entry === 'send'}
                  currency={source.code}
                  mark={<MethodMark method={m} />}
                  onFocus={() => dispatch({ type: 'set-entry', entry: 'send' })}
                />
                <QuoteField
                  label="You'll receive"
                  value={formatAmount(receive)}
                  dim={!typedSomething}
                  active={entry === 'receive'}
                  currency="USDc"
                  mark={<UsdcMark />}
                  note={
                    m === 'cop'
                      ? `1 USDc = ${formatCop(rate)} COP · Updated just now`
                      : `1 ${source.code} = 1.00 USDc · Updated just now`
                  }
                  onFocus={() => dispatch({ type: 'set-entry', entry: 'receive' })}
                />

                {/* Switch control — flips which field the keypad drives. */}
                <button
                  onClick={() =>
                    dispatch({
                      type: 'set-entry',
                      entry: entry === 'send' ? 'receive' : 'send',
                    })
                  }
                  aria-label={
                    entry === 'send'
                      ? 'Enter the amount to receive instead'
                      : 'Enter the amount to send instead'
                  }
                  className="absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center rounded-[12px]
                             border-2 border-line bg-white px-[4px] py-[8px]
                             drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]
                             transition active:scale-90"
                  style={{ top: 'calc(50% - 9px)' }}
                >
                  <motion.span
                    className="flex size-[16px] items-center justify-center"
                    animate={{ rotate: entry === 'send' ? 90 : -90 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  >
                    <Icon name="switch-arrow" />
                  </motion.span>
                </button>
              </div>
            )}
          </div>

          <PrimaryButton
            disabled={!canContinue}
            onClick={() => dispatch({ type: 'go', screen: 'review' })}
          >
            Continue
          </PrimaryButton>
        </div>
      </ScreenBody>

      {/* The keypad carries the home indicator, so none is rendered here. */}
      <Keypad
        onDigit={(d) => dispatch({ type: 'digit', value: d })}
        onBackspace={() => dispatch({ type: 'backspace' })}
      />

      {/* Documentation notice — the design shows the dark pill toast over the
          header, not an inline field error. Same placement as every other
          toast, and it does not block the CTA. */}
      <AnimatePresence>
        {notice && (
          <motion.div
            className="absolute inset-x-0 z-30 flex justify-center px-[16px]"
            style={{ top: toastTop }}
            initial={{ y: -(toastTop + 72), opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -(toastTop + 72), opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <PillToast tone="info">
              {`Amounts over ${asLocal(MAX_AMOUNT, m, rate)} may need extra documentation`}
            </PillToast>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** The threshold, stated in whatever the user is paying with — so it moves
 *  with the rate in force rather than a baked-in one. */
function asLocal(usd: number, method: keyof typeof CURRENCY, rate: number) {
  return method === 'cop'
    ? `$${formatCop(usd * rate)} COP`
    : `$${formatAmount(usd)}`
}

/** "_Input currency exception Mobile - Web" — an amount field. The active one
 *  gets the brand border and a caret, so it's obvious which side the keypad is
 *  driving. */
function QuoteField({
  label,
  value,
  currency,
  mark,
  note,
  dim,
  active,
  onFocus,
}: {
  label: string
  value: string
  currency: string
  mark: React.ReactNode
  note?: string
  dim?: boolean
  active: boolean
  onFocus: () => void
}) {
  return (
    <button
      onClick={onFocus}
      className={`flex w-full items-center justify-between rounded-[12px] border bg-white p-[12px]
                  text-left drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)] transition-colors ${
                    active ? 'border-brand' : 'border-line-strong'
                  }`}
    >
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-[4px]">
        <span className="text-[14px] leading-[20px] text-ink">{label}</span>
        <span className="flex items-center">
          <span
            className={`text-[20px] leading-[24px] font-semibold ${
              dim ? 'text-line-strong' : 'text-ink'
            }`}
          >
            {value}
          </span>
          {active && (
            <motion.span
              className="ml-[2px] inline-block h-[22px] w-[2px] rounded-full bg-brand"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
            />
          )}
        </span>
        {note && (
          <span className="text-[10px] leading-[14px] text-[#004eeb]">{note}</span>
        )}
      </span>
      <span className="flex shrink-0 items-center justify-end gap-[8px] pl-[8px]">
        {mark}
        <span className="text-[16px] leading-[24px] text-muted">{currency}</span>
      </span>
    </button>
  )
}

function MethodMark({ method }: { method: keyof typeof CURRENCY }) {
  if (method === 'cop') return <FlagCO />
  if (method === 'us-bank') return <FlagUS />
  if (method === 'international') return <Icon name="globe-01" />
  return <UsdcCoin />
}

/** The quote loads before the user can type. */
function QuoteSkeleton() {
  const bar = 'animate-pulse rounded-[6px] bg-line'
  return (
    <div className="flex flex-col gap-[4px]">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="rounded-[12px] border border-line-strong bg-white p-[12px]"
        >
          <div className={`${bar} h-[14px] w-[72px]`} />
          <div className="mt-[8px] flex items-center justify-between">
            <div className={`${bar} h-[22px] w-[120px]`} />
            <div className={`${bar} h-[20px] w-[64px]`} />
          </div>
          {i === 1 && <div className={`${bar} mt-[8px] h-[10px] w-[168px]`} />}
        </div>
      ))}
    </div>
  )
}
