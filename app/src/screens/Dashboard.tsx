import type { ReactNode } from 'react'
import { formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import type { TxStatus } from '../flow/types'
import { HomeIndicator, ScreenBody, StatusBar } from '../ui/primitives'
import { FlagUS, Icon, UsdcMark } from '../ui/figma'

/** The feed labels the revamped Dashboard/Home uses. Not the same words as the
 *  transaction detail screen: the row says "In progress" / "Cancelled". */
const STATUS_LABEL: Record<TxStatus, string> = {
  processing: 'In progress',
  failed: 'Cancelled',
  completed: 'Completed',
}

/** The account balances the frames draw. Total = payroll + personal, which is
 *  why Home reads 3,390.50 before a deposit and 3,554.68 after a 164.18 one. */
const PAYROLL = 2150
const PERSONAL = 1240.5

/** Home — the revamped Dashboard/Home component (instance 20339:32337, as it
 *  appears in Toast Depósito en Proceso, Dashboard Depósito Completado, Toast
 *  Depósito Fallido and Dashboard Post-Depósito). Warm neutral ramp
 *  (#423d3e / #776e6f), not the gray-blue one the add-funds flow uses.
 *
 *  One component covers every Home frame: the feed, the balance and the row's
 *  status are what actually differ between them.
 *
 *  Note: "Home / Dashboard Principal" (19896:62436) is still pinned to the
 *  pre-revamp component in Figma — two cards, four tabs, no paycheck banner.
 *  The prototype renders every Home state with the revamped component and
 *  keeps the fresh-account feed for the entry state. */
export function Dashboard() {
  const dispatch = useDispatch()
  const { status, amountRaw, method, depositInFeed, entry, rateTick } = useFlow()
  const deposit = quote(method ?? 'cop', amountRaw, entry, rateTick)

  // Once a deposit lands it shows up in the USDc account and in the total.
  const landed = depositInFeed && status === 'completed' ? deposit.receive : 0
  const personal = PERSONAL + landed
  const total = PAYROLL + personal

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
          <div className="flex size-[40px] shrink-0 items-center justify-center rounded-[200px] bg-black text-[14px] font-semibold text-white">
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
                  <p className="text-[18px] leading-[22px] font-semibold tracking-[-0.36px] text-warm-ink">
                    {formatAmount(total)} USD
                  </p>
                  <p className="text-[10px] leading-[14px] font-medium text-warm-muted">
                    All accounts
                  </p>
                </div>
                <button className="flex size-[36px] shrink-0 items-center justify-center rounded-[32px] border border-line-strong bg-white drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
                  <Icon name="eye" />
                </button>
              </div>
            </div>

            {/* Currency cards — 193px each, so the row overflows the 328px
                column and scrolls, as in the design. */}
            <div className="no-scrollbar -mx-[16px] flex gap-[12px] overflow-x-auto px-[16px]">
              <CurrencyCard
                tag="Payroll account"
                tagIcon={<FlagUS size={16} />}
                amount={formatAmount(PAYROLL)}
                footer="USD"
              />
              <CurrencyCard
                tag="Future fund"
                tagIcon={<FlagUS size={16} />}
                amount="0.00"
                footer="Earn up to 3%APY"
                footerIcon={<Icon name="trend-up-01" size={14} />}
                footerTone="success"
              />
              <CurrencyCard
                tag="Personal account"
                tagIcon={<UsdcMark size={16} />}
                amount={formatAmount(personal)}
                footer="USDc account"
              />
              <AddAccountCard />
            </div>

            {/* Actions — Send / Add funds / more */}
            <div className="flex h-[44px] items-center gap-[8px]">
              <button className="flex h-[44px] flex-1 items-center justify-center gap-[6px] rounded-[100px] bg-brand px-[20px] text-[14px] leading-[20px] font-medium text-white transition active:scale-[0.98]">
                <Icon name="send-01" />
                Send
              </button>
              <button
                onClick={() => dispatch({ type: 'go', screen: 'add-funds' })}
                className="flex h-[44px] flex-1 items-center justify-center gap-[6px] rounded-[100px] bg-brand-ink px-[20px] text-[14px] leading-[20px] font-medium text-white transition active:scale-[0.98]"
              >
                <Icon name="plus-sm" />
                Add funds
              </button>
              <button
                aria-label="More"
                className="flex shrink-0 items-center justify-center rounded-[32px] border border-[#d0d5dd] bg-white p-[12px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)] transition active:scale-[0.98]"
              >
                <Icon name="dots-horizontal" size={20} />
              </button>
            </div>

            {/* Transactions */}
            <div className="flex flex-col gap-[16px] overflow-clip rounded-[20px] border border-line-soft bg-white px-[16px] py-[16px]">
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
                  titleRamp="cool"
                  status={STATUS_LABEL[status]}
                  statusTone={status}
                  amount={`${formatAmount(deposit.receive)} USDc`}
                  local={`${formatCop(deposit.send)} COP`}
                  amountTone={status === 'failed' ? 'neutral' : 'in'}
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
                amount="-90,000 [USD]"
                negative
              />
            </div>

            {/* Paycheck advance — "Need extra cash?" */}
            <div className="flex flex-col gap-[13px]">
              <p className="text-[16px] leading-[22px] font-semibold text-warm-ink">
                {'{{Name}}'}, access your paycheck now
              </p>
              <PaycheckBanner />
            </div>

            {/* Braze banner slot — the design ships this as a 328×95
                placeholder, not real creative. */}
            <div className="relative flex h-[95px] items-center justify-center rounded-[8px] bg-[#eff1f3]">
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

            {/* The isologo the frame parks between the content and the tab
                bar. */}
            <div className="flex justify-center pt-[8px]">
              <img
                alt="Ontop"
                src="/figma/ontop-isologo.svg"
                className="h-[32px] w-[45px] opacity-60"
              />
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
    <div className="flex h-[107px] w-[193px] shrink-0 flex-col justify-between gap-[8px] rounded-[12px] border border-line-soft bg-white p-[8px]">
      <div className="flex w-fit items-center gap-[4px] rounded-[16px] border border-line bg-canvas p-[4px]">
        {tagIcon}
        <span className="text-[10px] leading-[14px] font-medium text-warm-ink">
          {tag}
        </span>
      </div>
      <div className="flex flex-col gap-[4px]">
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

/** "Entity Card / Empty" — the last card in the row: add another account. */
function AddAccountCard() {
  return (
    <button className="flex h-[107px] w-[193px] shrink-0 flex-col items-start justify-end gap-[4px] rounded-[12px] border border-line-soft bg-white p-[8px] text-left transition active:bg-canvas">
      <span className="flex items-center justify-center rounded-[32px] p-[8px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
        <Icon name="plus-circle" />
      </span>
      <span className="text-[14px] leading-[20px] font-medium text-warm-muted">
        Add new account
      </span>
    </button>
  )
}

/** "Banner" — the paycheck-advance card: copy on the left, the gradient strip
 *  and coin render parked on the right, both exported from Figma. */
function PaycheckBanner() {
  return (
    <div className="relative h-[78px] w-full overflow-clip rounded-[12px] border border-line-soft bg-white">
      <div className="pointer-events-none absolute top-0 right-0 h-full w-[193px] overflow-hidden">
        <div className="absolute top-0 left-[-167px] h-[78px] w-[359px]">
          <img
            alt=""
            src="/figma/card-bg-1.png"
            className="absolute inset-0 size-full object-cover"
          />
          <div
            className="absolute inset-0 opacity-40 mix-blend-overlay"
            style={{
              backgroundImage: 'url(/figma/card-bg-2.png)',
              backgroundSize: '512px 512px',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to left, rgba(243,244,246,0) 79.3%, #f3f4f6 100%)',
            }}
          />
        </div>
      </div>
      <img
        alt=""
        src="/figma/banner-bg.png"
        className="pointer-events-none absolute top-0 right-[2px] size-[96px] object-cover"
      />
      <p className="absolute top-[8px] left-[20px] text-[18.44px] leading-[24.59px] font-semibold text-warm-ink">
        Need extra cash?
      </p>
      <button className="absolute top-[38px] left-[8px] flex w-[177px] items-center justify-center rounded-[32px] bg-[#9747ff] px-[8px] py-[6px] text-[10px] leading-[14px] font-semibold text-white drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)] transition active:scale-[0.98]">
        Request now
      </button>
    </div>
  )
}

/** "Money_mov_Cell" — the transaction row. */
function TxRow({
  tone,
  title,
  titleRamp = 'warm',
  status,
  statusTone = 'completed',
  amount,
  amountTone = 'neutral',
  negative,
  local,
  onClick,
}: {
  tone: 'in' | 'out'
  title: string
  /** The deposit row is drawn on the gray-blue ramp, the rest on the warm one
   *  — the file is mid-migration, so both are in the same card. */
  titleRamp?: 'warm' | 'cool'
  status: string
  statusTone?: TxStatus
  amount: string
  amountTone?: 'in' | 'neutral'
  /** Renders the leading minus in the danger colour, as the Amazon row does. */
  negative?: boolean
  local?: string
  onClick?: () => void
}) {
  const statusColor = {
    processing: 'text-[#374dc6]',
    failed: 'text-danger-strong',
    completed: 'text-success',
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
        <span
          className={`w-full truncate text-[14px] leading-[20px] font-medium ${
            titleRamp === 'cool' ? 'text-ink' : 'text-warm-ink'
          }`}
        >
          {title}
        </span>
        <span className={`text-[12px] leading-[16px] font-medium ${statusColor}`}>
          {status}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span
          className={`text-[14px] leading-[20px] font-medium ${
            amountTone === 'in' ? 'text-success-deep' : 'text-warm-ink'
          } ${
            // A cancelled deposit is struck through, as the Fallido frame shows.
            statusTone === 'failed' ? 'line-through decoration-1' : ''
          }`}
        >
          {negative ? (
            <>
              <span className="text-danger-strong">-</span>
              {amount.replace(/^-/, '')}
            </>
          ) : (
            amount
          )}
        </span>
        {local && (
          <span className="text-[12px] leading-[16px] text-muted">{local}</span>
        )}
      </span>
    </button>
  )
}

/** Five tabs; only the active one is labelled, and it carries a rule above it.
 *  `name` is a key/aria label — the design only renders the active one. */
const TABS = [
  { name: 'Home', icon: 'home-05' },
  { name: 'Cards', icon: 'credit-card-02' },
  { name: 'Move', icon: 'switch-horizontal-01' },
  { name: 'Grow', icon: 'rocket-02' },
  { name: 'Perks', icon: 'stars-01' },
] as const

function TabBar() {
  return (
    <div className="flex shrink-0 items-stretch justify-between border-t border-line bg-white">
      {TABS.map((t, i) => (
        <button
          key={t.name}
          aria-label={t.name}
          className={`relative flex flex-1 flex-col items-center justify-center gap-[4px] py-[8px] ${
            i === 0
              ? 'border-t-[3px] border-brand pt-[5px] text-brand'
              : 'text-warm-muted'
          }`}
        >
          <Icon name={t.icon} />
          {i === 0 && (
            <span className="text-[12px] leading-[16px] font-medium">
              {t.name}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
