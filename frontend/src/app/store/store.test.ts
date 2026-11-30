import { describe, expect, it } from 'vitest'
import { store } from './store'
import { setTheme, toggleSidebar, toggleTheme } from './uiSlice'

describe('Redux Store', () => {
  it('should initialize with the correct UI state', () => {
    const state = store.getState()

    expect(state.ui.theme).toBe('light')
    expect(state.ui.sidebarOpen).toBe(true)
  })

  it('should toggle the theme', () => {
    store.dispatch(toggleTheme())

    expect(store.getState().ui.theme).toBe('dark')
  })

  it('should set a specific theme', () => {
    store.dispatch(setTheme('light'))

    expect(store.getState().ui.theme).toBe('light')
  })

  it('should toggle the sidebar', () => {
    store.dispatch(toggleSidebar())

    expect(store.getState().ui.sidebarOpen).toBe(false)
  })
})
