import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import RecuperarPassword from './pages/RecuperarPassword'
import Dashboard from './pages/Dashboard'
import HojaVida from './pages/HojaVida'
import AdminPanel from './pages/AdminPanel'
import CambiarPassword from './pages/CambiarPassword'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/hoja-vida" element={<ProtectedRoute><HojaVida /></ProtectedRoute>} />
      <Route path="/cambiar-password" element={<ProtectedRoute><CambiarPassword /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute soloJTH><AdminPanel /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
