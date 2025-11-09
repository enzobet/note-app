import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, type UserSettings } from '@/models/Settings'

/**
 * Settings context value
 */
interface SettingsContextValue {
  settings: UserSettings
  updateSettings: (partial: Partial<UserSettings>) => void
  resetSettings: () => void
  isLoading: boolean
}

/**
 * Settings context
 */
const SettingsContext = createContext<SettingsContextValue | undefined>(undefined)

/**
 * Local storage key for persisting settings
 */
const SETTINGS_STORAGE_KEY = 'note-app-settings'

/**
 * Settings provider component
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS)
  const [isLoading, setIsLoading] = useState(true)

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as UserSettings
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
      } catch (error) {
        console.error('Failed to save settings:', error)
      }
    }
  }, [settings, isLoading])

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev: UserSettings) => ({ ...prev, ...partial }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value: SettingsContextValue = {
    settings,
    updateSettings,
    resetSettings,
    isLoading,
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

/**
 * Hook to access settings context
 * @throws Error if used outside SettingsProvider
 */
export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
