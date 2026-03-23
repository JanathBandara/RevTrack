import { create } from 'zustand'

interface UIState {
  isSettingsDirty: boolean
  setIsSettingsDirty: (isDirty: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  isSettingsDirty: false,
  setIsSettingsDirty: (isDirty) => set({ isSettingsDirty: isDirty }),
}))
