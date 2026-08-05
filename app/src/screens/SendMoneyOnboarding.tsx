import { useState } from 'react'
import { useDispatch } from '../flow/store'
import { HomeIndicator, PrimaryButton, ScreenBody } from '../ui/primitives'

/** Send Money / Onboarding Transferencia — node 20080:30068.
 *
 *  The dark radial gradient and the hero artwork are the design's; the
 *  floating currency pills are decorative, reproduced at their designed
 *  positions rather than pixel-mapped. */
const STEPS = [
  { icon: 'link-external-02', text: "We'll open a secure payment page in your browser." },
  { icon: 'coins-stacked-03', text: 'Pay from your bank as you normally would.' },
  { icon: 'coins-swap-02-dark', text: 'See the rate and your peso total before paying.' },
  { icon: 'clock-check', text: 'Your USDc arrives in minutes.' },
]

const PILLS = [
  { code: 'USD', left: 22, top: 128, w: 134, h: 56, size: 25 },
  { code: 'ARS', left: 214, top: 196, w: 73, h: 31, size: 14 },
  { code: 'BRL', left: 178, top: 240, w: 73, h: 31, size: 14 },
  { code: 'MXN', left: 44, top: 282, w: 73, h: 31, size: 14 },
  { code: 'COP', left: 240, top: 287, w: 73, h: 31, size: 14 },
]

export function SendMoneyOnboarding() {
  const dispatch = useDispatch()
  const [dontShow, setDontShow] = useState(false)

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden"
      style={{
        background:
          'radial-gradient(48.5px 74px at 50% -42%, #21136c 0%, #35277c 5%, #483c8c 9%, #7064ac 18%, #4c3e97 48%, #332777 61%, #1b0f57 74%, #110a39 87%, #08051a 100%)',
        backgroundColor: '#08051a',
      }}
    >
      {/* Status bar — white glyphs on this screen. */}
      <div className="relative h-[44px] shrink-0">
        <p className="absolute top-[calc(50%-8px)] left-[48px] -translate-x-1/2 text-center text-[15px] font-semibold tracking-[-0.3px] text-white">
          9:41
        </p>
      </div>

      <ScreenBody>
        <div className="px-[16px] pt-[24px]">
          <p className="text-[32px] leading-[36px] font-semibold text-white">
            From your bank to your account
          </p>
        </div>

        {/* Hero */}
        <div className="relative mx-auto h-[340px] w-full max-w-[360px]">
          <img
            alt=""
            src="/figma/onb-hero.png"
            className="absolute top-[36px] left-1/2 size-[242px] -translate-x-1/2 object-cover
                       shadow-[5px_14px_71px_0px_rgba(0,0,0,0.25)]"
          />
          {PILLS.map((p) => (
            <div
              key={p.code}
              className="absolute flex items-center justify-center overflow-clip rounded-full border-[0.66px] border-[#473e5e]
                         shadow-[0px_2px_22px_0px_rgba(105,57,245,0.4)]"
              style={{
                left: p.left,
                top: p.top,
                width: p.w,
                height: p.h,
                backgroundImage:
                  'linear-gradient(-75deg, rgba(122,80,247,0) 0.5%, rgba(122,80,247,0.2) 81%)',
              }}
            >
              <span
                className="bg-clip-text font-semibold text-transparent"
                style={{
                  fontSize: p.size,
                  backgroundImage:
                    'linear-gradient(96deg, #e9e2fd 1%, #774ef1 99%)',
                }}
              >
                {p.code}
              </span>
            </div>
          ))}
          {/* The USDc chip is solid brand, not a gradient outline. */}
          <div className="absolute top-[318px] left-[44px] flex h-[32px] w-[68px] items-center justify-center rounded-full bg-brand">
            <span className="text-[16px] font-semibold text-white">USDc</span>
          </div>
        </div>

        {/* Steps + CTA */}
        <div className="flex flex-col gap-[16px] px-[16px] pt-[8px] pb-[16px]">
          <div className="flex flex-col gap-[8px]">
            {STEPS.map((s) => (
              <div key={s.icon} className="flex items-center justify-center">
                <div className="flex size-[40px] shrink-0 items-center justify-center overflow-clip rounded-[8px]">
                  <img alt="" src={`/figma/${s.icon}.svg`} className="size-[20px]" />
                </div>
                <p className="min-w-0 flex-1 text-[16px] leading-[22px] font-medium text-[#eaecf0]">
                  {s.text}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => setDontShow((v) => !v)}
            className="flex w-full items-center gap-[8px] p-[12px] text-left"
          >
            {dontShow ? (
              <span className="flex size-[20px] shrink-0 items-center justify-center rounded-[6px] bg-brand text-white">
                <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden>
                  <path
                    d="M4 10.5l4 4 8-8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            ) : (
              <img
                alt=""
                src="/figma/checkbox-unchecked.svg"
                className="size-[20px] shrink-0"
              />
            )}
            <span className="text-[14px] leading-[20px] text-white">
              Don't show this again
            </span>
          </button>

          <PrimaryButton
            size="md"
            onClick={() => dispatch({ type: 'go', screen: 'amount' })}
          >
            Continue to payment
          </PrimaryButton>
        </div>
      </ScreenBody>

      {/* White indicator on the dark background — recolour only the bar, not
          its container, or the container reads as a second bar. */}
      <div className="[&>div>div]:bg-white">
        <HomeIndicator />
      </div>
    </div>
  )
}
