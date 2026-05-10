import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      setAuth: (user, access, refresh) => {
        // Store tokens in localStorage using the keys the API interceptor expects
        localStorage.setItem('access', access)
        if (refresh) localStorage.setItem('refresh', refresh)
        set({ user, isAuthenticated: true })
      },

      updateUser: (userData) => {
        set((state) => ({ user: { ...state.user, ...userData } }))
      },

      logout: () => {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
        set({ user: null, isAuthenticated: false })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

export default useAuthStore
