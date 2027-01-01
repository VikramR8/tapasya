import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { fetchCurrentUser, loginUser, registerUser } from "@/api/authApi"
import { getStoredToken, setStoredToken, setUnauthorizedListener } from "@/api/client"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    setStoredToken(null)
    setToken(null)
    setUser(null)
    setInitializing(false)
  }, [])

  useEffect(() => {
    setUnauthorizedListener(clearSession)
    return () => setUnauthorizedListener(null)
  }, [clearSession])

  useEffect(() => {
    if (!token) {
      return
    }
    let cancelled = false
    fetchCurrentUser()
      .then((profile) => {
        if (!cancelled) setUser(profile)
      })
      .catch(() => {
        if (!cancelled) clearSession()
      })
      .finally(() => {
        if (!cancelled) setInitializing(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, clearSession])

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials)
    setStoredToken(res.accessToken)
    setToken(res.accessToken)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload)
    setStoredToken(res.accessToken)
    setToken(res.accessToken)
    setUser(res.user)
    return res.user
  }, [])

  const updateUser = useCallback((updatedProfile) => {
    setUser(updatedProfile)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        initializing,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout: clearSession,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
