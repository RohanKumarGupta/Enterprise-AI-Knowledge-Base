import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  role: 'SUPER_ADMIN' | 'KNOWLEDGE_ADMIN' | 'EMPLOYEE'
  permissions: string[]
  departmentId?: number
}

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshAuthToken: () => Promise<void>
  setUser: (user: User) => void
  setToken: (token: string) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        // Mock authentication for demo - no async operations
        const mockUsers = [
          {
            email: 'admin@company.com',
            password: 'admin123',
            user: {
              id: 1,
              username: 'admin',
              email: 'admin@company.com',
              firstName: 'Admin',
              lastName: 'User',
              fullName: 'Admin User',
              role: 'SUPER_ADMIN' as const,
              permissions: ['USER_MANAGE', 'DOCUMENT_MANAGE', 'ANALYTICS_VIEW'],
              departmentId: 1
            }
          },
          {
            email: 'employee@company.com',
            password: 'employee123',
            user: {
              id: 2,
              username: 'employee',
              email: 'employee@company.com',
              firstName: 'Employee',
              lastName: 'User',
              fullName: 'Employee User',
              role: 'EMPLOYEE' as const,
              permissions: ['DOCUMENT_READ', 'CHAT_USE'],
              departmentId: 2
            }
          }
        ]

        const mockUser = mockUsers.find(u => u.email === email && u.password === password)
        
        if (!mockUser) {
          throw new Error('Invalid credentials')
        }

        // Instant state update - no async operations
        set({
          user: mockUser.user,
          token: 'mock-jwt-token-' + Date.now(),
          refreshToken: 'mock-refresh-token-' + Date.now(),
          isAuthenticated: true,
          isLoading: false,
        })
        
        // Instant redirect
        window.location.replace('/')
      },

      logout: () => {
        // Clear persisted storage
        localStorage.removeItem('auth-storage')
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        })
        // Instant redirect to login page
        window.location.replace('/login')
      },

      refreshAuthToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) {
          get().logout()
          return
        }

        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
          })

          if (!response.ok) {
            throw new Error('Token refresh failed')
          }

          const data = await response.json()
          set({
            token: data.accessToken,
            refreshToken: data.refreshToken,
          })
        } catch (error) {
          get().logout()
          throw error
        }
      },

      setUser: (user: User) => set({ user }),
      setToken: (token: string) => set({ token }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
