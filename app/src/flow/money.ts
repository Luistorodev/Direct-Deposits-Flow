/** Quote math. The Figma frames show placeholder numbers that don't satisfy
 *  their own stated rate, so the prototype computes real values from RATES —
 *  otherwise the amount keypad has nothing to validate. */

export const RATES = {
  /** COP per 1 USDc, as the design's rate line states. This is tick 0 of
   *  `COP_RATE_TICKS`; the live value comes from `rateAt`. */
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

/** The COP rate a quote is held at. The review screen holds one for 60s and
 *  then re-quotes, stepping to the next entry here.
 *
 *  A fixed sequence rather than a random walk, so a debug jump always lands on
 *  the same numbers. Index 0 is the rate the design's own line states; 3,959
 *  is the one the Bancolombia review frame draws. */
export const COP_RATE_TICKS = [3800, 3959, 3872, 3915, 3840] as const

/** The rate in force at `tick`. Only COP re-quotes — the 1:1 methods can't
 *  move. */
export function rateAt(method: keyof typeof RATES, tick = 0): number {
  if (method !== 'cop') return RATES[method]
  return COP_RATE_TICKS[Math.abs(tick) % COP_RATE_TICKS.length]
}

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

/** There is no minimum deposit. The only limit is the point above which the
 *  deposit may need extra documentation — and that is a notice, not a block:
 *  the user can always continue. */
export const MAX_AMOUNT = 10_000

export type QuoteNotice = 'above-max' | null

/** Which side of the quote the user is typing into. */
export type Entry = 'send' | 'receive'

/** Convert a source-currency amount to USDc, net of the fee. */
function toUsdc(method: keyof typeof RATES, source: number, rate: number) {
  const gross = method === 'cop' ? source / rate : source * rate
  return Math.max(0, gross - FEES[method])
}

/** The inverse: how much source currency is needed to receive `usdc`. */
function fromUsdc(method: keyof typeof RATES, usdc: number, rate: number) {
  const gross = usdc + FEES[method]
  return method === 'cop' ? gross * rate : gross / rate
}

/** Quote both sides from whichever one the user typed. `entry` says which
 *  number `raw` holds, so the same keypad can drive either field, and
 *  `rateTick` says which re-quote the numbers are held at. */
export function quote(
  method: keyof typeof RATES,
  raw: string,
  entry: Entry = 'send',
  rateTick = 0,
) {
  const typed = rawToNumber(raw)
  const rate = rateAt(method, rateTick)
  const fee = FEES[method]

  const send =
    entry === 'send' ? typed : typed > 0 ? fromUsdc(method, typed, rate) : 0
  const receive = entry === 'send' ? toUsdc(method, typed, rate) : typed

  const usdEquivalent = method === 'cop' ? send / rate : send
  const notice: QuoteNotice = usdEquivalent > MAX_AMOUNT ? 'above-max' : null

  return { send, receive, rate, fee, notice }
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
  rateTick = 0,
): string {
  const typed = rawToNumber(raw)
  if (typed <= 0 || from === to) return raw
  const rate = rateAt(method, rateTick)
  const value =
    to === 'receive'
      ? toUsdc(method, typed, rate)
      : fromUsdc(method, typed, rate)
  return numberToRaw(value)
}
