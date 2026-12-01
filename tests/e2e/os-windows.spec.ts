// The desktop's window rules (docs/design/os/spec.md §6), as pure logic: no browser.
import { expect, test } from '@playwright/test'

import {
  activeId,
  desktopReducer,
  initialDesktop,
  type DesktopAction,
  type DesktopState,
} from '../../src/lib/os-windows'

const desk = { w: 1000, h: 600 }
const run = (...actions: DesktopAction[]) => actions.reduce(desktopReducer, initialDesktop(desk))
const open = (id: string): DesktopAction => ({ type: 'open', id })
const win = (s: DesktopState, id: string) => s.windows.find((w) => w.id === id)!

test('open: default size, cascade, active on top', () => {
  const s = run(open('cv'), open('skills'))
  expect(win(s, 'cv').rect).toEqual({ x: 136, y: 24, w: 560, h: 420 })
  expect(win(s, 'skills').rect).toEqual({ x: 168, y: 56, w: 560, h: 420 })
  expect(activeId(s)).toBe('skills')
})

test('open twice: one window, brought to the front and restored', () => {
  const s = run(open('cv'), open('skills'), { type: 'minimize', id: 'cv' }, open('cv'))
  expect(s.windows.map((w) => w.id)).toEqual(['cv', 'skills'])
  expect(win(s, 'cv').minimized).toBe(false)
  expect(activeId(s)).toBe('cv')
})

test('the cascade starts again after six windows', () => {
  const s = run(...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(open))
  expect(win(s, 'f').rect.x).toBe(296)
  expect(win(s, 'g').rect.x).toBe(136)
})

test('focus, close, minimise hand the active window to the next in the stack', () => {
  expect(activeId(run(open('cv'), open('skills'), { type: 'focus', id: 'cv' }))).toBe('cv')
  expect(activeId(run(open('cv'), open('skills'), { type: 'close', id: 'skills' }))).toBe('cv')
  expect(activeId(run(open('cv'), open('skills'), { type: 'minimize', id: 'skills' }))).toBe('cv')
  expect(activeId(run(open('cv'), { type: 'close', id: 'cv' }))).toBeNull()
})

test('taskbar: minimises the active window, restores and fronts any other', () => {
  const s = run(open('cv'), open('skills'), { type: 'taskbar', id: 'skills' })
  expect(win(s, 'skills').minimized).toBe(true)
  expect(activeId(run(open('cv'), open('skills'), { type: 'taskbar', id: 'cv' }))).toBe('cv')
  const restored = desktopReducer(s, { type: 'taskbar', id: 'skills' })
  expect(win(restored, 'skills').minimized).toBe(false)
  expect(activeId(restored)).toBe('skills')
})

test('maximise keeps the floating place and gives it back', () => {
  const max = run(open('cv'), { type: 'toggleMaximize', id: 'cv' })
  expect(win(max, 'cv').maximized).toBe(true)
  const back = desktopReducer(max, { type: 'toggleMaximize', id: 'cv' })
  expect(win(back, 'cv')).toMatchObject({
    maximized: false,
    rect: { x: 136, y: 24, w: 560, h: 420 },
  })
})

test('move: the title bar never leaves the desk', () => {
  const at = (x: number, y: number) =>
    win(run(open('cv'), { type: 'move', id: 'cv', x, y }), 'cv').rect
  expect(at(-9999, -9999)).toMatchObject({ x: 48 - 560, y: 0 })
  expect(at(9999, 9999)).toMatchObject({ x: 1000 - 48, y: 600 - 44 })
})

test('resize: between the minimum and the desk', () => {
  const to = (w: number, h: number) =>
    win(run(open('cv'), { type: 'resize', id: 'cv', w, h }), 'cv').rect
  expect(to(1, 1)).toMatchObject({ w: 280, h: 200 })
  expect(to(9999, 9999)).toMatchObject({ w: 1000, h: 600 })
})

test('a smaller desk brings every window back inside', () => {
  const s = run(
    open('cv'),
    { type: 'move', id: 'cv', x: 900, y: 500 },
    { type: 'desk', size: { w: 500, h: 300 } },
  )
  expect(win(s, 'cv').rect).toEqual({ x: 452, y: 256, w: 500, h: 300 })
})

test('a desk smaller than the minimum size: the window is the desk', () => {
  const s = desktopReducer(initialDesktop({ w: 200, h: 150 }), open('cv'))
  expect(win(s, 'cv').rect).toMatchObject({ w: 200, h: 150 })
})

test('an unknown id changes nothing', () => {
  const s = run(open('cv'))
  expect(desktopReducer(s, { type: 'close', id: 'nope' })).toBe(s)
})

test('a compact desk keeps every floating place for when there is room again', () => {
  const moved = run(open('cv'), { type: 'move', id: 'cv', x: 400, y: 100 })
  const small = desktopReducer(moved, { type: 'desk', size: { w: 400, h: 700 }, compact: true })
  expect(small.desk).toEqual({ w: 400, h: 700 })
  expect(win(small, 'cv').rect).toEqual({ x: 400, y: 100, w: 560, h: 420 })
  const back = desktopReducer(small, { type: 'desk', size: desk })
  expect(win(back, 'cv').rect).toEqual({ x: 400, y: 100, w: 560, h: 420 })
})

test('a large window takes the desk from the cascade to its margins', () => {
  const s = run({ type: 'open', id: 'site', large: true })
  expect(win(s, 'site').rect).toEqual({ x: 136, y: 24, w: 840, h: 552 })
})
