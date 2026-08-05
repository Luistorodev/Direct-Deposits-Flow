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

/** Email / Confirmación Depósito Recibido (19997:52026) and Confirmación
 *  Depósito COP (20081:345378). The frames are 680px wide — wider than any
 *  phone — so the email is rendered at its true width and scaled down to fit
 *  the viewport, which is how you'd actually preview it on a device. */
export function EmailPreview() {
  const { notification } = useFlow()
  const device = useDevice()
  // Fit the email's true 680px width to the device without reflowing it.
  const scale = device.width / 680

  const rows =
    notification === 'cop'
      ? [
          ['You deposited:', '60,000.00 COP'],
          ['Exchange rate:', '1 USDc = 3,800 COP'],
          ['Added to your balance:', '15.00 USDc'],
          ['Deposited to:', '{Account Name (e.g., Personal account, Euro wallet, etc)}'],
          ['Date & time:', 'Dec 20, 2024 · 18:45'],
        ]
      : [
          ['You deposited:', '60,000.00 COP'],
          ['Exchange rate:', '1 USDc = 3,800 COP'],
          ['Added to your balance:', '15.00 USDc'],
          ['Deposited to:', '{Account Name (e.g., Personal account, Euro wallet, etc)}'],
          ['Date & time:', 'Dec 20, 2024 · 18:45'],
        ]

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-[#0d0a24]">
      <div
        className="origin-top-left"
        style={{ width: 680, transform: `scale(${scale})` }}
      >
        <EmailBody rows={rows} />
      </div>
    </div>
  )
}

function EmailBody({ rows }: { rows: string[][] }) {
  return (
    <div className="w-[680px] bg-[#0d0a24] pb-[40px] text-white">
      {/* Header band */}
      <div
        className="flex h-[70px] items-center justify-center"
        style={{
          background:
            'linear-gradient(90deg, #150f3a 0%, #2a1f6b 50%, #4b3aa8 100%)',
        }}
      >
        <img
          alt="Ontop"
          src="/figma/ontop-logo.png"
          className="h-[18px] w-[135px] object-contain brightness-0 invert"
        />
      </div>

      <div className="px-[64px] pt-[40px]">
        <p className="text-[32px] leading-[38px] font-bold">
          Your money has arrived.
        </p>

        <div className="mt-[40px] text-[15px] leading-[24px]">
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

        <p className="mt-[28px] text-[15px] leading-[24px]">
          To see a full breakdown of the costs or to manage your funds, head over
          to the app.
        </p>
        <p className="mt-[24px] text-[15px] leading-[24px]">The Ontop Team</p>

        <div className="mt-[44px] flex justify-center">
          <button className="rounded-full bg-brand px-[28px] py-[12px] text-[15px] font-medium text-white">
            View my deposit
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-[64px] flex flex-col items-center gap-[12px] px-[64px] text-center">
        <p className="text-[15px]">Ontop Team</p>
        <img
          alt=""
          src="/figma/ontop-isologo.svg"
          className="h-[28px] brightness-0 invert"
        />
        <p className="mt-[12px] text-[11px] leading-[18px] text-white/70">
          Please note that we may still send you transactional or administrative
          messages related to the Services even after you have opted out of
          receiving our communications, according to our Privacy Policy{' '}
          <span className="text-brand">
            https://www.getontop.com/privacy-policy/
          </span>
        </p>
        <p className="text-[11px] leading-[18px] text-white/70">
          DISCLAIMER: Information contained in this communication should not be
          regarded as an offer, solicitation, promotion, or advertisement of any
          financial services (including money transfer services) in any country
          where such offer, solicitation, promotion, or advertisement is not
          permissible under applicable local law(s).
        </p>
        <p className="text-[11px] leading-[18px] text-brand">
          Full Disclaimer: https://www.getontop.com/legal/solicitation-rule-disclaimer
        </p>
        <p className="mt-[8px] text-[12px] text-white/80">
          2026 Ontop. All rights Reserved.{' '}
          <span className="text-brand underline">Terms of service</span>
        </p>
        <div className="mt-[12px] flex items-center gap-[20px] text-white/85">
          {['🌐', 'in', '◎', '✕'].map((g) => (
            <span key={g} className="text-[16px]">
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
