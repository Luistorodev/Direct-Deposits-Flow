import { useEffect, useState } from 'react'
import { BANKS } from '../flow/banks'
import { CURRENCY, formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { InputSelect, SummaryRow, SwipeButton } from '../ui/controls'
import {
  HomeIndicator,
  NavBar,
  ScreenBody,
  SelectSheet,
  StatusBar,
} from '../ui/primitives'

/** How long a quoted rate is held before it is re-quoted. */
const HOLD_SECONDS = 60
/** How long the re-quote itself takes — long enough to read, and the swipe is
 *  disarmed for exactly this window so nothing is confirmed against a rate
 *  that is already being replaced. */
const REQUOTE_MS = 600

/** Add Funds / Revisión Depósito — nodes 20081:344202 (no bank) and
 *  19997:51862 (Bancolombia), with the bank SelectSheet from 20081:344474.
 *  This screen's title uses the warm ramp (#0d0c0c / #423d3e). */
export function Review() {
  const { amountRaw, method, bank, sheet, entry, rateTick } = useFlow()
  const dispatch = useDispatch()
  const m = method ?? 'cop'
  const { send, receive, rate, fee } = quote(m, amountRaw, entry, rateTick)
  const source = CURRENCY[m]

  const [secondsLeft, setSecondsLeft] = useState(HOLD_SECONDS)
  const [requoting, setRequoting] = useState(false)

  // The hold ticks down while this screen is mounted; at zero it flips into
  // the re-quote. Kept apart from the re-quote's own timer below, so that
  // flipping the flag doesn't tear down the timer that finishes the job.
  useEffect(() => {
    if (requoting) return
    if (secondsLeft <= 0) {
      setRequoting(true)
      return
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [secondsLeft, requoting])

  // The re-quote itself: swap the rate, say so, restart the hold. It happens
  // in place — the user keeps the bank and the amount they entered, because
  // nothing has been committed yet. The swipe is the commitment.
  useEffect(() => {
    if (!requoting) return
    const t = setTimeout(() => {
      dispatch({ type: 'requote' })
      dispatch({
        type: 'toast',
        toast: { id: 'requote', tone: 'info', title: 'Exchange rate updated' },
      })
      setSecondsLeft(HOLD_SECONDS)
      setRequoting(false)
    }, REQUOTE_MS)
    return () => clearTimeout(t)
  }, [requoting, dispatch])

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar title="Add funds" onBack={() => dispatch({ type: 'back' })} />

      <ScreenBody>
        <div className="flex min-h-full flex-col gap-[32px] p-[16px]">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[20px] leading-[24px] font-semibold text-[#0d0c0c]">
              Review your deposit
            </p>
            <p className="text-[16px] leading-[24px] text-warm-ink">
              Check the details before you pay.
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-[32px]">
            <InputSelect
              label="Pay from"
              value={bank?.name}
              placeholder="Select your bank"
              onClick={() => dispatch({ type: 'open-sheet', sheet: 'bank-picker' })}
            />

            <div className="flex flex-col gap-[12px]">
              <SummaryRow
                label="You pay:"
                value={
                  m === 'cop'
                    ? `$${formatCop(send)} COP`
                    : `$${formatAmount(send)} ${source.code}`
                }
              />
              <SummaryRow
                label="You'll receive:"
                value={`$${formatAmount(receive)} USDc`}
              />
              <SummaryRow
                label="Exchange rate:"
                value={
                  requoting ? (
                    <span className="inline-block h-[14px] w-[132px] animate-pulse rounded-[6px] bg-line align-middle" />
                  ) : m === 'cop' ? (
                    `$${formatCop(rate)} COP = 1 USDc`
                  ) : (
                    `$1.00 ${source.code} = 1 USDc`
                  )
                }
              />
              <SummaryRow
                label="Fee:"
                value={fee ? `$${formatAmount(fee)} USDc` : 'No fee'}
              />
              <SummaryRow label="Destination:" value="Personal Account" />
            </div>
          </div>
        </div>
      </ScreenBody>

      {/* CTA block — the rate hold sits directly above the swipe, so the
          countdown is in view at the moment of commitment. The swipe only
          arms once a bank is picked. */}
      <div className="flex shrink-0 flex-col items-center justify-center gap-[10px] p-[16px]">
        <RateHold seconds={secondsLeft} requoting={requoting} />
        <SwipeButton
          label="Continue to payment"
          disabled={!bank || requoting}
          onConfirm={() => {
            dispatch({ type: 'set-status', status: 'processing' })
            dispatch({ type: 'deposit-created' })
            dispatch({ type: 'go', screen: 'processing' })
          }}
        />
      </div>

      <HomeIndicator />

      <SelectSheet
        open={sheet === 'bank-picker'}
        onClose={() => dispatch({ type: 'close-sheet' })}
        title="Select your bank"
        subtitle="You'll be redirected to complete the payment"
        items={BANKS.map((b) => b.name)}
        onPick={(name) => {
          const picked = BANKS.find((b) => b.name === name)
          if (picked) dispatch({ type: 'pick-bank', bank: picked })
        }}
      />
    </div>
  )
}

/** How long the quoted rate is still good for, centred over the CTA. Goes blue
 *  under 10s so the refresh doesn't arrive unannounced, and says what is about
 *  to happen rather than leaving the user to infer it from a bare timer. */
function RateHold({
  seconds,
  requoting,
}: {
  seconds: number
  requoting: boolean
}) {
  const urgent = !requoting && seconds <= 10
  return (
    <div className="flex w-full flex-col items-center gap-[6px] pb-[2px]">
      <span
        className={`flex items-center gap-[4px] rounded-[100px] px-[10px] py-[4px] text-[14px] leading-[20px] font-medium transition-colors ${
          urgent ? 'bg-[#dbe5ff] text-[#374dc6]' : 'bg-fill text-warm-ink'
        }`}
      >
        <svg viewBox="0 0 16 16" className="size-[14px]" aria-hidden>
          <circle
            cx="8"
            cy="8"
            r="6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.35"
          />
          <path
            d="M8 8V4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        {requoting ? 'Updating…' : formatHold(seconds)}
      </span>
      <p className="w-full text-center text-[12px] leading-[16px] text-warm-muted">
        {requoting
          ? 'Getting you a fresh exchange rate.'
          : 'This rate is held for 60 seconds. When the timer runs out we’ll refresh it automatically.'}
      </p>
    </div>
  )
}

function formatHold(seconds: number) {
  const s = Math.max(0, seconds)
  return `0:${String(s).padStart(2, '0')}`
}
