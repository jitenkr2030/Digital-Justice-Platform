import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

export interface User {
  id: number
  email: string
  username: string
  full_name: string
  role: 'admin' | 'judge' | 'lawyer' | 'police' | 'citizen' | 'business'
  organization?: string
  jurisdiction?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
  setLoading: (loading: boolean) => void
}

interface RegisterData {
  email: string
  username: string
  full_name: string
  role: string
  password: string
  organization?: string
  jurisdiction?: string
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true })
          const response = await api.post('/auth/login', { email, password })
          const { access_token, user } = response.data
          
          set({
            user,
            token: access_token,
            isAuthenticated: true,
            isLoading: false
          })
          
          // Set token in API headers
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          
        } catch (error: any) {
          set({ isLoading: false })
          throw new Error(error.response?.data?.detail || 'Login failed')
        }
      },

      register: async (data: RegisterData) => {
        try {
          set({ isLoading: true })
          const response = await api.post('/auth/register', data)
          const { access_token, user } = response.data
          
          set({
            user,
            token: access_token,
            isAuthenticated: true,
            isLoading: false
          })
          
          // Set token in API headers
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          
        } catch (error: any) {
          set({ isLoading: false })
          throw new Error(error.response?.data?.detail || 'Registration failed')
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        })
        
        // Remove token from API headers
        delete api.defaults.headers.common['Authorization']
      },

      setUser: (user: User) => {
        set({ user })
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading })
      }
    }),
    {
      name: 'global-justice-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)

// Initialize API token on app load
const savedToken = localStorage.getItem('global-justice-auth')
if (savedToken) {
  try {
    const { state } = JSON.parse(savedToken)
    if (state.token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
    }
  } catch (error) {
    console.error('Failed to parse saved auth state:', error)
  }
}