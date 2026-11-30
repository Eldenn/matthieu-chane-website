// The desktop's window rules (docs/design/os/spec.md §6), as a pure reducer: which windows are
// open, where, in which order, and what every action does to them. The components only render this
// state and dispatch actions.

export interface Size {
  w: number
  h: number
}

export interface Rect extends Size {
  x: number
  y: number
}

export interface WindowState {
  id: string
  /** The floating place; kept while the window is maximised. */
  rect: Rect
  /** Higher is nearer. The active window is the highest one that is not minimised. */
  z: number
  minimized: boolean
  maximized: boolean
}

export interface DesktopState {
  /** The area above the taskbar. */
  desk: Size
  /** In opening order, which is the taskbar's order. */
  windows: WindowState[]
  nextZ: number
  /** Windows opened since load, for the cascade. */
  opened: number
}

export type DesktopAction =
  /** Opens the window, or brings it to the front and restores it if it is already open. */
  /** `large`: a new window takes the desk from the cascade to its right and bottom margins. */
  | { type: 'open'; id: string; large?: boolean }
  | { type: 'focus'; id: string }
  | { type: 'close'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'toggleMaximize'; id: string }
  /** A click on the window's taskbar button: the active window is minimised, any other comes back. */
  | { type: 'taskbar'; id: string }
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'resize'; id: string; w: number; h: number }
  /**
   * The desk was measured. `compact` (no floating windows at this width) keeps every floating
   * place as it is, so the windows get it back when there is room again.
   */
  | { type: 'desk'; size: Size; compact?: boolean }

export const MIN_SIZE: Size = { w: 280, h: 200 }
/** Height of a window's title bar: what must stay on the desk vertically. */
export const BAR_HEIGHT = 44
/** Width of the title bar that must stay on the desk. */
export const KEEP_VISIBLE = 48

/** "01 CV": the rank on two digits, then the title, as the boot's windows are named. */
export function windowTitle(rank: number, title: string): string {
  return `${String(rank).padStart(2, '0')} ${title}`
}

const DEFAULT_SIZE: Size = { w: 560, h: 420 }
const MARGIN = 24
/** Where the cascade starts: clear of the icon column on the left of the desk. */
const ORIGIN = { x: 136, y: 24 }
const CASCADE_STEP = 32
const CASCADE_LENGTH = 6

const between = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** The rect brought back to an allowed size and to a place where its title bar can be grabbed. */
function clamp(rect: Rect, desk: Size): Rect {
  const w = between(rect.w, Math.min(MIN_SIZE.w, desk.w), desk.w)
  const h = between(rect.h, Math.min(MIN_SIZE.h, desk.h), desk.h)
  return {
    x: between(rect.x, KEEP_VISIBLE - w, desk.w - KEEP_VISIBLE),
    y: between(rect.y, 0, Math.max(0, desk.h - BAR_HEIGHT)),
    w,
    h,
  }
}

export function initialDesktop(desk: Size): DesktopState {
  return { desk, windows: [], nextZ: 1, opened: 0 }
}

/** The window that has the visitor's attention, or null when none is on the desk. */
export function activeId(state: DesktopState): string | null {
  let top: WindowState | null = null
  for (const win of state.windows) {
    if (!win.minimized && (!top || win.z > top.z)) top = win
  }
  return top?.id ?? null
}

function update(state: DesktopState, id: string, change: Partial<WindowState>): DesktopState {
  return { ...state, windows: state.windows.map((w) => (w.id === id ? { ...w, ...change } : w)) }
}

/** The window on the desk and in front of the others. */
function front(state: DesktopState, id: string): DesktopState {
  return { ...update(state, id, { z: state.nextZ, minimized: false }), nextZ: state.nextZ + 1 }
}

export function desktopReducer(state: DesktopState, action: DesktopAction): DesktopState {
  if (action.type === 'desk') {
    return {
      ...state,
      desk: action.size,
      windows: action.compact
        ? state.windows
        : state.windows.map((w) => ({ ...w, rect: clamp(w.rect, action.size) })),
    }
  }
  const win = state.windows.find((w) => w.id === action.id)
  if (action.type === 'open' && !win) {
    // A large window has no room to step aside: it starts the cascade again.
    const offset = action.large ? 0 : CASCADE_STEP * (state.opened % CASCADE_LENGTH)
    const rect = clamp(
      {
        x: ORIGIN.x + offset,
        y: ORIGIN.y + offset,
        w: action.large
          ? state.desk.w - ORIGIN.x - MARGIN
          : Math.min(DEFAULT_SIZE.w, state.desk.w - 2 * MARGIN),
        h: Math.min(action.large ? Infinity : DEFAULT_SIZE.h, state.desk.h - 2 * MARGIN),
      },
      state.desk,
    )
    return {
      ...state,
      windows: [
        ...state.windows,
        { id: action.id, rect, z: state.nextZ, minimized: false, maximized: false },
      ],
      nextZ: state.nextZ + 1,
      opened: state.opened + 1,
    }
  }
  if (!win) return state
  switch (action.type) {
    case 'open':
      return front(state, win.id)
    case 'focus':
      return activeId(state) === win.id ? state : front(state, win.id)
    case 'close':
      return { ...state, windows: state.windows.filter((w) => w !== win) }
    case 'minimize':
      return update(state, win.id, { minimized: true })
    case 'toggleMaximize':
      return update(state, win.id, { maximized: !win.maximized })
    case 'taskbar':
      return activeId(state) === win.id
        ? update(state, win.id, { minimized: true })
        : front(state, win.id)
    case 'move':
      return update(state, win.id, {
        rect: clamp({ ...win.rect, x: action.x, y: action.y }, state.desk),
      })
    case 'resize':
      return update(state, win.id, {
        rect: clamp({ ...win.rect, w: action.w, h: action.h }, state.desk),
      })
  }
}
