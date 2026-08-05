import type { ReactNode } from 'react'
import { formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import type { TxStatus } from '../flow/types'
import { HomeIndicator, ScreenBody, StatusBar } from '../ui/primitives'
import { FlagUS, Icon, UsdcMark } from '../ui/figma'

const STATUS_LABEL: Record<TxStatus, string> = {
  processing: 'Processing',
  failed: 'Failed',
  completed: 'Completed',
}

/** Home / Dashboard Principal — node 19896:62436. Uses the warm neutral ramp
 *  (#423d3e / #776e6f), not the gray-blue one the add-funds flow uses.
 *
 *  The same component covers the five other Home frames (the toast variants and
 *  the post-deposit one): the transaction feed and balance react to the flow,
 *  which is what actually differs between those frames. */
export function Dashboard() {
  const dispatch = useDispatch()
  const { status, amountRaw, method, depositInFeed } = useFlow()

  // Once a deposit lands, it shows up in the balance — otherwise this frame is
  // a fresh account at 0.00, exactly as the design draws it.
  const landed =
    depositInFeed && status === 'completed'
      ? quote(method ?? 'cop', amountRaw).receive
      : 0
  const balance = formatAmount(landed)

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-canvas">
      {/* "Shaula" — the warm wash. 528×485 at 35% opacity, parked mostly off
          the right edge (left: 75% + 46px), which is why the tint reads
          strongest in the top-right corner. */}
      <div
        className="pointer-events-none absolute h-[485px] w-[528px] opacity-35"
        style={{ left: 'calc(75% + 46px)', top: 29 }}
      >
        <img alt="" src="/figma/blob-146.svg" className="absolute inset-0 size-full" />
        <img alt="" src="/figma/blob-145.svg" className="absolute inset-0 size-full" />
        <img alt="" src="/figma/blob-144.svg" className="absolute inset-0 size-full" />
      </div>

      <div className="relative flex h-full flex-col">
        <StatusBar />

        {/* Header */}
        <div className="flex shrink-0 items-center gap-[12px] px-[16px] py-[8px]">
          <div className="flex size-[40px] shrink-0 items-center justify-center rounded-[200px] bg-warm-soft text-[14px] font-semibold text-white">
            AS
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[18px] leading-[22px] font-semibold text-warm-ink">
              Ana Smith
            </p>
            <p className="text-[12px] leading-[16px] font-medium text-warm-muted">
              @P2PTag
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-[8px]">
            <button className="flex size-[32px] items-center justify-center">
              <Icon name="shield-tick" />
            </button>
            <button className="relative flex size-[32px] items-center justify-center">
              <Icon name="bell-04" />
              <span className="absolute top-[2px] right-[2px] flex size-[16px] items-center justify-center rounded-full bg-danger text-[10px] leading-none font-semibold text-white">
                1
              </span>
            </button>
          </div>
        </div>

        <ScreenBody>
          <div className="flex flex-col gap-[24px] px-[16px] pt-[8px] pb-[16px]">
            {/* Total balance */}
            <div className="flex flex-col gap-[4px]">
              <div className="flex items-center gap-[4px]">
                <p className="text-[12px] leading-[16px] font-semibold text-warm-muted">
                  Total balance
                </p>
                <Icon name="info-circle-dash" size={14} />
              </div>
              <div className="flex items-start justify-between gap-[8px]">
                <div>
                  <p className="text-[18px] leading-[24px] font-semibold text-warm-ink">
                    {balance} USD
                  </p>
                  <p className="text-[10px] leading-[14px] font-medium text-faint">
                    All accounts
                  </p>
                </div>
                <button className="flex size-[32px] shrink-0 items-center justify-center rounded-[32px] border border-line bg-white drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
                  <Icon name="eye" />
                </button>
              </div>
            </div>

            {/* Currency cards — 193px each, so the second one is clipped by the
                328px column and the row scrolls, as in the design. */}
            <div className="no-scrollbar -mx-[16px] flex gap-[8px] overflow-x-auto px-[16px]">
              <CurrencyCard
                tag="Personal account"
                tagIcon={<UsdcMark size={16} />}
                amount={balance}
                footer="USDc"
              />
              <CurrencyCard
                tag="Future Fund"
                tagIcon={<FlagUS size={16} />}
                amount="0.00"
                footer="Earn up to 3% APY"
                footerIcon={<Icon name="trend-up-01" size={12} />}
                footerTone="success"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-[8px]">
              <button className="flex h-[48px] flex-1 items-center justify-center gap-[8px] rounded-[100px] bg-brand text-[16px] leading-[24px] font-medium text-white transition active:scale-[0.98]">
                <Icon name="send-01" />
                Send
              </button>
              <button
                onClick={() => dispatch({ type: 'go', screen: 'add-funds' })}
                className="flex h-[48px] flex-1 items-center justify-center gap-[8px] rounded-[100px] bg-brand-ink text-[16px] leading-[24px] font-medium text-white transition active:scale-[0.98]"
              >
                <Icon name="plus-sm" />
                Add funds
              </button>
            </div>

            {/* Transactions */}
            <div className="flex flex-col gap-[16px] overflow-clip rounded-[16px] border border-line bg-white px-[16px] py-[16px]">
              <div className="flex items-center justify-between gap-[8px]">
                <p className="text-[16px] leading-[22px] font-semibold text-warm-ink">
                  Transactions
                </p>
                <button className="text-[14px] leading-[20px] font-medium text-brand underline">
                  See all
                </button>
              </div>

              {depositInFeed ? (
                <TxRow
                  tone="in"
                  title="COP deposit"
                  status={STATUS_LABEL[status]}
                  statusTone={status}
                  amount={`${formatAmount(quote(method ?? 'cop', amountRaw).receive)} [USDc]`}
                  local={`${formatCop(quote(method ?? 'cop', amountRaw).send)} COP`}
                  amountTone={status === 'completed' ? 'in' : 'neutral'}
                  onClick={() =>
                    dispatch({ type: 'go', screen: 'transaction-detail' })
                  }
                />
              ) : (
                <TxRow
                  tone="in"
                  title="{Name} Reimbursement"
                  status="Completed"
                  amount="90,000 [USDc]"
                  amountTone="in"
                />
              )}
              <TxRow
                tone="out"
                title="Amazon"
                status="Completed"
                amount="-90,000 [USDc]"
              />
            </div>

            {/* Braze banner slot — the design ships this as a 328×95
                placeholder, not real creative. */}
            <div className="relative flex h-[95px] items-center justify-center rounded-[16px] bg-[#eff1f3]">
              <div className="flex flex-col items-center gap-[2px]">
                <img
                  alt=""
                  src="/figma/braze-placeholder.png"
                  className="size-[32px] object-contain"
                />
                <p className="text-[12px] leading-[16px] text-[#667085]">
                  Placeholder banner from braze
                </p>
                <p className="text-[10px] leading-[14px] text-[#98a2b3]">328x95</p>
              </div>
              <button
                aria-label="Dismiss"
                className="absolute top-[8px] right-[8px] flex size-[24px] items-center justify-center rounded-full bg-white text-warm-muted drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]"
              >
                <svg viewBox="0 0 20 20" width="12" height="12" aria-hidden>
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </ScreenBody>

        <TabBar />
        <HomeIndicator />
      </div>
    </div>
  )
}

