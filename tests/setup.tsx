import '@testing-library/jest-dom'
import { MantineProvider } from '@mantine/core'
import { createElement } from 'react'
import { vi } from 'vitest'

// Polyfill ResizeObserver for Mantine ScrollArea
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Mock window.matchMedia for Mantine
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock the render function from @testing-library/react to always wrap with MantineProvider
vi.mock('@testing-library/react', async () => {
  const actual = await vi.importActual('@testing-library/react')
  
  return {
    ...actual,
    render: (ui: any, options: any = {}) => {
      const wrapped = createElement(MantineProvider, {}, ui)
      return (actual as any).render(wrapped, options)
    },
  }
})

