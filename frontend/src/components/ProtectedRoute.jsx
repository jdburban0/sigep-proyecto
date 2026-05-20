import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, soloJTH = false }) {
  const { usuario, loading } = useAuth()
  if (loading) return <div className="loading">Cargando...</div>
  if (!usuario) return <Navigate to="/login" replace />
  if (soloJTH && usuario.rol !== 'JTH') return <Navigate to="/dashboard" replace />
  return children
}
