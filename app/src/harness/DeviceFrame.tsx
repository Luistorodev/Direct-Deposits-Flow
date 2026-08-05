import type { ReactNode } from 'react'
import type { Device } from './devices'

/** Renders the app at the device's true logical size, then scales the whole
 *  frame visually. Nothing inside the viewport knows it was scaled, so the
 *  layout under test is the real one. */
export function DeviceFrame({
  device,
  scale,
  children,
}: {
  device: Device
  scale: number
  children: ReactNode
}) {
  const outerW = device.width + device.bezel * 2
  const outerH = device.height + device.bezel * 2

  return (
    <div
      // The wrapper occupies the *scaled* footprint so surrounding layout
      // doesn't reserve the unscaled size.
      style={{ width: outerW * scale, height: outerH * scale }}
      className="shrink-0"
    >
      <div
        style={{
          width: outerW,
          height: outerH,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          padding: device.bezel,
          borderRadius: device.radius ? device.radius + device.bezel : 20,
        }}
        className="relative bg-[#0b0b0d] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)]"
      >
        <div
          style={{
            width: device.width,
            height: device.height,
            borderRadius: device.radius,
          }}
          className="relative overflow-hidden bg-canvas"
        >
          {children}
          <DeviceCutout device={device} />
        </div>
      </div>
    </div>
  )
}

/** Notch / Dynamic Island / punch-hole, drawn over the app the way the real
 *  hardware occludes it. */
function DeviceCutout({ device }: { device: Device }) {
  if (device.notch === 'none') return null

  if (device.notch === 'island') {
    return (
      <div className="pointer-events-none absolute top-[11px] left-1/2 h-[36px] w-[125px] -translate-x-1/2 rounded-full bg-black" />
    )
  }
  if (device.notch === 'notch') {
    return (
      <div className="pointer-events-none absolute top-0 left-1/2 h-[30px] w-[160px] -translate-x-1/2 rounded-b-[18px] bg-black" />
    )
  }
  return (
    <div className="pointer-events-none absolute top-[12px] left-1/2 size-[13px] -translate-x-1/2 rounded-full bg-black" />
  )
}
