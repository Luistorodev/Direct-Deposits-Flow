import { useState } from 'react'
import { useDispatch, useFlow } from '../flow/store'
import { Icon } from '../ui/figma'
import {
  HomeIndicator,
  NavBar,
  OutlineButton,
  PrimaryButton,
  ScreenBody,
  Sheet,
  StatusBar,
} from '../ui/primitives'
import { PAY_LINK, RequestLinkPanel, ShareSheet } from './RequestQr'

type Link = {
  id: string
  amount: string
  meta: string
  /** "Request #03" — the reference the card carries under the date. */
  ref: string
  status: 'Awaiting' | 'Paid' | 'Expired'
}

/** The rows the design lists in each tab. */
const AWAITING: Link[] = [
  { id: 'r1', amount: '$ 10,000.00 USDc', meta: 'Expires in 19 hours', ref: 'Request #03', status: 'Awaiting' },
  { id: 'r2', amount: '$ 8,000.00 USDc', meta: 'Expires in 19 hours', ref: 'Request #02', status: 'Awaiting' },
  { id: 'r3', amount: '$ 500.00 USDc', meta: 'Expires in 42 minutes', ref: 'Request #01', status: 'Awaiting' },
]

const PAST: Link[] = [
  { id: 'p1', amount: '$ 2,000.00 USDc', meta: 'Paid Dec 20, 2024', ref: 'Request #03', status: 'Paid' },
  { id: 'p2', amount: '$ 1,250.00 USDc', meta: 'Paid Dec 14, 2024', ref: 'Request #02', status: 'Paid' },
  { id: 'p3', amount: '$ 300.00 USDc', meta: 'Expired Dec 2, 2024', ref: 'Request #01', status: 'Expired' },
]

const BADGE: Record<Link['status'], string> = {
  Awaiting: 'bg-purple-50 text-purple-600',
  Paid: 'bg-success-tint text-success',
  Expired: 'bg-fill text-warm-muted',
}

/** Request Payment / Gestionar Links (20025:24671) and Historial Solicitudes
 *  (20080:65798) — the same screen, switched by the filter chips. The link
 *  detail sheet is 20025:24763. */
