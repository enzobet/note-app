import '@testing-library/jest-dom'
import { MantineProvider } from '@mantine/core'
import { render as rtlRender } from '@testing-library/react'
import type { ReactElement } from 'react'

// Polyfill ResizeObserver for Mantine ScrollArea
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Custom render function that wraps components with MantineProvider
function customRender(ui: ReactElement, options = {}) {
  return rtlRender(ui, {
    wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    ...options,
  })
}

// Re-export everything from testing-library
export * from '@testing-library/react'

// Override the default render with our custom one
export { customRender as render }
