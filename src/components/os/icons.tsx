import type { OsAppId } from '@/content/types'

/** The pictograms: 1.5px stroke, square caps, sharp angles (BRAND §11 icons), one drawing each. */
const PATHS: Record<OsAppId | 'site' | 'close' | 'minimize' | 'maximize' | 'restore', string> = {
  cv: 'M6 3h9l3 3v15H6zM9 10h6M9 14h6',
  skills: 'M12 4v16M12 4H8L4 8v8l4 4h4M12 4h4l4 4v8l-4 4h-4M7.5 10H10M14 14h2.5',
  projet: 'M4 5h7v6H4zM13 13h7v6h-7zM11 8h5.5v5',
  contact: 'M3 6h18v12H3zM3 6l9 7 9-7',
  site: 'M3 5h18v14H3zM3 9h18',
  close: 'M6 6l12 12M18 6L6 18',
  minimize: 'M6 17h12',
  maximize: 'M6 6h12v12H6z',
  restore: 'M6 9h9v9H6zM9 9V6h9v9h-3',
}

export type OsIconName = keyof typeof PATHS

export function OsIcon({ name }: { name: OsIconName }) {
  return (
    <svg className="os-pictogram" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}