export function RequestManage() {
  const { rpTab, sheet, rpQuery: query, rpEmpty } = useFlow()
  const dispatch = useDispatch()
  const [selected, setSelected] = useState<Link | null>(null)

  const seed = rpEmpty ? [] : rpTab === 'awaiting' ? AWAITING : PAST
  const rows = seed.filter((r) =>
    r.amount.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const copyLink = () => {
    // navigator.clipboard needs a secure context; the toast is the point here.
    navigator.clipboard?.writeText(`https://${PAY_LINK}`).catch(() => {})
    dispatch({ type: 'close-sheet' })
    dispatch({
      type: 'toast',
      toast: { id: 'copied', tone: 'success', title: 'Link copied to clipboard' },
    })
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar title="Request payment" onBack={() => dispatch({ type: 'back' })} />

      <ScreenBody>
        <div className="flex min-h-full flex-col gap-[32px] p-[16px]">
          <div className="flex flex-col gap-[16px]">
            <div className="flex flex-col gap-[8px]">
              <p className="text-[20px] leading-[24px] font-semibold text-[#0d0c0c]">
                Manage your links
              </p>
              <p className="text-[16px] leading-[24px] text-warm-ink">
                Here you can manage all your payment linkss
              </p>
            </div>

            <div className="flex flex-col gap-[12px]">
              {/* Input Search [Mobile] — GB-300 border on this screen. */}
              <div className="flex w-full items-center gap-[8px] rounded-[99999px] border border-line-strong bg-white px-[12px] py-[10px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
                <Icon name="search-sm" />
                <input
                  value={query}
                  onChange={(e) =>
                    dispatch({ type: 'set-rp-query', value: e.target.value })
                  }
                  placeholder="Search"
                  className="h-[24px] min-w-0 flex-1 text-[16px] leading-[24px] text-black outline-none placeholder:text-warm-muted"
                />
              </div>

              <div className="flex items-center gap-[9px]">
                <FilterChip
                  label="Awaiting payment"
                  active={rpTab === 'awaiting'}
                  onClick={() => dispatch({ type: 'set-rp-tab', tab: 'awaiting' })}
                />
                <FilterChip
                  label="Past requests"
                  active={rpTab === 'past'}
                  onClick={() => dispatch({ type: 'set-rp-tab', tab: 'past' })}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-[8px]">
            {rows.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setSelected(r)
                  dispatch({ type: 'open-sheet', sheet: 'rp-link-detail' })
                }}
                className="flex w-full flex-col items-center justify-center rounded-[8px] border border-[#eaecf0] bg-white p-[12px] transition active:bg-canvas"
              >
                <span className="flex w-full items-center pb-[4px]">
                  <span className="flex min-w-0 flex-1 flex-col items-start">
                    <span className="w-full truncate text-left text-[16px] leading-[22px] font-semibold text-ink">
                      {r.amount}
                    </span>
                    <span className="w-full truncate text-left text-[12px] leading-[16px] font-medium text-[#667085]">
                      {r.meta}
                    </span>
                    <span className="w-full truncate text-left text-[12px] leading-[16px] text-[#667085]">
                      {r.ref}
                    </span>
                  </span>
                  <span
                    className={`flex h-[20px] shrink-0 items-center justify-center rounded-[100px] px-[8px] py-[2px] text-[12px] leading-[16px] font-medium ${BADGE[r.status]}`}
                  >
                    {r.status}
                  </span>
                  <span className="flex shrink-0 items-center justify-center rounded-[32px] p-[8px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)]">
                    <Icon name="chevron-right" size={20} />
                  </span>
                </span>
              </button>
            ))}
            {!rows.length &&
              (query.trim() ? (
                <EmptyState
                  illustration="illus-file-search"
                  title={`No results for "${query.trim()}"`}
                  body="Try a different amount, name, or date."
                />
              ) : (
                <EmptyState
                  illustration="illus-empty-history"
                  title="No history yet"
                  body="Paid, expired, and canceled requests will show up here."
                />
              ))}
          </div>
        </div>
      </ScreenBody>

      <div className="flex shrink-0 flex-col items-center justify-center gap-[10px] p-[16px]">
        <PrimaryButton
          onClick={() => {
            dispatch({ type: 'clear-amount' })
            dispatch({ type: 'go', screen: 'rp-amount' })
          }}
        >
          <Icon name="plus" />
          New payment request
        </PrimaryButton>
      </div>

      <HomeIndicator />

      {/* Detalle Link (Bottom Sheet) — node 20025:24763. The sheet instances
          the same "btnsheet-qr" block as the QR screen, then closes with the
          outline "Back to home". */}
      <Sheet
        open={sheet === 'rp-link-detail'}
        onClose={() => dispatch({ type: 'close-sheet' })}
      >
        {selected && (
          <div className="flex flex-col gap-[16px] px-[16px] pt-[4px] pb-[8px]">
            <RequestLinkPanel
              amount={selected.amount}
              reference={selected.ref}
              onCopy={copyLink}
              onShare={() => dispatch({ type: 'open-sheet', sheet: 'rp-share' })}
            />

            <OutlineButton
              onClick={() =>
                dispatch({ type: 'debug-jump', patch: { screen: 'dashboard' } })
              }
            >
              Back to home
            </OutlineButton>
          </div>
        )}
      </Sheet>

      {/* Share link opens the same OS share sheet the QR screen uses. */}
      <ShareSheet
        open={sheet === 'rp-share'}
        onClose={() => dispatch({ type: 'close-sheet' })}
        onCopy={copyLink}
      />
    </div>
  )
}

/** The empty states from Request Payment / Empty State (20339:32868) and
 *  Empty State / Sin resultados de busqueda (20339:32984): an 80px
 *  illustration at 40% over Title sm + Body md, centred in the list area.
 *
 *  The design draws the "No history yet" copy while the Awaiting chip is
 *  selected. Kept verbatim rather than inventing a per-tab variant. */
function EmptyState({
  illustration,
  title,
  body,
}: {
  illustration: 'illus-empty-history' | 'illus-file-search'
  title: string
  body: string
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-[4px]">
      <img
        alt=""
        src={`/figma/${illustration}.png`}
        className="size-[80px] object-cover opacity-40"
      />
      <p className="w-full truncate text-center text-[16px] leading-[22px] font-semibold text-[#667085]">
        {title}
      </p>
      <p className="w-full text-center text-[14px] leading-[20px] text-[#667085]">
        {body}
      </p>
    </div>
  )
}

/** Filter Chip [Mobile] — Blue/100 fill with a Blue/600 border when active. */
function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex max-w-[240px] items-center justify-center gap-[4px] rounded-[32px] border px-[16px] py-[8px]
                  text-[14px] leading-[20px] font-medium transition ${
                    active
                      ? 'border-[#374dc6] bg-[#dbe5ff] text-[#374dc6]'
                      : 'border-line bg-canvas text-warm-ink'
                  }`}
    >
      {label}
    </button>
  )
}
