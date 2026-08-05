import { useDispatch, useFlow } from '../flow/store'
import type { FundingMethod } from '../flow/types'
import {
  Card,
  Cell,
  FeaturedIcon,
  HomeIndicator,
  NavBar,
  OutlineButton,
  PageTitle,
  ScreenBody,
  SectionLabel,
  Sheet,
  StatusBar,
} from '../ui/primitives'
import {
  FlagCO,
  FlagUS,
  Icon,
  UsdcCoin,
  UsdcMark,
} from '../ui/figma'

/** Add Funds / Seleccionar Método de Fondeo — node 19981:29317 (ref 02),
 *  with the COP bottom sheet from ref 03 layered on top. */
export function AddFunds() {
  const { sheet } = useFlow()
  const dispatch = useDispatch()

  const pick = (method: FundingMethod) => {
    dispatch({ type: 'pick-method', method })
    // Only COP branches into a sheet; the rest go straight to the amount step.
    if (method === 'cop') dispatch({ type: 'open-sheet', sheet: 'cop-options' })
    else dispatch({ type: 'go', screen: 'amount' })
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar
        title="Add funds"
        onBack={() => dispatch({ type: 'back' })}
        onInfo={() => dispatch({ type: 'open-overlay', overlay: 'usdc-explainer' })}
      />

      <ScreenBody>
        <div className="flex flex-col gap-[16px] p-[16px]">
          <PageTitle
            title="How do you want to add funds?"
            subtitle="Bring money in from local transfers, international payments, or crypto."
          />

          {/* Destination */}
          <div className="flex flex-col gap-[12px]">
            <SectionLabel>Funds arrive in:</SectionLabel>
            <div className="overflow-clip rounded-[16px] border border-purple-200 bg-purple-50 p-[16px]">
              <Cell
                icon={
                  <FeaturedIcon tone="brand">
                    <UsdcMark />
                  </FeaturedIcon>
                }
                title="Personal account · USDc"
                subtitle="$1,240.50 available"
                trailing={
                  <span className="flex size-[40px] shrink-0 items-center justify-center p-[12px]">
                    <Icon name="radio-checked" />
                  </span>
                }
              />
            </div>
          </div>

          {/* Funding methods */}
          <div className="flex flex-col gap-[4px]">
            <SectionLabel>Choose your funding method</SectionLabel>
            <Card>
              <Cell
                icon={
                  <FeaturedIcon>
                    <FlagCO />
                  </FeaturedIcon>
                }
                title="Colombian pesos"
                badge="Popular"
                subtitle="No fees · Usually within minutes"
                onClick={() => pick('cop')}
              />
              <Cell
                icon={
                  <FeaturedIcon>
                    <FlagUS />
                  </FeaturedIcon>
                }
                title="U.S. bank account"
                subtitle="3 USDc fee · 1 business day"
                onClick={() => pick('us-bank')}
              />
              <Cell
                icon={
                  <FeaturedIcon>
                    <Icon name="globe-01" />
                  </FeaturedIcon>
                }
                title="International transfer"
                subtitle="3 USDc fee · 3–5 business days"
                onClick={() => pick('international')}
              />
              <Cell
                icon={
                  <FeaturedIcon>
                    <UsdcCoin />
                  </FeaturedIcon>
                }
                title="Crypto"
                subtitle="3 USDc fee · instant"
                onClick={() => pick('crypto')}
              />
              <OutlineButton>See more options</OutlineButton>
            </Card>
          </div>

          {/* Move within Ontop */}
          <div className="flex flex-col gap-[4px]">
            <SectionLabel>Move within Ontop</SectionLabel>
            <Card>
              <Cell
                alignTop
                icon={
                  <FeaturedIcon>
                    <Icon name="coins-swap-02" />
                  </FeaturedIcon>
                }
                title="Move between accounts"
                subtitle="Move balance between your accounts instantly"
              />
            </Card>
          </div>

          {/* Get paid */}
          <div className="flex flex-col gap-[4px]">
            <SectionLabel>Get paid</SectionLabel>
            <Card>
              <Cell
                alignTop
                icon={
                  <FeaturedIcon>
                    <Icon name="link-03" />
                  </FeaturedIcon>
                }
                title="Request a payment Link"
                subtitle="Create a link to get paid, even in local currency"
                onClick={() => dispatch({ type: 'go', screen: 'rp-amount' })}
              />
            </Card>
          </div>

          <p className="text-[12px] leading-[16px] text-muted">
            Every currency converts to digital dollars automatically.
          </p>
        </div>
      </ScreenBody>

      <HomeIndicator />

      {/* ---- COP sheet (ref 03) ---------------------------------------- */}
      <Sheet
        open={sheet === 'cop-options'}
        onClose={() => dispatch({ type: 'close-sheet' })}
      >
        <div className="flex flex-col gap-[16px] p-[16px]">
          <PageTitle
            title="Add funds in Colombian pesos"
            subtitle="Either way, the money converts to USDc in your Personal account."
          />
          <div className="flex flex-col gap-[16px]">
            <Cell
              alignTop
              icon={
                <FeaturedIcon>
                  <Icon name="coins-swap-02" />
                </FeaturedIcon>
              }
              title="Transfer it myself"
              subtitle="From your Colombian bank account"
              onClick={() => {
                dispatch({ type: 'pick-cop-intent', intent: 'self' })
                dispatch({ type: 'go', screen: 'amount' })
              }}
            />
            <Cell
              alignTop
              icon={
                <FeaturedIcon>
                  <Icon name="link-03" />
                </FeaturedIcon>
              }
              title="Get someone to pay me"
              subtitle="Share a link and they pay in COP"
              onClick={() => {
                dispatch({ type: 'pick-cop-intent', intent: 'request' })
                dispatch({ type: 'go', screen: 'rp-amount' })
              }}
            />
          </div>
        </div>
      </Sheet>
    </div>
  )
}
