import { formatAmount, rawToNumber } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { Icon } from '../ui/figma'
import {
  HomeIndicator,
  OutlineButton,
  PrimaryButton,
  ScreenBody,
  Sheet,
  StatusBar,
} from '../ui/primitives'

export const PAY_LINK = 'ontop.com/pay/x7k2m9'

/** "btnsheet-qr" (10399:65793) — the block the QR screen and the link-detail
 *  bottom sheet both draw: the amount and its reference, the QR card, then the
 *  link / expiry card with the Share link CTA. Both places instance the same
 *  Figma component, so they share this one. */
export function RequestLinkPanel({
  amount,
  reference,
  expires = 'Dec 27 at 6:45 PM',
  onCopy,
  onShare,
}: {
  /** Already formatted, because the two frames label it differently. */
  amount: string
  reference: string
  expires?: string
  onCopy: () => void
  onShare: () => void
}) {
  return (
    <div className="flex w-full flex-col items-center gap-[12px]">
      <div className="flex w-full flex-col items-center gap-[2px] overflow-clip text-center">
        <p className="w-full text-[32px] leading-none font-semibold text-[#0d0c0c]">
          {amount}
        </p>
        <p className="w-full text-[14px] leading-none text-warm-ink">
          {reference}
        </p>
      </div>

      {/* QR card */}
      <div className="flex items-center rounded-[20px] border border-line-soft bg-white p-[12px] drop-shadow-[0px_12px_8px_rgba(13,12,12,0.08),0px_4px_3px_rgba(13,12,12,0.03)]">
        <img
          alt="Payment QR code"
          src="/figma/qr-code.png"
          className="size-[161px] rounded-tl-[20px] rounded-tr-[20px] rounded-br-[8px] rounded-bl-[1px] object-cover"
        />
      </div>
      <p className="w-full text-center text-[12px] leading-[16px] text-[#344054]">
        Scan to pay
      </p>

      {/* Link card */}
      <div className="flex w-full flex-col items-start gap-[10px] overflow-clip rounded-[16px] border border-line bg-white p-[12px]">
        <div className="flex w-full items-center justify-center">
          <div className="flex min-w-0 flex-1 flex-col items-start text-[14px] leading-[20px] font-medium">
            <p className="w-full text-ink">Payment link</p>
            <p className="w-full truncate text-[#004eeb]">{PAY_LINK}</p>
          </div>
          <button
            onClick={onCopy}
            aria-label="Copy link"
            className="flex shrink-0 items-center justify-center overflow-clip rounded-[32px] p-[8px] drop-shadow-[0px_1px_1px_rgba(13,12,12,0.05)] transition active:bg-canvas"
          >
            <Icon name="copy-06" />
          </button>
        </div>

        <div className="flex w-full items-center justify-center gap-[24px]">
          <div className="flex min-w-0 flex-1 flex-col items-start text-[14px] leading-[20px] font-medium">
            <p className="w-full text-ink">Expires</p>
            <p className="w-full text-muted">{expires}</p>
          </div>
        </div>

        <p className="w-full text-[12px] leading-[14px] text-warm-ink">
          The exact amount in Colombian pesos is set when they open the link.
        </p>

        <PrimaryButton size="md" onClick={onShare}>
          <img alt="" src="/figma/share-07-btn.svg" className="size-[20px]" />
          Share link
        </PrimaryButton>
      </div>
    </div>
  )
}

/** Request Payment / QR y Link de Pago — node 20023:24210, with the share
 *  sheet (20023:24290) and the copied toast (20023:24374) layered on top. */
