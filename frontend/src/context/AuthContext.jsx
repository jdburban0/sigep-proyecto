import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = localStorage.getItem('sigep_token')
    const u = localStorage.getItem('sigep_usuario')
    if (t && u) {
      setToken(t)
      setUsuario(JSON.parse(u))
    }
    setLoading(false)
  }, [])

  function login(tokenVal, usuarioVal) {
    localStorage.setItem('sigep_token', tokenVal)
    localStorage.setItem('sigep_usuario', JSON.stringify(usuarioVal))
    setToken(tokenVal)
    setUsuario(usuarioVal)
  }

  function logout() {
    localStorage.removeItem('sigep_token')
    localStorage.removeItem('sigep_usuario')
    setToken(null)
    setUsuario(null)
  }

  function actualizarNombre(nombre) {
    const updated = { ...usuario, nombre }
    localStorage.setItem('sigep_usuario', JSON.stringify(updated))
    setUsuario(updated)
  }

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout, loading, actualizarNombre }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
