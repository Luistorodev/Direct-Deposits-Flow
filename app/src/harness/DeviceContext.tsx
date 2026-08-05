import { createContext, useContext } from 'react'
import { getDevice, type Device } from './devices'

const DeviceCtx = createContext<Device>(getDevice('iphone-16'))

export const DeviceProvider = DeviceCtx.Provider

/** Screens read the active device to honour its safe-area insets, so the
 *  same component adapts to a notch, a punch-hole, or neither. */
export function useDevice(): Device {
  return useContext(DeviceCtx)
}
