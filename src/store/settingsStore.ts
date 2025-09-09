import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { api, UserPreferences } from '@/lib/api'

interface SettingsStore extends UserPreferences {
  loading: boolean
  
  // Actions
  loadSettings: () => Promise<void>
  updateSettings: (settings: Partial<UserPreferences>) => Promise<void>
  toggleTheme: () => void
  toggleHiddenFiles: () => void
  setViewMode: (mode: 'list' | 'grid') => void
  setSortBy: (sortBy: 'name' | 'size' | 'date') => void
  setSortOrder: (order: 'asc' | 'desc') => void
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      viewMode: 'list',
      showHiddenFiles: false,
      sortBy: 'name',
      sortOrder: 'asc',
      theme: 'light',
      loading: false,

      loadSettings: async () => {
        set({ loading: true })
        try {
          const settings = await api.getSettings()
          set({ ...settings, loading: false })
        } catch (error) {
          console.error('Failed to load settings:', error)
          set({ loading: false })
        }
      },

      updateSettings: async (settings) => {
        const newSettings = { ...get(), ...settings }
        set(newSettings)
        
        try {
          await api.updateSettings(newSettings)
        } catch (error) {
          console.error('Failed to save settings:', error)
        }
      },

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light'
        get().updateSettings({ theme: newTheme })
        
        // Apply theme to document
        if (newTheme === 'dark') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      },

      toggleHiddenFiles: () => {
        get().updateSettings({ showHiddenFiles: !get().showHiddenFiles })
      },

      setViewMode: (mode) => {
        get().updateSettings({ viewMode: mode })
      },

      setSortBy: (sortBy) => {
        get().updateSettings({ sortBy })
      },

      setSortOrder: (order) => {
        get().updateSettings({ sortOrder })
      },
    }),
    {
      name: 'file-manager-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
)