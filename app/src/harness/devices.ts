/** Device presets. `width`/`height` are CSS-pixel viewports (logical, not
 *  physical), so the app renders at the real size the OS would report and the
 *  harness only scales the result visually. */
export type Device = {
  id: string
  name: string
  os: 'ios' | 'android'
  width: number
  height: number
  /** Outer bezel thickness in px. */
  bezel: number
  /** Corner radius of the screen itself. */
  radius: number
  notch: 'island' | 'notch' | 'punch-hole' | 'none'
  /** Safe-area insets the OS reserves. */
  safeTop: number
  safeBottom: number
  note?: string
}

export const DEVICES: Device[] = [
  {
    id: 'iphone-se',
    name: 'iPhone SE',
    os: 'ios',
    width: 375,
    height: 667,
    bezel: 12,
    radius: 0,
    notch: 'none',
    safeTop: 20,
    safeBottom: 0,
    note: 'Shortest viewport — worst case for tall screens',
  },
  {
    id: 'iphone-13-mini',
    name: 'iPhone 13 mini',
    os: 'ios',
    width: 375,
    height: 812,
    bezel: 10,
    radius: 44,
    notch: 'notch',
    safeTop: 50,
    safeBottom: 34,
  },
  {
    id: 'iphone-16',
    name: 'iPhone 16',
    os: 'ios',
    width: 393,
    height: 852,
    bezel: 10,
    radius: 52,
    notch: 'island',
    safeTop: 54,
    safeBottom: 34,
    note: 'Figma frames are 360w — this is the closest common device',
  },
  {
    id: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    os: 'ios',
    width: 440,
    height: 956,
    bezel: 10,
    radius: 56,
    notch: 'island',
    safeTop: 62,
    safeBottom: 34,
  },
  {
    id: 'figma-360',
    name: 'Figma frame (360)',
    os: 'android',
    width: 360,
    height: 780,
    bezel: 10,
    radius: 44,
    notch: 'none',
    safeTop: 44,
    safeBottom: 24,
    note: 'Exact width the design was drawn at',
  },
  {
    id: 'pixel-8',
    name: 'Pixel 8',
    os: 'android',
    width: 412,
    height: 915,
    bezel: 10,
    radius: 40,
    notch: 'punch-hole',
    safeTop: 48,
    safeBottom: 24,
  },
  {
    id: 'galaxy-a14',
    name: 'Galaxy A14 (small)',
    os: 'android',
    width: 360,
    height: 800,
    bezel: 11,
    radius: 32,
    notch: 'punch-hole',
    safeTop: 42,
    safeBottom: 24,
    note: 'Most common low-end Android in LATAM',
  },
]

export const DEFAULT_DEVICE = 'iphone-16'

export function getDevice(id: string): Device {
  return DEVICES.find((d) => d.id === id) ?? DEVICES[2]
}
