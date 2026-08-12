import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import { convertEntry } from './money'
import type { Action, FlowState } from './types'

export const INITIAL: FlowState = {
  screen: 'dashboard',
  sheet: null,
  overlay: null,
  history: [],
  dir: 'jump',
  method: null,
  copIntent: null,
  amountRaw: '',
  entry: 'send',
  bank: null,
  rateTick: 0,
  status: 'processing',
  toast: null,
  loadingQuote: false,
  rpAmountRaw: '',
  rpCreating: false,
  rpTab: 'awaiting',
  rpQuery: '',
  rpEmpty: false,
  notification: 'usd',
  depositInFeed: false,
}

function reducer(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case 'go':
      if (action.screen === state.screen) return { ...state, sheet: null }
      return {
        ...state,
        screen: action.screen,
        sheet: null,
        overlay: null,
        history: [...state.history, state.screen],
        dir: 'forward',
      }

    case 'back': {
      // Layers unwind before the screen does — same as the real app.
      if (state.overlay) return { ...state, overlay: null }
      if (state.sheet) return { ...state, sheet: null }
      const prev = state.history.at(-1)
      if (!prev) return state
      return {
        ...state,
        screen: prev,
        history: state.history.slice(0, -1),
        dir: 'back',
      }
    }

    case 'open-sheet':
      return { ...state, sheet: action.sheet }
    case 'close-sheet':
      return { ...state, sheet: null }
    case 'open-overlay':
      return { ...state, overlay: action.overlay }
    case 'close-overlay':
      return { ...state, overlay: null }

    case 'pick-method':
      return { ...state, method: action.method }
    case 'pick-cop-intent':
      return { ...state, copIntent: action.intent }

    case 'digit': {
      // Cap at 12 digits; drop leading zeros so "0" + "5" reads as "5".
      const key = action.field === 'request' ? 'rpAmountRaw' : 'amountRaw'
      const next = (state[key] + action.value).replace(/^0+(?=\d)/, '')
      if (next.length > 12) return state
      return { ...state, [key]: next }
    }
    case 'backspace': {
      const key = action.field === 'request' ? 'rpAmountRaw' : 'amountRaw'
      return { ...state, [key]: state[key].slice(0, -1) }
    }
    case 'clear-amount':
      return { ...state, amountRaw: '', rpAmountRaw: '' }

    case 'set-entry': {
      if (action.entry === state.entry) return state
      // Convert the typed value to the other side so the field the user was
      // looking at keeps its number instead of resetting to zero.
      const converted = convertEntry(
        state.method ?? 'cop',
        state.amountRaw,
        state.entry,
        action.entry,
        state.rateTick,
      )
      return { ...state, entry: action.entry, amountRaw: converted }
    }

    case 'deposit-created':
      return { ...state, depositInFeed: true }

    case 'set-rp-creating':
      return { ...state, rpCreating: action.value }
    case 'set-rp-tab':
      return { ...state, rpTab: action.tab }
    case 'set-rp-query':
      return { ...state, rpQuery: action.value }

    case 'pick-bank':
      return { ...state, bank: action.bank, sheet: null }

    case 'requote':
      return { ...state, rateTick: state.rateTick + 1 }

    case 'set-status':
      return { ...state, status: action.status }
    case 'toast':
      return { ...state, toast: action.toast }
    case 'set-loading-quote':
      return { ...state, loadingQuote: action.value }

    case 'debug-jump':
      // A jump is not navigation: it replaces state wholesale and clears
      // history so back doesn't lead somewhere the user never was.
      return { ...state, ...action.patch, history: [], dir: 'jump' }

    case 'reset':
      return INITIAL

    default:
      return state
  }
}

const StateCtx = createContext<FlowState>(INITIAL)
const DispatchCtx = createContext<Dispatch<Action>>(() => {})

export function FlowProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL)
  const value = useMemo(() => state, [state])
  return (
    <StateCtx.Provider value={value}>
      <DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider>
    </StateCtx.Provider>
  )
}

export function useFlow() {
  return useContext(StateCtx)
}

export function useDispatch() {
  return useContext(DispatchCtx)
}
