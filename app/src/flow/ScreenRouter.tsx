import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { AddFunds } from '../screens/AddFunds'
import { Amount } from '../screens/Amount'
import { Dashboard } from '../screens/Dashboard'
import { EmailPreview, PushPreview } from '../screens/Notifications'
import { Outcome } from '../screens/Outcome'
import { SendMoneyOnboarding } from '../screens/SendMoneyOnboarding'
import { RequestAmount } from '../screens/RequestAmount'
import { RequestManage } from '../screens/RequestManage'
import { RequestQr } from '../screens/RequestQr'
import { Review } from '../screens/Review'
import { TransactionDetail } from '../screens/TransactionDetail'
import { UsdcExplainer } from '../screens/UsdcExplainer'
import { ToastLayer } from '../ui/primitives'
import { useDispatch, useFlow } from './store'
import type { ScreenId } from './types'

const SCREENS: Partial<Record<ScreenId, () => React.ReactElement>> = {
  dashboard: Dashboard,
  'add-funds': AddFunds,
  amount: Amount,
  review: Review,
  processing: () => <Outcome variant="processing" />,
  failed: () => <Outcome variant="failed" />,
  'transaction-detail': TransactionDetail,
  'rp-amount': RequestAmount,
  'rp-qr': RequestQr,
  'rp-manage': RequestManage,
  'send-money-onboarding': SendMoneyOnboarding,
  'push-preview': PushPreview,
  'email-preview': EmailPreview,
}

/** Screens are pushed/popped as layers so the transition direction matches
 *  the navigation direction: forward slides in from the right, back slides the
 *  incoming screen in from the left, and a debug jump cross-fades instead of
 *  implying a navigation that never happened. */
export function ScreenRouter() {
  const { screen, dir, toast, overlay } = useFlow()
  const dispatch = useDispatch()
  const Screen = SCREENS[screen]

  // On a push the incoming screen rides above the old one; on a pop the
  // outgoing screen stays on top as it slides away.
  const enter =
    dir === 'jump'
      ? { x: 0, opacity: 0, zIndex: 1 }
      : dir === 'forward'
        ? { x: '100%', opacity: 1, zIndex: 2 }
        : { x: '-30%', opacity: 1, zIndex: 1 }
  const leave =
    dir === 'jump'
      ? { x: 0, opacity: 0, zIndex: 0 }
      : dir === 'forward'
        ? { x: '-30%', opacity: 0.6, zIndex: 1 }
        : { x: '100%', opacity: 1, zIndex: 3 }

  // Toasts self-dismiss; tapping one closes it early.
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => dispatch({ type: 'toast', toast: null }), 4000)
    return () => clearTimeout(t)
  }, [toast, dispatch])

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={screen}
          className="absolute inset-0"
          initial={enter}
          animate={{ x: 0, opacity: 1 }}
          exit={leave}
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        >
          {Screen ? <Screen /> : <NotBuilt screen={screen} />}
        </motion.div>
      </AnimatePresence>

      {/* Overlays sit above every screen, so they live outside the router's
          AnimatePresence and survive screen changes. */}
      <UsdcExplainer open={overlay === 'usdc-explainer'} />

      <ToastLayer
        toast={toast}
        onClose={() => dispatch({ type: 'toast', toast: null })}
      />
    </div>
  )
}

function NotBuilt({ screen }: { screen: ScreenId }) {
  const dispatch = useDispatch()
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-canvas px-8 text-center">
      <p className="text-[15px] font-semibold text-ink">Not built yet</p>
      <p className="font-mono text-[12px] text-muted">{screen}</p>
      <button
        onClick={() => dispatch({ type: 'back' })}
        className="mt-2 rounded-full border border-line px-4 py-2 text-[13px] font-medium text-ink"
      >
        Go back
      </button>
    </div>
  )
}
