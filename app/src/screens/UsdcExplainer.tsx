import { useDispatch } from '../flow/store'
import { PrimaryButton, Sheet } from '../ui/primitives'

/** Add Funds / Overlay Explicación Conversión USDc — node 19990:29786.
 *  A bottom sheet over a 30% #0d0c0c scrim, reachable from the (i) in the
 *  header of any add-funds screen. */
export function UsdcExplainer({ open }: { open: boolean }) {
  const dispatch = useDispatch()
  const close = () => dispatch({ type: 'close-overlay' })

  return (
    <Sheet open={open} onClose={close}>
      <div className="flex flex-col items-center gap-[16px] px-[16px] pt-[16px] pb-[8px]">
        <img
          alt=""
          src="/figma/illus-coin-1.png"
          className="size-[120px] shrink-0 object-cover"
        />
        <div className="flex w-full flex-col items-center gap-[4px]">
          <p className="w-full text-[18px] leading-[22px] font-semibold tracking-[-0.36px] text-ink">
            How conversion works?
          </p>
          <div className="w-full text-[14px] leading-[20px] text-muted">
            <p>Your Personal account holds USDc (digital dollars) that track the value of the U.S. dollar 1:1.</p>
            <p className="mt-[20px]">
              When you add funds in another currency, we convert them to USDc
              automatically. Rates update in real time and are locked when you
              confirm your deposit.
            </p>
          </div>
        </div>
        <PrimaryButton size="md" onClick={close}>
          Got it
        </PrimaryButton>
      </div>
    </Sheet>
  )
}
