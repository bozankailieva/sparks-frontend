import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { Role } from '../types'

interface AuthState {
  token: string | null
  role: Role
  walletAddress: string | null
}

interface AuthContextValue extends AuthState {
  setAuth: (token: string, role: Role, walletAddress: string) => void
  clearAuth: () => void
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  role: null,
  walletAddress: null,
  setAuth: () => {},
  clearAuth: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: localStorage.getItem('jwt'),
    role: (localStorage.getItem('role') as Role) || null,
    walletAddress: localStorage.getItem('walletAddress'),
  })

  function setAuth(token: string, role: Role, walletAddress: string) {
    localStorage.setItem('jwt', token)
    localStorage.setItem('role', role || '')
    localStorage.setItem('walletAddress', walletAddress)
    setState({ token, role, walletAddress })
  }

  function clearAuth() {
    localStorage.removeItem('jwt')
    localStorage.removeItem('role')
    localStorage.removeItem('walletAddress')
    setState({ token: null, role: null, walletAddress: null })
  }

  return (
    <AuthContext.Provider value={{ ...state, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
