/** Quote math. The Figma frames show placeholder numbers that don't satisfy
 *  their own stated rate, so the prototype computes real values from RATES —
 *  otherwise the amount keypad has nothing to validate. */

export const RATES = {
  /** COP per 1 USDc, as the design's rate line states. */
  cop: 3800,
  /** 1:1 minus the flat fee the design mentions. */
  'us-bank': 1,
  international: 1,
  crypto: 1,
} as const

export const FEES = {
  cop: 0,
  'us-bank': 3,
  international: 3,
  crypto: 3,
} as const

export const CURRENCY: Record<
  keyof typeof RATES,
  { code: string; decimals: number; flag: 'co' | 'us' | 'globe' | 'crypto' }
> = {
  cop: { code: 'COP', decimals: 2, flag: 'co' },
  'us-bank': { code: 'USD', decimals: 2, flag: 'us' },
  international: { code: 'USD', decimals: 2, flag: 'globe' },
  crypto: { code: 'USDT', decimals: 2, flag: 'crypto' },
}

/** Turn the raw keypad digit string into a numeric value. The last two
 *  digits are cents, exactly like a native amount field. */
export function rawToNumber(raw: string): number {
  if (!raw) return 0
  return Number(raw) / 100
}

export function formatAmount(value: number, decimals = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** COP is conventionally written with no decimals and dot separators. */
export function formatCop(value: number): string {
  return Math.round(value).toLocaleString('de-DE')
}

export const MIN_AMOUNT = 10
export const MAX_AMOUNT = 10_000

export type QuoteIssue = 'below-min' | 'above-max' | null

/** Which side of the quote the user is typing into. */
export type Entry = 'send' | 'receive'

/** Convert a source-currency amount to USDc, net of the fee. */
function toUsdc(method: keyof typeof RATES, source: number) {
  const gross = method === 'cop' ? source / RATES[method] : source * RATES[method]
  return Math.max(0, gross - FEES[method])
}

/** The inverse: how much source currency is needed to receive `usdc`. */
function fromUsdc(method: keyof typeof RATES, usdc: number) {
  const gross = usdc + FEES[method]
  return method === 'cop' ? gross * RATES[method] : gross / RATES[method]
}

/** Quote both sides from whichever one the user typed. `entry` says which
 *  number `raw` holds, so the same keypad can drive either field. */
export function quote(
  method: keyof typeof RATES,
  raw: string,
  entry: Entry = 'send',
) {
  const typed = rawToNumber(raw)
  const rate = RATES[method]
  const fee = FEES[method]

  const send = entry === 'send' ? typed : typed > 0 ? fromUsdc(method, typed) : 0
  const receive = entry === 'send' ? toUsdc(method, typed) : typed

  const usdEquivalent = method === 'cop' ? send / RATES.cop : send
  let issue: QuoteIssue = null
  if (send > 0 && usdEquivalent < MIN_AMOUNT) issue = 'below-min'
  if (usdEquivalent > MAX_AMOUNT) issue = 'above-max'

  return { send, receive, rate, fee, issue }
}

/** Re-encode a value as the raw digit string the keypad works with. */
export function numberToRaw(value: number): string {
  if (value <= 0) return ''
  return String(Math.round(value * 100))
}

/** Move the typed value across to the other field, so flipping the switch
 *  keeps the number the user was looking at. */
export function convertEntry(
  method: keyof typeof RATES,
  raw: string,
  from: Entry,
  to: Entry,
): string {
  const typed = rawToNumber(raw)
  if (typed <= 0 || from === to) return raw
  const value = to === 'receive' ? toUsdc(method, typed) : fromUsdc(method, typed)
  return numberToRaw(value)
}
