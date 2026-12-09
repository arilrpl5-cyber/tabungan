import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import db from '../database/db'
import { initDefaultData } from '../database/db'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      await initDefaultData()
      const saved = localStorage.getItem('satuda_user')
      if (saved) {
        setUser(JSON.parse(saved))
      }
      setLoading(false)
    }
    init()
  }, [])

  const login = useCallback(async (username, pin) => {
    const found = await db.users.where('username').equals(username).first()
    if (!found || found.pin !== pin) {
      throw new Error('Username atau PIN salah')
    }
    const userData = { id: found.id, username: found.username, name: found.name, role: found.role }
    setUser(userData)
    localStorage.setItem('satuda_user', JSON.stringify(userData))
    return userData
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('satuda_user')
  }, [])

  const value = { user, loading, login, logout, isAuthenticated: !!user }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
