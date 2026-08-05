import { BANKS } from '../flow/banks'
import { CURRENCY, formatAmount, formatCop, quote } from '../flow/money'
import { useDispatch, useFlow } from '../flow/store'
import { InputSelect, SummaryRow, SwipeButton } from '../ui/controls'
import {
  HomeIndicator,
  NavBar,
  ScreenBody,
  SelectSheet,
  StatusBar,
} from '../ui/primitives'

/** Add Funds / Revisión Depósito — nodes 20081:344202 (no bank) and
 *  19997:51862 (Bancolombia), with the bank SelectSheet from 20081:344474.
 *  This screen's title uses the warm ramp (#0d0c0c / #423d3e). */
export function Review() {
  const { amountRaw, method, bank, sheet, entry } = useFlow()
  const dispatch = useDispatch()
  const m = method ?? 'cop'
  const { send, receive, rate, fee } = quote(m, amountRaw, entry)
  const source = CURRENCY[m]

  return (
    <div className="flex h-full flex-col bg-canvas">
      <StatusBar />
      <NavBar title="Add funds" onBack={() => dispatch({ type: 'back' })} />

      <ScreenBody>
        <div className="flex min-h-full flex-col gap-[32px] p-[16px]">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[20px] leading-[24px] font-semibold text-[#0d0c0c]">
              Review your deposit
            </p>
            <p className="text-[16px] leading-[24px] text-warm-ink">
              Check the details before you pay.
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-[32px]">
            <InputSelect
              label="Pay from"
              value={bank?.name}
              placeholder="Select your bank"
              onClick={() => dispatch({ type: 'open-sheet', sheet: 'bank-picker' })}
            />

            <div className="flex flex-col gap-[12px]">
              <SummaryRow
                label="You pay:"
                value={
                  m === 'cop'
                    ? `$${formatCop(send)} COP`
                    : `$${formatAmount(send)} ${source.code}`
                }
              />
              <SummaryRow
                label="You'll receive:"
                value={`$${formatAmount(receive)} USDc`}
              />
              <SummaryRow
                label="Exchange rate:"
                value={
                  m === 'cop'
                    ? `$${formatCop(rate)} COP = 1 USDc`
                    : `$1.00 ${source.code} = 1 USDc`
                }
              />
              <SummaryRow
                label="Fee:"
                value={fee ? `$${formatAmount(fee)} USDc` : 'No fee'}
              />
              <SummaryRow label="Destination:" value="Personal Account" />
            </div>
          </div>
        </div>
      </ScreenBody>

      {/* CTA block — the swipe only arms once a bank is picked. */}
      <div className="flex shrink-0 flex-col items-center justify-center gap-[10px] p-[16px]">
        <SwipeButton
          label="Continue to payment"
          disabled={!bank}
          onConfirm={() => {
            dispatch({ type: 'set-status', status: 'processing' })
            dispatch({ type: 'deposit-created' })
            dispatch({ type: 'go', screen: 'processing' })
          }}
        />
      </div>

      <HomeIndicator />

      <SelectSheet
        open={sheet === 'bank-picker'}
        onClose={() => dispatch({ type: 'close-sheet' })}
        title="Select your bank"
        subtitle="You'll be redirected to complete the payment"
        items={BANKS.map((b) => b.name)}
        onPick={(name) => {
          const picked = BANKS.find((b) => b.name === name)
          if (picked) dispatch({ type: 'pick-bank', bank: picked })
        }}
      />
    </div>
  )
}
