import { create } from 'zustand'
import type { IUser } from '../types/user'

interface UserState {
  mongoUser: IUser | null
  isLoading: boolean
  setMongoUser: (user: IUser | null) => void
  setLoading: (loading: boolean) => void
  clearUser: () => void
}

export const useUserStore = create<UserState>((set) => ({
  mongoUser: null,
  isLoading: true,
  setMongoUser: (user) => set({ mongoUser: user }),
  setLoading: (loading) => set({ isLoading: loading }),
  clearUser: () => set({ mongoUser: null, isLoading: false }),
}))
