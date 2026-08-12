import type { ReactNode } from 'react'
import { useDispatch, useFlow } from '../flow/store'
import { useDevice } from '../harness/DeviceContext'
import { StatusBar } from '../ui/primitives'

/** Push Notification / Depósito Recibido (19997:52018) and Depósito COP
 *  Recibido (20081:345404). Both frames are 360×70 and carry the same copy,
 *  so this is one component; the surrounding lock screen is harness chrome
 *  that lets you see the banner in context. */
export function PushPreview() {
  const { notification } = useFlow()
  const dispatch = useDispatch()
  const amount = notification === 'cop' ? '15.00 USDc' : '15.00 USDc'

  return (
    <div className="relative flex h-full flex-col bg-[#8a8a8a]">
      {/* A neutral backdrop, matching the grey the Figma frame sits on. */}
      <div className="[&_p]:text-white [&_svg]:text-white">
        <StatusBar />
      </div>

      <div className="flex flex-1 flex-col items-center gap-[24px] pt-[48px]">
        <p className="text-[64px] leading-none font-light text-white">9:41</p>
        <p className="text-[15px] text-white/80">Friday, December 20</p>

        <div className="w-full px-[8px] pt-[16px]">
          <button
            onClick={() =>
              dispatch({ type: 'debug-jump', patch: { screen: 'transaction-detail', status: 'completed' } })
            }
            className="flex w-full items-center gap-[10px] rounded-[16px] bg-[#1c1c1e]/85 px-[12px] py-[10px] text-left backdrop-blur transition active:scale-[0.99]"
          >
            <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[9px] bg-brand">
              <img
                alt=""
                src="/figma/ontop-isologo.svg"
                className="size-[22px] brightness-0 invert"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] leading-[18px] font-semibold text-white">
                Money in!
              </span>
              <span className="block truncate text-[14px] leading-[18px] text-white/90">
                {amount} landed in your Account.
              </span>
            </span>
            <span className="shrink-0 self-start text-[12px] text-white/50">now</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/** The four email frames: Confirmación Depósito Recibido (19997:52026) and
 *  Depósito COP (20081:345378), plus the two request-payment ones added in the
 *  revamp — Email (20229:17232) and Email Link Expirado (20229:17293).
 *
 *  The frames are 680px wide — wider than any phone — so the email is rendered
 *  at its true width and scaled down to fit the viewport, which is how you'd
 *  actually preview it on a device. */
export function EmailPreview() {
  const { notification } = useFlow()
  const device = useDevice()
  // Fit the email's true 680px width to the device without reflowing it.
  const scale = device.width / 680

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-[#08051a]">
      <div
        className="origin-top-left"
        style={{ width: 680, transform: `scale(${scale})` }}
      >
        <EmailShell>
          {notification === 'rp-link' ? (
            <PaymentLinkEmail />
          ) : notification === 'rp-expired' ? (
            <LinkExpiredEmail />
          ) : (
            <DepositEmail />
          )}
        </EmailShell>
      </div>
    </div>
  )
}

/** The email chrome every template shares: the indigo gradient header band and
 *  the technical footer. Indigo-950 ground (#08051a). */
function EmailShell({ children }: { children: ReactNode }) {
  return (
    <div className="w-[680px] bg-[#08051a] text-[#fcfcfd]">
      <div
        className="flex items-center justify-center py-[24px]"
        style={{
          background:
            'linear-gradient(252.24deg, #4c3e97 22.7%, #7064ac 27.27%, #21136c 58.18%, #1b0f57 67.42%, #08051a 111.03%)',
        }}
      >
        <div className="relative">
          <img
            alt="Ontop"
            src="/figma/ontop-logo-white.svg"
            className="h-[26.25px] w-[94.9px] object-contain"
          />
          <span className="absolute top-[2.19px] left-[95.9px] flex size-[10.1px] items-center justify-center rounded-[1.26px] border-[0.252px] border-white text-[7.57px] font-medium text-white">
            AI
          </span>
        </div>
      </div>

      {children}

      <EmailFooter />
    </div>
  )
}

/** Email / Confirmación Depósito Recibido — unchanged by the revamp. */
function DepositEmail() {
  const rows = [
    ['You deposited:', '60,000.00 COP'],
    ['Exchange rate:', '1 USDc = 3,800 COP'],
    ['Added to your balance:', '15.00 USDc'],
    ['Deposited to:', '{Account Name (e.g., Personal account, Euro wallet, etc)}'],
    ['Date & time:', 'Dec 20, 2024 · 18:45'],
  ]

  return (
    <div className="px-[64px] pt-[40px] pb-[64px]">
      <p className="text-[32px] leading-[40px] font-bold">
        Your money has arrived.
      </p>

      <div className="mt-[40px] text-[16px] leading-[24px] font-medium">
        <p>Great news, (name):</p>
        <p>we converted your deposit to USDc and added it to your balance.</p>
      </div>

      <div className="mt-[28px] rounded-[12px] border border-white/10 bg-white/[0.04] px-[24px] py-[8px]">
        {rows.map(([label, value], i) => (
          <div
            key={label}
            className={`py-[14px] ${i < rows.length - 1 ? 'border-b border-white/12' : ''}`}
          >
            <p className="text-[14px] leading-[20px] text-white/85">{label}</p>
            <p className="text-[14px] leading-[20px] text-white">{value}</p>
          </div>
        ))}
      </div>

      <p className="mt-[28px] text-[16px] leading-[24px] font-medium">
        To see a full breakdown of the costs or to manage your funds, head over
        to the app.
      </p>
      <p className="mt-[24px] text-[16px] leading-[24px] font-medium">
        The Ontop Team
      </p>

      <div className="mt-[40px] flex justify-center">
        <EmailButton>View my deposit</EmailButton>
      </div>
    </div>
  )
}

/** Email (20229:17232) — the saved payment link, sent to the payer. */
function PaymentLinkEmail() {
  return (
    <div className="pb-[64px]">
      <img
        alt=""
        src="/figma/email-hero-placeholder.png"
        className="h-[320px] w-full object-cover"
      />

      <div className="px-[64px] py-[24px]">
        <p className="text-[32px] leading-[40px] font-bold">
          We saved your payment link so you don&rsquo;t lose it it&rsquo;s good
          for 2 days.
        </p>
      </div>

      <div className="mx-auto w-[552px] text-[16px] leading-[24px] font-medium whitespace-pre-line">
        <p>Hello (name)</p>
        <p>&nbsp;</p>
        <p>
          You&rsquo;re almost there. Here&rsquo;s the link to finish adding money
          to your account — we saved it so you don&rsquo;t lose it.
        </p>
        <p>&nbsp;</p>
        <p>
          You&rsquo;ll receive US$100. When you open the link you&rsquo;ll see
          the exact amount to pay in pesos and confirm it before anything moves.
        </p>
        <p>&nbsp;</p>
        <p>
          Your link:{' '}
          <span className="text-[#a68afa] underline">{'{Payment_Link}'}</span>
        </p>
      </div>

      <div className="flex justify-center px-[64px] pt-[40px]">
        <EmailButton className="w-[160px]">Pay now</EmailButton>
      </div>
    </div>
  )
}

/** Email Link Expirado (20229:17293) — the link ran out, nothing was charged. */
function LinkExpiredEmail() {
  return (
    <div className="pb-[64px]">
      <div className="px-[64px] py-[24px]">
        <p className="text-[32px] leading-[40px] font-bold">
          Your deposit link has expired
        </p>
      </div>

      <div className="mx-auto w-[552px] text-[16px] leading-[24px] font-medium">
        <p>Hello (name)</p>
        <p>&nbsp;</p>
        <p>
          The link to add US${'{Amount}'} to your account has expired, so it can
          no longer be used. No money was charged.
        </p>
        <p>&nbsp;</p>
        <p>
          Want to continue? Open the Ontop app to start a new deposit —
          you&rsquo;ll confirm the exact amount in pesos before anything moves.
        </p>
        <p>&nbsp;</p>
        <p>For your reference:</p>
        <p className="text-[#a68afa]">Amount: US${'{Amount}'}</p>
        <p className="text-[#a68afa]">Transaction ID: {'{TransactionID}'}</p>
        <p>&nbsp;</p>
        <p>
          Questions about this deposit? Contact our support team and we&rsquo;ll
          help you out.
        </p>
      </div>

      <div className="flex justify-center gap-[16px] px-[64px] pt-[40px]">
        <EmailButton tone="secondary">Contact support</EmailButton>
        <EmailButton>Open the app</EmailButton>
      </div>
    </div>
  )
}

/** The design system's md Button, in its two email tones. */
function EmailButton({
  children,
  tone = 'primary',
  className = '',
}: {
  children: ReactNode
  tone?: 'primary' | 'secondary'
  className?: string
}) {
  return (
    <button
      className={`flex h-[44px] items-center justify-center rounded-[100px] px-[20px] text-[14px] leading-[20px] font-medium text-white ${
        tone === 'primary' ? 'bg-brand' : 'bg-[#667085]'
      } ${className}`}
    >
      {children}
    </button>
  )
}

/** Footer, variant "Technical" — shared by every template. */
const SOCIALS = ['social-globe', 'social-linkedin', 'social-instagram'] as const

function EmailFooter() {
  return (
    <div className="flex flex-col items-center justify-center gap-[24px] px-[10px] pt-[40px] pb-[48px] text-center">
      <div className="flex w-[92px] flex-col items-center gap-[8px]">
        <p className="text-[16px] leading-[24px] font-medium text-white">
          Ontop Team
        </p>
        <img
          alt=""
          src="/figma/ontop-isologo-white.svg"
          className="h-[32px] w-[45px] object-contain"
        />
      </div>

      <div className="w-[464px] text-[12px] leading-[16px] tracking-[0.246px]">
        <p>
          Please note that we may still send you transactional or administrative
          messages related to the Services even after you have opted out of
          receiving our communications, according to our Privacy Policy{' '}
          <span className="text-brand">
            https://www.getontop.com/privacy-policy/
          </span>
        </p>
        <p className="mt-[16px]">
          DISCLAIMER: Information contained in this communication should not be
          regarded as an offer, solicitation, promotion, or advertisement of any
          financial services (including money transfer services) in any country
          where such offer, solicitation, promotion, or advertisement is not
          permissible under applicable local law(s).
        </p>
        <p className="text-brand">
          Full Disclaimer:{' '}
          https://www.getontop.com/legal/solicitation-rule-disclaimer
        </p>
      </div>

      <div className="flex flex-col items-center gap-[12px]">
        <p className="text-[12px] leading-[16px] tracking-[0.246px] text-white">
          2026 Ontop. All rights Reserved.{' '}
          <span className="text-brand underline">Terms of service</span>
        </p>
        <div className="flex items-center justify-center gap-[36px]">
          {SOCIALS.map((s) => (
            <img key={s} alt="" src={`/figma/${s}.svg`} className="size-[28px]" />
          ))}
          <span className="flex size-[28px] items-center justify-center rounded-full bg-[#fcfcfd]">
            <img
              alt=""
              src="/figma/social-x.svg"
              className="h-[14.24px] w-[15.17px]"
            />
          </span>
        </div>
      </div>
    </div>
  )
}