export function RequestQr() {
  const { rpAmountRaw, sheet } = useFlow()
  const dispatch = useDispatch()
  const amount = rawToNumber(rpAmountRaw)

  const copy = () => {
    // navigator.clipboard needs a secure context; the toast is the point here.
    navigator.clipboard?.writeText(`https://${PAY_LINK}`).catch(() => {})
    dispatch({
      type: 'toast',
      toast: { id: 'copied', tone: 'success', title: 'Link copied to clipboard' },
    })
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />

      {/* This screen closes rather than going back — an x-close, not an arrow. */}
      <div className="flex h-[56px] shrink-0 items-center gap-[16px] px-[16px] py-[8px]">
        <button
          onClick={() => dispatch({ type: 'back' })}
          aria-label="Close"
          className="flex size-[32px] items-center justify-center transition active:scale-90"
        >
          <Icon name="x-close" />
        </button>
        <p className="flex-1 truncate text-center text-[18px] leading-[22px] font-semibold tracking-[-0.36px] text-ink">
          Request payment
        </p>
        <span className="size-[32px] shrink-0" />
      </div>

      <ScreenBody>
        <div className="flex flex-col items-center gap-[12px] px-[16px] pt-[16px] pb-[16px]">
          <RequestLinkPanel
            amount={`${formatAmount(amount, 0)} USDc`}
            reference="Request #01"
            onCopy={copy}
            onShare={() => dispatch({ type: 'open-sheet', sheet: 'rp-share' })}
          />
        </div>
      </ScreenBody>

      <div className="shrink-0 px-[16px] pb-[16px]">
        <OutlineButton
          onClick={() => dispatch({ type: 'debug-jump', patch: { screen: 'dashboard' } })}
        >
          Back to home
        </OutlineButton>
      </div>

      <HomeIndicator />

      <ShareSheet
        open={sheet === 'rp-share'}
        onClose={() => dispatch({ type: 'close-sheet' })}
        onCopy={() => {
          dispatch({ type: 'close-sheet' })
          copy()
        }}
      />
    </div>
  )
}

/** Request Payment / Compartir Link — the OS share sheet (node 20023:24290).
 *  Exported because the link-detail sheet shares the same Share link CTA.
 *  It is system chrome, so the targets are rendered generically rather than
 *  lifted from the design's pasted screenshot. */
export function ShareSheet({
  open,
  onClose,
  onCopy,
}: {
  open: boolean
  onClose: () => void
  onCopy: () => void
}) {
  const targets = [
    { name: 'WhatsApp', bg: '#25D366', glyph: '💬' },
    { name: 'Messages', bg: '#34C759', glyph: '✉️' },
    { name: 'Mail', bg: '#1B87F2', glyph: '📧' },
    { name: 'Telegram', bg: '#2AABEE', glyph: '✈️' },
    { name: 'Instagram', bg: '#E1306C', glyph: '📷' },
  ]
  return (
    <Sheet open={open} onClose={onClose}>
      <div className="flex flex-col gap-[16px] px-[16px] pt-[8px] pb-[8px]">
        <div className="flex items-center gap-[12px]">
          <div className="flex size-[40px] items-center justify-center rounded-[8px] bg-line-soft">
            <Icon name="link-03" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] leading-[20px] font-medium text-ink">
              Payment request · 200 USDc
            </p>
            <p className="truncate text-[12px] leading-[16px] text-muted">
              {PAY_LINK}
            </p>
          </div>
        </div>

        <div className="no-scrollbar -mx-[16px] flex gap-[16px] overflow-x-auto px-[16px]">
          {targets.map((t) => (
            <button
              key={t.name}
              onClick={onCopy}
              className="flex w-[64px] shrink-0 flex-col items-center gap-[6px]"
            >
              <span
                className="flex size-[56px] items-center justify-center rounded-full text-[24px]"
                style={{ background: t.bg }}
              >
                {t.glyph}
              </span>
              <span className="text-[11px] leading-[14px] text-muted">
                {t.name}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col overflow-clip rounded-[16px] border border-line bg-white">
          <button
            onClick={onCopy}
            className="flex items-center justify-between px-[16px] py-[12px] transition active:bg-canvas"
          >
            <span className="text-[14px] leading-[20px] font-medium text-ink">
              Copy link
            </span>
            <Icon name="copy-06" />
          </button>
        </div>
      </div>
    </Sheet>
  )
}
