import type { ReactNode } from 'react'
import { CURRENCY, formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { TX } from '../flow/transaction'
import {
  HomeIndicator,
  OutlineButton,
  PrimaryButton,
  ScreenBody,
  StatusBar,
} from '../ui/primitives'

/** Add Funds / Pantalla Depósito en Proceso (19997:52017) and Pantalla
 *  Depósito Fallido (19997:53701) — one template, two states. */
export function Outcome({ variant }: { variant: 'processing' | 'failed' }) {
  const { amountRaw, method, entry, rateTick } = useFlow()
  const dispatch = useDispatch()
  const m = method ?? 'cop'
  const { send, receive, rate, fee } = quote(m, amountRaw, entry, rateTick)
  const source = CURRENCY[m]

  const paid =
    m === 'cop'
      ? `${formatCop(send)} COP`
      : `${formatAmount(send)} ${source.code}`

  const goHome = () => {
    dispatch({
      type: 'debug-jump',
      patch: {
        screen: 'dashboard',
        status: variant,
        depositInFeed: true,
        toast:
          variant === 'processing'
            ? {
                id: 'processing',
                tone: 'info',
                title: 'Your deposit is on its way',
              }
            : {
                id: 'failed',
                tone: 'error',
                title: 'We couldn’t complete your deposit',
              },
      },
    })
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-canvas">
      {/* The blurred glow the design parks at the bottom of the frame. */}
      <img
        alt=""
        src="/figma/glow-ellipse.svg"
        className="pointer-events-none absolute bottom-[-100px] left-[68px] size-[203px]"
      />

      <div className="relative flex h-full flex-col">
        <StatusBar />

        <ScreenBody>
          <div className="flex min-h-full flex-col items-center justify-center gap-[24px] p-[16px]">
            {variant === 'processing' ? (
              <img
                alt=""
                src="/figma/illus-in-process.svg"
                className="h-[80px] w-[53px] shrink-0"
              />
            ) : (
              <img
                alt=""
                src="/figma/illus-failed.svg"
                className="size-[119px] shrink-0"
              />
            )}

            <div className="flex w-full flex-col gap-[12px] text-center">
              <p className="text-[24px] leading-[28px] font-semibold text-ink">
                {variant === 'processing'
                  ? 'Your deposit is on its way'
                  : "We couldn't complete your deposit"}
              </p>
              <p className="text-[14px] leading-[20px] font-medium text-muted">
                {variant === 'processing'
                  ? "We got your payment and we're processing the conversion. This usually takes a few minutes."
                  : 'No money was charged. Your Colombian pesos are still in your bank account.'}
              </p>
            </div>

            <DetailsCard>
              {variant === 'processing' ? (
                <>
                  <DetailRow label="Amount paid:" value={paid} accent />
                  <DetailRow
                    label="Amount to receive:"
                    value={`${formatAmount(receive)} USDc`}
                    accent
                  />
                  <DetailRow
                    label="Exchange rate:"
                    value={
                      m === 'cop'
                        ? `1 USDc = ${formatCop(rate)} COP`
                        : `1 ${source.code} = 1 USDc`
                    }
                  />
                  <DetailRow
                    label="Fee:"
                    value={fee ? `${formatAmount(fee)} USDc` : 'No fee'}
                  />
                  <DetailRow label="Date & time:" value={TX.dateTime} />
                  <DetailRow label="Transaction ID:" value={TX.id} />
                </>
              ) : (
                <>
                  <DetailRow label="Attempted:" value={paid} accent />
                  <DetailRow label="Date & time:" value={TX.dateTime} />
                  <DetailRow label="ID Transaction:" value={TX.id} />
                </>
              )}
            </DetailsCard>
          </div>
        </ScreenBody>

        <div className="flex shrink-0 flex-col items-center justify-end gap-[10px] p-[16px]">
          {variant === 'processing' ? (
            <PrimaryButton size="md" onClick={goHome}>
              Got it
            </PrimaryButton>
          ) : (
            <>
              <PrimaryButton
                size="md"
                onClick={() => dispatch({ type: 'go', screen: 'review' })}
              >
                Try again
              </PrimaryButton>
              <OutlineButton onClick={goHome}>Talk to our team</OutlineButton>
            </>
          )}
        </div>

        <HomeIndicator />
      </div>
    </div>
  )
}

/** "Details Container" — white card, 20px radius, 13px row gap. */
function DetailsCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center justify-end gap-[13px] rounded-[20px] border border-line bg-white px-[12px] py-[16px]">
      {children}
    </div>
  )
}

/** `accent` renders the value in Feedback/Info, as the money rows do. */
function DetailRow({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="flex w-full items-center justify-between gap-[8px]">
      <p className="min-w-0 flex-1 text-[14px] leading-[20px] font-medium text-muted">
        {label}
      </p>
      <p
        className={`min-w-0 flex-1 text-right text-[14px] leading-[20px] font-medium ${
          accent ? 'text-[#374dc6]' : 'text-ink'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
