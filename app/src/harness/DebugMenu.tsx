import { AnimatePresence, motion } from 'framer-motion'
import { FLOW_MAP, TOAST_PRESETS } from '../flow/manifest'
import { useDispatch, useFlow } from '../flow/store'
import { DEVICES, type Device } from './devices'

export function DebugMenu({
  open,
  onToggle,
  device,
  onDevice,
  scale,
  onScale,
  autoFit,
  onAutoFit,
}: {
  open: boolean
  onToggle: () => void
  device: Device
  onDevice: (id: string) => void
  scale: number
  onScale: (v: number) => void
  autoFit: boolean
  onAutoFit: (v: boolean) => void
}) {
  const state = useFlow()
  const dispatch = useDispatch()

  return (
    <>
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13px]
                   font-medium text-white/90 backdrop-blur transition hover:bg-white/20"
      >
        <span className="text-[15px] leading-none">⌘</span>
        {open ? 'Hide debug' : 'Debug menu'}
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 text-[11px]">D</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -360, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -360, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed top-0 bottom-0 left-0 z-40 flex w-[340px] flex-col overflow-y-auto
                       border-r border-white/10 bg-[#17161b]/95 pt-16 text-white/90 backdrop-blur-xl"
          >
            <div className="space-y-6 px-5 pb-10">
              {/* ---- Device ------------------------------------------- */}
              <Section title="Device">
                <div className="grid gap-1.5">
                  {DEVICES.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => onDevice(d.id)}
                      className={`rounded-lg px-3 py-2 text-left text-[13px] transition ${
                        d.id === device.id
                          ? 'bg-[#7a50f7] text-white'
                          : 'bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-medium">{d.name}</span>
                        <span className="font-mono text-[11px] opacity-70">
                          {d.width}×{d.height}
                        </span>
                      </span>
                      {d.note && (
                        <span className="mt-0.5 block text-[11px] leading-tight opacity-60">
                          {d.note}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </Section>

              {/* ---- Zoom -------------------------------------------- */}
              <Section title="Zoom">
                <label className="mb-2 flex items-center gap-2 text-[12px] opacity-80">
                  <input
                    type="checkbox"
                    checked={autoFit}
                    onChange={(e) => onAutoFit(e.target.checked)}
                    className="accent-[#7a50f7]"
                  />
                  Fit to window
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0.5}
                    max={1.4}
                    step={0.05}
                    value={scale}
                    disabled={autoFit}
                    onChange={(e) => onScale(Number(e.target.value))}
                    className="flex-1 accent-[#7a50f7] disabled:opacity-40"
                  />
                  <span className="w-10 text-right font-mono text-[12px] opacity-70">
                    {Math.round(scale * 100)}%
                  </span>
                </div>
              </Section>

              {/* ---- Jump to screen ---------------------------------- */}
              <Section title="Jump to screen">
                <div className="space-y-4">
                  {FLOW_MAP.map((g) => (
                    <div key={g.group}>
                      <p className="mb-1.5 text-[11px] font-semibold tracking-wider uppercase opacity-45">
                        {g.group}
                      </p>
                      <div className="grid gap-1">
                        {g.targets.map((t) => (
                          <button
                            key={t.id}
                            disabled={!t.built}
                            onClick={() =>
                              dispatch({ type: 'debug-jump', patch: t.patch })
                            }
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px]
                                       transition enabled:hover:bg-white/10 disabled:opacity-30"
                          >
                            <span className="flex-1">
                              {t.label}
                              <span className="block font-mono text-[10px] opacity-40">
                                {t.node}
                              </span>
                            </span>
                            {!t.built && (
                              <span className="shrink-0 text-[10px] opacity-60">
                                soon
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              {/* ---- Toasts ------------------------------------------ */}
              <Section title="Fire a toast">
                <div className="grid gap-1">
                  {TOAST_PRESETS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => dispatch({ type: 'toast', toast: t.toast })}
                      className="rounded-lg bg-white/5 px-3 py-1.5 text-left text-[12.5px] transition hover:bg-white/10"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </Section>

              {/* ---- State ------------------------------------------- */}
              <Section title="State">
                <pre className="max-h-56 overflow-auto rounded-lg bg-black/40 p-3 font-mono text-[11px] leading-relaxed opacity-80">
                  {JSON.stringify(
                    { ...state, history: state.history.join(' → ') || '—' },
                    null,
                    1,
                  )}
                </pre>
                <button
                  onClick={() => dispatch({ type: 'reset' })}
                  className="mt-2 w-full rounded-lg bg-white/10 py-2 text-[12.5px] font-medium transition hover:bg-white/20"
                >
                  Reset flow
                </button>
              </Section>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-[12px] font-semibold tracking-wider uppercase opacity-55">
        {title}
      </h2>
      {children}
    </section>
  )
}
