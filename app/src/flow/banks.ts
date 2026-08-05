import type { Bank } from './types'

/** The bank list exactly as the SelectSheet lists it (node 20081:344474).
 *  Account numbers are prototype filler — the design shows names only. */
export const BANKS: Bank[] = [
  { id: 'bancolombia', name: 'Bancolombia', account: '••••4271' },
  { id: 'bogota', name: 'Banco de Bogotá', account: '••••8830' },
  { id: 'davivienda', name: 'Davivienda', account: '••••1194' },
  { id: 'bbva', name: 'BBVA Colombia', account: '••••5502' },
  { id: 'occidente', name: 'Banco de Occidente', account: '••••7768' },
  { id: 'colpatria', name: 'Scotiabank Colpatria', account: '••••3315' },
  { id: 'popular', name: 'Banco Popular', account: '••••9042' },
  { id: 'caja-social', name: 'Banco Caja Social', account: '••••6127' },
  { id: 'agrario', name: 'Banco Agrario de Colombia', account: '••••2483' },
  { id: 'itau', name: 'Itaú', account: '••••7051' },
]
