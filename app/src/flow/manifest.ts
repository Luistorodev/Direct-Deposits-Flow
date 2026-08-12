import type { FlowState } from './types'

/** The Debug menu is generated from this list, so a new entry shows up in the
 *  menu automatically.
 *
 *  `node` is the real Figma node id in "Direct Deposits V2" (section
 *  20081:345921) and `label` is that frame's name, so an entry can always be
 *  traced back to the design. `built` gates whether it's clickable yet.
 */
export type JumpTarget = {
  id: string
  label: string
  node: string
  built: boolean
  patch: Partial<FlowState>
}

export type JumpGroup = {
  group: string
  targets: JumpTarget[]
}

const BANK = { id: 'bancolombia', name: 'Bancolombia', account: '••••4271' }

/** Manage-screen jumps share these, so landing on a populated frame after an
 *  empty-state one clears the search and puts the rows back. */
const RP_LIST = { rpQuery: '', rpEmpty: false }

export const FLOW_MAP: JumpGroup[] = [
  {
    group: 'Entry',
    targets: [
      {
        id: 'dashboard',
        label: 'Home / Dashboard Principal',
        node: '19896:62436',
        built: true,
        patch: { screen: 'dashboard' },
      },
      {
        id: 'add-funds',
        label: 'Add Funds / Seleccionar Método de Fondeo',
        node: '19981:29317',
        built: true,
        patch: { screen: 'add-funds' },
      },
      {
        id: 'cop-sheet',
        label: 'Add Funds / Bottom Sheet Opciones COP',
        node: '19997:51554',
        built: true,
        patch: { screen: 'add-funds', method: 'cop', sheet: 'cop-options' },
      },
      {
        id: 'send-money-onb',
        label: 'Send Money / Onboarding Transferencia',
        node: '20080:30068',
        built: true,
        patch: { screen: 'send-money-onboarding', method: 'cop' },
      },
    ],
  },
  {
    group: 'Quote',
    targets: [
      {
        id: 'quote-loading',
        label: 'Add Funds / Skeleton Loading Cotización',
        node: '20081:66025',
        built: true,
        patch: { screen: 'amount', method: 'cop', loadingQuote: true },
      },
      {
        id: 'quote-empty',
        label: 'Add Funds / Cotización Monto Vacío (COP)',
        node: '19990:47585',
        built: true,
        patch: { screen: 'amount', method: 'cop', amountRaw: '' },
      },
      {
        id: 'quote-filled',
        label: 'Add Funds / Cotización Monto Ingresado (COP)',
        node: '19990:47586',
        built: true,
        patch: { screen: 'amount', method: 'cop', amountRaw: '200000' },
      },
      {
        // Not a separate Figma frame — the reverse-entry state of the same
        // screen, listed so it can be validated directly.
        id: 'quote-reverse',
        label: 'Cotización · typing in USDc (reverse)',
        node: '19990:47586',
        built: true,
        patch: {
          screen: 'amount',
          method: 'cop',
          entry: 'receive',
          amountRaw: '5000',
        },
      },
      {
        id: 'quote-limit',
        label: 'Add Funds / Cotización Alerta Límite $3,000 (COP)',
        node: '19990:47587',
        built: true,
        patch: { screen: 'amount', method: 'cop', amountRaw: '4000000000' },
      },
      {
        id: 'usdc-overlay',
        label: 'Add Funds / Overlay Explicación Conversión USDc',
        node: '19990:29786',
        built: true,
        patch: { screen: 'amount', method: 'cop', overlay: 'usdc-explainer' },
      },
    ],
  },
  {
    group: 'Review',
    targets: [
      {
        id: 'review-empty',
        label: 'Add Funds / Revisión Depósito (Banco Vacío)',
        node: '20081:344202',
        built: true,
        patch: { screen: 'review', method: 'cop', amountRaw: '200000' },
      },
      {
        id: 'bank-sheet',
        label: 'Add Funds / Seleccionar Banco (Bottom Sheet)',
        node: '20081:344474',
        built: true,
        patch: { screen: 'review', method: 'cop', sheet: 'bank-picker' },
      },
      {
        id: 'review-bank',
        label: 'Add Funds / Revisión Depósito (Bancolombia)',
        node: '19997:51862',
        built: true,
        patch: { screen: 'review', method: 'cop', bank: BANK },
      },
    ],
  },
  {
    group: 'Outcome · in process',
    targets: [
      {
        id: 'processing',
        label: 'Add Funds / Pantalla Depósito en Proceso',
        node: '19997:52017',
        built: true,
        patch: { screen: 'processing', status: 'processing' },
      },
      {
        id: 'dash-processing',
        label: 'Home / Toast Depósito en Proceso',
        // Redrawn on the revamped Dashboard/Home; the old 19997:52098 frame
        // was deleted from the section.
        node: '20339:32336',
        built: true,
        patch: {
          screen: 'dashboard',
          status: 'processing',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
    ],
  },
  {
    group: 'Outcome · failed',
    targets: [
      {
        id: 'failed',
        label: 'Add Funds / Pantalla Depósito Fallido',
        node: '19997:53701',
        built: true,
        patch: { screen: 'failed', status: 'failed' },
      },
      {
        id: 'dash-failed',
        label: 'Home / Toast Depósito Fallido',
        node: '19999:55234',
        built: true,
        patch: {
          screen: 'dashboard',
          status: 'failed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
      {
        id: 'detail-failed',
        label: 'Detalle Transacción / Depósito Fallido',
        node: '19999:55580',
        built: true,
        patch: {
          screen: 'transaction-detail',
          status: 'failed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
    ],
  },
  {
    group: 'Outcome · completed',
    targets: [
      {
        id: 'dash-completed',
        label: 'Home / Toast Depósito Completado',
        node: '19997:52328',
        built: true,
        patch: {
          screen: 'dashboard',
          status: 'completed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
      {
        id: 'detail-completed',
        label: 'Detalle Transacción / Depósito Completado',
        node: '19997:53301',
        built: true,
        patch: {
          screen: 'transaction-detail',
          status: 'completed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
      {
        id: 'dash-completed-2',
        label: 'Home / Dashboard Depósito Completado',
        node: '20081:344884',
        built: true,
        patch: {
          screen: 'dashboard',
          status: 'completed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
      {
        id: 'detail-cop',
        label: 'Detalle Transacción / Depósito COP Completado',
        node: '20081:345224',
        built: true,
        patch: {
          screen: 'transaction-detail',
          status: 'completed',
          depositInFeed: true,
          method: 'cop',
          amountRaw: '100000000',
        },
      },
      {
        id: 'dash-post',
        label: 'Home / Dashboard Post-Depósito',
        node: '20081:345461',
        built: true,
        patch: { screen: 'dashboard', depositInFeed: true },
      },
      {
        id: 'detail-cop-2',
        label: 'Detalle Transacción / Depósito COP Completado 2',
        node: '20081:345462',
        built: true,
        patch: { screen: 'transaction-detail', depositInFeed: true },
      },
    ],
  },
  {
    group: 'Notifications',
    targets: [
      {
        id: 'push-usd',
        label: 'Push Notification / Depósito Recibido',
        node: '19997:52018',
        built: true,
        patch: { screen: 'push-preview', notification: 'usd' },
      },
      {
        id: 'push-cop',
        label: 'Push Notification / Depósito COP Recibido',
        node: '20081:345404',
        built: true,
        patch: { screen: 'push-preview', notification: 'cop' },
      },
      {
        id: 'email-usd',
        label: 'Email / Confirmación Depósito Recibido',
        node: '19997:52026',
        built: true,
        patch: { screen: 'email-preview', notification: 'usd' },
      },
      {
        id: 'email-cop',
        label: 'Email / Confirmación Depósito COP',
        node: '20081:345378',
        built: true,
        patch: { screen: 'email-preview', notification: 'cop' },
      },
      {
        id: 'email-rp-link',
        label: 'Email / Link de Pago Guardado',
        node: '20229:17232',
        built: true,
        patch: { screen: 'email-preview', notification: 'rp-link' },
      },
      {
        id: 'email-rp-expired',
        label: 'Email / Link Expirado',
        node: '20229:17293',
        built: true,
        patch: { screen: 'email-preview', notification: 'rp-expired' },
      },
    ],
  },
  {
    group: 'Request payment',
    targets: [
      {
        id: 'rp-empty',
        label: 'Request Payment / Monto Vacío',
        node: '20003:55724',
        built: true,
        patch: { screen: 'rp-amount', rpAmountRaw: '' },
      },
      {
        id: 'rp-filled',
        label: 'Request Payment / Monto Ingresado',
        node: '20004:7180',
        built: true,
        patch: { screen: 'rp-amount', rpAmountRaw: '200000' },
      },
      {
        id: 'rp-loading',
        label: 'Request Payment / Creando Link (Loading)',
        node: '20004:7247',
        built: true,
        patch: { screen: 'rp-amount', rpAmountRaw: '200000', rpCreating: true },
      },
      {
        id: 'rp-qr',
        label: 'Request Payment / QR y Link de Pago',
        node: '20023:24210',
        built: true,
        patch: { screen: 'rp-qr', rpAmountRaw: '20000' },
      },
      {
        id: 'rp-share',
        label: 'Request Payment / Compartir Link (Share Sheet)',
        node: '20023:24290',
        built: true,
        patch: { screen: 'rp-qr', rpAmountRaw: '20000', sheet: 'rp-share' },
      },
      {
        id: 'rp-copied',
        label: 'Request Payment / Link Copiado (Toast)',
        node: '20023:24374',
        built: true,
        patch: {
          screen: 'rp-qr',
          rpAmountRaw: '20000',
          toast: { id: 'copied', tone: 'success', title: 'Link copied to clipboard' },
        },
      },
      {
        id: 'rp-manage',
        label: 'Request Payment / Gestionar Links (Awaiting)',
        node: '20025:24671',
        built: true,
        patch: { screen: 'rp-manage', rpTab: 'awaiting', ...RP_LIST },
      },
      {
        id: 'rp-detail',
        label: 'Request Payment / Detalle Link (Bottom Sheet)',
        node: '20025:24763',
        built: true,
        patch: {
          screen: 'rp-manage',
          rpTab: 'awaiting',
          sheet: 'rp-link-detail',
          ...RP_LIST,
        },
      },
      {
        id: 'rp-history',
        label: 'Request Payment / Historial Solicitudes (Past)',
        node: '20080:65798',
        built: true,
        patch: { screen: 'rp-manage', rpTab: 'past', ...RP_LIST },
      },
      {
        id: 'rp-manage-empty',
        label: 'Request Payment / Empty State',
        node: '20339:32868',
        built: true,
        patch: {
          screen: 'rp-manage',
          rpTab: 'awaiting',
          rpQuery: '',
          rpEmpty: true,
        },
      },
      {
        id: 'rp-no-results',
        label: 'Request Payment / Empty State (sin resultados)',
        node: '20339:32984',
        built: true,
        patch: {
          screen: 'rp-manage',
          rpTab: 'awaiting',
          // The seeded rows include an $8,000.00 link, so the frame's query
          // only comes up empty with the list emptied too.
          rpQuery: '8,000',
          rpEmpty: true,
        },
      },
    ],
  },
]

/** Toasts are independent of screens, so the menu triggers them separately.
 *  One line each — the design system's Toast has a single copy slot. */
export const TOAST_PRESETS = [
  {
    id: 'processing',
    label: 'Deposit in process',
    toast: {
      id: 'processing',
      tone: 'info' as const,
      title: 'Your deposit is on its way',
    },
  },
  {
    id: 'failed',
    label: 'Deposit failed',
    toast: {
      id: 'failed',
      tone: 'error' as const,
      title: 'We couldn’t complete your deposit',
    },
  },
  {
    id: 'completed',
    label: 'Deposit completed',
    toast: {
      id: 'completed',
      tone: 'success' as const,
      title: '15.00 USDc added to your balance',
    },
  },
]
