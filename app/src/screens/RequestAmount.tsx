import { useEffect } from 'react'
import { formatAmount, rawToNumber } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { SwipeButton } from '../ui/controls'
import { UsdcMark } from '../ui/figma'
import { Keypad, NavBar, ScreenBody, StatusBar } from '../ui/primitives'

/** Request Payment / Monto Vacío + Monto Ingresado + Creando Link
 *  (nodes 20003:55724, 20004:7180, 20004:7247).
 *
 *  Note: the Figma frame pastes a screenshot of the iOS keyboard here. This
 *  uses the real Keypad component instead, so the amount is actually typeable. */
export function RequestAmount() {
  const { rpAmountRaw, rpCreating } = useFlow()
  const dispatch = useDispatch()
  const amount = rawToNumber(rpAmountRaw)

  // The loading frame resolves into the QR screen on its own.
  useEffect(() => {
    if (!rpCreating) return
    // Short, because the swipe already spent a beat in its own loading state.
    const t = setTimeout(() => {
      dispatch({ type: 'set-rp-creating', value: false })
      dispatch({ type: 'go', screen: 'rp-qr' })
    }, 1100)
    return () => clearTimeout(t)
  }, [rpCreating, dispatch])

  return (
    <div className="flex h-full flex-col bg-white">
      <StatusBar />
      <NavBar title="Request payment" onBack={() => dispatch({ type: 'back' })} />

      <ScreenBody>
        <div className="flex min-h-full flex-col items-center px-[16px] pt-[16px]">
          <p className="w-full text-center text-[16px] leading-[24px] font-medium text-[#0d0c0c]">
            How much would you like to request?
          </p>
          <p className="mt-[4px] w-full text-center text-[12px] leading-[16px] text-warm-ink">
            You'll receive this exact amount in USDc.
          </p>

          {/* "Amount Container" — the frame gives it every pixel between the
              title and the CTA (290 of the 800), with the amount and its
              currency tag centred in it and the caption pinned to the bottom.
              No COP equivalent: the payer's peso amount isn't known until they
              open the link, which is exactly what the caption says. */}
          <div className="flex w-full min-h-0 flex-1 flex-col items-center justify-center gap-[4px] py-[12px]">
            <div className="flex w-full min-h-0 flex-1 flex-col items-center justify-center gap-[4px]">
              <p
                className={`w-full text-center text-[32px] leading-[36px] font-semibold ${
                  // The Monto Vacío frame draws the placeholder in GB-300.
                  amount > 0 ? 'text-ink' : 'text-line-strong'
                }`}
              >
                {formatAmount(amount)}
              </p>
              <div className="flex items-center overflow-clip rounded-[16px] border border-line bg-canvas p-[4px]">
                <div className="flex items-center gap-[4px]">
                  <UsdcMark size={16} />
                  <span className="text-[10px] leading-none font-medium text-warm-ink">
                    USDc
                  </span>
                </div>
              </div>
            </div>
            <p className="w-full text-center text-[12px] leading-[16px] text-warm-ink">
              The link shows them the final amount in Colombian pesos before they
              pay.
            </p>
          </div>

          {/* The swipe holds its own loading state while the link is created —
              "Creando Link (Loading)" is that state, not a separate control. */}
          <div className="w-full pb-[16px]">
            <SwipeButton
              label="Create payment link"
              disabled={amount <= 0}
              loading={rpCreating}
              onConfirm={() => dispatch({ type: 'set-rp-creating', value: true })}
            />
          </div>
        </div>
      </ScreenBody>

      {/* The keypad carries the home indicator, so none is rendered here. */}
      <Keypad
        onDigit={(d) => dispatch({ type: 'digit', value: d, field: 'request' })}
        onBackspace={() => dispatch({ type: 'backspace', field: 'request' })}
      />
    </div>
  )
}
