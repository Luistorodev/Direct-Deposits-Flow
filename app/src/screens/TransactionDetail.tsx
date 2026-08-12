import type { ReactNode } from 'react'
import { CURRENCY, formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { TX } from '../flow/transaction'
import type { TxStatus } from '../flow/types'
import { Icon } from '../ui/figma'
import {
  HomeIndicator,
  NavBar,
  ScreenBody,
  StatusBar,
} from '../ui/primitives'

/** Detalle Transacción — nodes 19997:53301 (completed), 19999:55580 (failed)
 *  and 20081:345224 / 20081:345462 (COP variants). One template, keyed by the
 *  flow's status. */
/** The featured icon reads "money in", so its tint is the same green in every
 *  state — only the status label changes colour. (The Fallido frame,
 *  19999:55580, draws the green circle too.) */
const IN_TINT = 'bg-[#ecfdf3]'

const TONE: Record<
  TxStatus,
  { sign: string; signColor: string; status: string; statusColor: string }
> = {
  completed: {
    sign: '+ ',
    signColor: 'text-[#027948]',
    status: 'Completed',
    statusColor: 'text-[#137030]',
  },
  processing: {
    sign: '',
    signColor: '',
    status: 'Processing',
    statusColor: 'text-[#374dc6]',
  },
  failed: {
    sign: '',
    signColor: '',
    status: 'Failed',
    statusColor: 'text-danger-strong',
  },
}

export function TransactionDetail() {
  const { amountRaw, method, status, entry, rateTick } = useFlow()
  const dispatch = useDispatch()
  const m = method ?? 'cop'
  const { send, receive, rate, fee } = quote(m, amountRaw, entry, rateTick)
  const source = CURRENCY[m]
  const tone = TONE[status]

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar
        title="Transaction details"
        onBack={() => dispatch({ type: 'back' })}
      />

      <ScreenBody>
        <div className="flex flex-col items-center gap-[24px] px-[16px] pt-[24px] pb-[16px]">
          {/* Header block */}
          <div className="flex w-full flex-col items-center gap-[4px]">
            <div className="flex w-full flex-col items-center gap-[4px]">
              <div className={`relative size-[60px] rounded-[100px] ${IN_TINT}`}>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <Icon name="arrow-narrow-down-left" />
                </div>
              </div>
              <p className="w-full text-center text-[16px] leading-[24px] font-medium text-muted">
                COP deposit
              </p>
            </div>
            <p className="w-full text-center text-[24px] leading-[28px] font-semibold text-ink">
              {tone.sign && <span className={tone.signColor}>{tone.sign}</span>}
              <span>${formatAmount(receive)} USDc</span>
            </p>
          </div>

          {/* Status card */}
          <DetailCard>
            <Row
              label="Status:"
              value={
                <span
                  className={`max-w-[240px] rounded-[16px] text-center ${tone.statusColor}`}
                >
                  {tone.status}
                </span>
              }
            />
            <Row label="Date & time:" value={TX.dateTime} />
            <Row label="Transaction ID:" value={TX.id} />
          </DetailCard>

          {/* Money card */}
          <DetailCard>
            <Row
              label={`Amount in ${source.code} paid:`}
              value={
                m === 'cop'
                  ? `$${formatCop(send)} COP`
                  : `$${formatAmount(send)} ${source.code}`
              }
            />
            <Row
              label="Rate:"
              value={
                m === 'cop'
                  ? `1 USDc = $ ${formatCop(rate)} COP`
                  : `1 ${source.code} = 1 USDc`
              }
            />
            <Row
              label="Fee:"
              value={fee ? `$${formatAmount(fee)} USDc` : 'No fee'}
            />
          </DetailCard>

          {/* Actions */}
          <ActionCard icon="share-07" label="Share receipt" />
          <ActionCard icon="headphones-02" label="Talk to our team" />

          <img
            alt="Ontop"
            src="/figma/ontop-logo.png"
            className="mt-[16px] h-[12px] w-[95px] object-cover opacity-[0.67]"
          />
        </div>
      </ScreenBody>

      <HomeIndicator />
    </div>
  )
}

function DetailCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-[12px] rounded-[20px] border border-line bg-white px-[12px] py-[16px]">
      {children}
    </div>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex w-full items-center justify-between gap-[8px]">
      <p className="min-w-0 flex-1 text-[14px] leading-[20px] font-medium text-muted">
        {label}
      </p>
      <p className="shrink-0 text-right text-[14px] leading-[20px] font-medium text-ink">
        {value}
      </p>
    </div>
  )
}

/** The "Share receipt" / "Talk to our team" rows are single-cell cards with a
 *  GB-300 border, unlike the summary cards above. */
function ActionCard({
  icon,
  label,
}: {
  icon: 'share-07' | 'headphones-02'
  label: string
}) {
  return (
    <button className="flex w-full items-center justify-between overflow-clip rounded-[20px] border border-[#eaecf0] bg-white px-[16px] py-[16px] transition active:bg-canvas">
      <span className="flex min-w-0 flex-1 items-center gap-[12px]">
        <span className="relative size-[40px] shrink-0 rounded-[8px] bg-line-soft">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Icon name={icon} />
          </span>
        </span>
        <span className="min-w-0 flex-1 truncate text-left text-[14px] leading-[20px] font-medium text-warm-ink">
          {label}
        </span>
      </span>
      <span className="flex shrink-0 items-center px-[8px] py-[8px]">
        <Icon name="chevron-right" />
      </span>
    </button>
  )
}