/** "Currency Card" — 193px wide, 12px radius, chip over a big amount. */
function CurrencyCard({
  tag,
  tagIcon,
  amount,
  footer,
  footerIcon,
  footerTone = 'muted',
}: {
  tag: string
  tagIcon?: ReactNode
  amount: string
  footer: string
  footerIcon?: ReactNode
  footerTone?: 'muted' | 'success'
}) {
  return (
    <div className="flex h-[107px] w-[193px] shrink-0 flex-col justify-between gap-[8px] rounded-[12px] border border-line bg-white p-[8px]">
      <div className="flex w-fit items-center gap-[4px] rounded-[16px] border border-line bg-canvas px-[8px] py-[4px]">
        {tagIcon}
        <span className="text-[10px] leading-[14px] font-medium text-warm-muted">
          {tag}
        </span>
      </div>
      <div className="flex flex-col gap-[2px]">
        <p className="text-[24px] leading-[28px] font-semibold text-warm-ink">
          {amount}
        </p>
        <div className="flex items-center gap-[2px]">
          {footerIcon}
          <span
            className={`text-[10px] leading-[14px] font-medium ${
              footerTone === 'success' ? 'text-success-mid' : 'text-warm-muted'
            }`}
          >
            {footer}
          </span>
        </div>
      </div>
    </div>
  )
}

/** "Money_mov_Cell" — the transaction row. */
function TxRow({
  tone,
  title,
  status,
  statusTone = 'completed',
  amount,
  amountTone = 'neutral',
  local,
  onClick,
}: {
  tone: 'in' | 'out'
  title: string
  status: string
  statusTone?: TxStatus
  amount: string
  amountTone?: 'in' | 'neutral'
  local?: string
  onClick?: () => void
}) {
  const statusColor = {
    processing: 'text-brand',
    failed: 'text-danger',
    completed: 'text-success-mid',
  }[statusTone]

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-[12px] text-left transition active:opacity-60"
    >
      <span
        className={`flex size-[40px] shrink-0 items-center justify-center rounded-[100px] ${
          tone === 'in' ? 'bg-success-tint' : 'bg-danger-tint'
        }`}
      >
        <Icon name={tone === 'in' ? 'arrow-down-left' : 'arrow-narrow-up-right'} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className="w-full truncate text-[14px] leading-[20px] font-medium text-warm-ink">
          {title}
        </span>
        <span className={`text-[12px] leading-[16px] font-medium ${statusColor}`}>
          {status}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span
          className={`text-[14px] leading-[20px] font-medium ${
            amountTone === 'in' ? 'text-success-mid' : 'text-warm-ink'
          } ${
            // A failed deposit is struck through, as the Failed frame shows.
            statusTone === 'failed' ? 'line-through decoration-1' : ''
          }`}
        >
          {amount}
        </span>
        {local && (
          <span className="text-[12px] leading-[16px] text-warm-muted">{local}</span>
        )}
      </span>
    </button>
  )
}

/** Four tabs; only the active one is labelled, and it carries a rule above it. */
const TABS = [
  { name: 'Home', icon: 'home-05' },
  { name: 'Cards', icon: 'credit-card-02' },
  { name: 'Move', icon: 'switch-horizontal-01' },
  { name: 'Grow', icon: 'rocket-02' },
] as const

function TabBar() {
  return (
    <div className="flex shrink-0 items-stretch justify-around border-t border-line bg-white">
      {TABS.map((t, i) => (
        <button
          key={t.name}
          className={`relative flex flex-1 flex-col items-center gap-[2px] pt-[10px] pb-[6px] ${
            i === 0 ? 'text-brand' : 'text-warm-muted'
          }`}
        >
          {i === 0 && (
            <span className="absolute top-[-1px] right-[16px] left-[16px] h-[2px] rounded-full bg-brand" />
          )}
          <Icon name={t.icon} />
          {i === 0 && (
            <span className="text-[10px] leading-[14px] font-semibold">
              {t.name}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
