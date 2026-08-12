/** Every reachable screen in the prototype. Sheets and overlays are NOT
 *  screens — they are layers on top of the current screen, so they live in
 *  their own slice of state. */
export type ScreenId =
  | 'dashboard'
  | 'add-funds'
  | 'amount'
  | 'review'
  | 'processing'
  | 'failed'
  | 'completed'
  | 'transaction-detail'
  | 'send-money-onboarding'
  /** Request Payment branch */
  | 'rp-amount'
  | 'rp-qr'
  | 'rp-manage'
  /** Notification previews — not app screens, but reachable from the menu. */
  | 'push-preview'
  | 'email-preview'

/** Bottom sheets. Only one can be open at a time, matching the design. */
export type SheetId =
  | 'cop-options'
  | 'bank-picker'
  | 'rp-share'
  | 'rp-link-detail'
  | null

/** Full-screen overlays (the USDc explainer, share sheet, …). */
export type OverlayId = 'usdc-explainer' | null

export type FundingMethod = 'cop' | 'us-bank' | 'international' | 'crypto'

export type TxStatus = 'processing' | 'failed' | 'completed'

export type Bank = {
  id: string
  name: string
  /** Masked account, as the design shows it. */
  account: string
}

/** Toasts are one line of copy — the design system's Toast has a single title
 *  slot, so there is no body. */
export type Toast = {
  id: string
  tone: 'success' | 'error' | 'info'
  title: string
} | null

export type FlowState = {
  screen: ScreenId
  sheet: SheetId
  overlay: OverlayId
  /** Screens the user came from, so the back affordance is real. */
  history: ScreenId[]
  /** Direction of the last screen change, so push and pop animate opposite
   *  ways. 'jump' suppresses the slide entirely. */
  dir: 'forward' | 'back' | 'jump'

  /** Funding selection */
  method: FundingMethod | null
  /** 'self' = transfer it myself, 'request' = get someone to pay me. */
  copIntent: 'self' | 'request' | null

  /** Amount the user types, as a raw digit string so the keypad behaves like
   *  the native one (no float rounding). Which side of the quote it refers to
   *  depends on `entry`. */
  amountRaw: string
  /** Which field the keypad is driving: the source currency ('send') or USDc
   *  ('receive'). The design's switch control flips this. */
  entry: 'send' | 'receive'
  bank: Bank | null

  /** Which re-quote the numbers are held at. The review screen holds a rate
   *  for 60s and then steps this, which is what makes the countdown real.
   *  It stops advancing once the flow leaves that screen, so the outcome and
   *  detail screens report the rate the deposit was confirmed at. */
  rateTick: number

  status: TxStatus
  toast: Toast

  /** Skeleton/loading simulation for the quote screen. */
  loadingQuote: boolean

  /* ---- Request Payment branch ---------------------------------------- */
  /** Requested amount, same raw-digit convention as `amountRaw`. */
  rpAmountRaw: string
  /** True while the link is being created (the loading frame). */
  rpCreating: boolean
  /** Which tab the manage screen shows. */
  rpTab: 'awaiting' | 'past'
  /** What the manage screen's search field holds. In flow state rather than
   *  local state so the debug menu can drop you straight into the
   *  no-results frame. */
  rpQuery: string
  /** Empties the manage list, which is the only way to reach the "No history
   *  yet" frame with the seeded rows in place. */
  rpEmpty: boolean
  /** Notification preview variant, for the push/email frames. The two rp-*
   *  ones are the request-payment emails (20229:17232 / 20229:17293). */
  notification: 'usd' | 'cop' | 'rp-link' | 'rp-expired'

  /** True once a deposit exists, so Home shows the COP deposit row instead of
   *  the default reimbursement one. Distinguishes the Home frames. */
  depositInFeed: boolean
}

export type Action =
  | { type: 'go'; screen: ScreenId }
  | { type: 'back' }
  | { type: 'open-sheet'; sheet: NonNullable<SheetId> }
  | { type: 'close-sheet' }
  | { type: 'open-overlay'; overlay: NonNullable<OverlayId> }
  | { type: 'close-overlay' }
  | { type: 'pick-method'; method: FundingMethod }
  | { type: 'pick-cop-intent'; intent: 'self' | 'request' }
  /** `field` picks which amount the keypad drives; defaults to the deposit. */
  | { type: 'digit'; value: string; field?: 'deposit' | 'request' }
  | { type: 'backspace'; field?: 'deposit' | 'request' }
  | { type: 'clear-amount' }
  /** Flip which side of the quote the keypad drives, converting the current
   *  value so the number on screen doesn't jump. */
  | { type: 'set-entry'; entry: 'send' | 'receive' }
  /** A deposit now exists, so it appears in Home's transaction feed. */
  | { type: 'deposit-created' }
  | { type: 'set-rp-creating'; value: boolean }
  | { type: 'set-rp-tab'; tab: 'awaiting' | 'past' }
  | { type: 'set-rp-query'; value: string }
  | { type: 'pick-bank'; bank: Bank }
  /** The held rate expired: step to the next one. */
  | { type: 'requote' }
  | { type: 'set-status'; status: TxStatus }
  | { type: 'toast'; toast: Toast }
  | { type: 'set-loading-quote'; value: boolean }
  /** Debug menu: jump straight to a state without walking the flow. */
  | { type: 'debug-jump'; patch: Partial<FlowState> }
  | { type: 'reset' }
