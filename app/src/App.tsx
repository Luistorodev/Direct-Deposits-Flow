import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScreenRouter } from './flow/ScreenRouter'
import { FlowProvider, useDispatch } from './flow/store'
import { DebugMenu } from './harness/DebugMenu'
import { DeviceFrame } from './harness/DeviceFrame'
import { DeviceProvider } from './harness/DeviceContext'
import { DEFAULT_DEVICE, getDevice } from './harness/devices'

export default function App() {
  const [deviceId, setDeviceId] = useState(DEFAULT_DEVICE)
  const [debugOpen, setDebugOpen] = useState(true)
  const [autoFit, setAutoFit] = useState(true)
  const [manualScale, setManualScale] = useState(1)
  const [fitScale, setFitScale] = useState(1)

  const device = getDevice(deviceId)
  const stageRef = useRef<HTMLDivElement>(null)

  // Fit the tallest devices into short windows without cropping.
  useLayoutEffect(() => {
    if (!autoFit) return
    const el = stageRef.current
    if (!el) return

    const measure = () => {
      const padding = 80
      const available = el.clientHeight - padding
      const needed = device.height + device.bezel * 2
      setFitScale(Math.min(1, Math.max(0.4, available / needed)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [autoFit, device])

  const scale = autoFit ? fitScale : manualScale

  return (
    <FlowProvider>
      <DeviceProvider value={device}>
        <div className="desk flex h-full">
          <DebugMenu
            open={debugOpen}
            onToggle={() => setDebugOpen((v) => !v)}
            device={device}
            onDevice={setDeviceId}
            scale={scale}
            onScale={(v) => {
              setAutoFit(false)
              setManualScale(v)
            }}
            autoFit={autoFit}
            onAutoFit={setAutoFit}
          />

          <div
            ref={stageRef}
            className="flex h-full flex-1 items-center justify-center overflow-hidden transition-[padding] duration-300"
            style={{ paddingLeft: debugOpen ? 340 : 0 }}
          >
            <div className="flex flex-col items-center gap-4">
              <DeviceFrame device={device} scale={scale}>
                <ScreenRouter />
              </DeviceFrame>
              <p className="font-mono text-[11px] text-white/35">
                {device.name} · {device.width}×{device.height} ·{' '}
                {Math.round(scale * 100)}%
              </p>
            </div>
          </div>

          <Shortcuts onToggleDebug={() => setDebugOpen((v) => !v)} />
        </div>
      </DeviceProvider>
    </FlowProvider>
  )
}

/** Keyboard shortcuts live inside FlowProvider so they can drive the flow:
 *  D toggles the menu, Backspace goes back, R resets. */
function Shortcuts({ onToggleDebug }: { onToggleDebug: () => void }) {
  const dispatch = useDispatch()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return

      if (e.key === 'd' || e.key === 'D') onToggleDebug()
      if (e.key === 'Backspace') {
        e.preventDefault()
        dispatch({ type: 'back' })
      }
      if (e.key === 'r' || e.key === 'R') dispatch({ type: 'reset' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch, onToggleDebug])

  return null
}
