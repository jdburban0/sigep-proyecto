import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

export default function CambiarPassword() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ passwordActual: '', passwordNueva: '', confirmar: '' })
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.passwordNueva !== form.confirmar) {
      return setError('Las contraseñas no coinciden')
    }
    setLoading(true)
    try {
      await axios.put('/api/auth/cambiar-password', {
        passwordActual: form.passwordActual,
        passwordNueva: form.passwordNueva
      }, { headers: { Authorization: `Bearer ${token}` } })
      setOk('Contraseña actualizada correctamente')
      setTimeout(() => navigate('/dashboard'), 2000)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cambiar contraseña')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: '0 16px' }}>
      <div className="card">
        <div className="card-header">Cambiar Contraseña</div>
        <div style={{ padding: 24 }}>
          <p className="text-sm mb-16">
            La contraseña debe tener mínimo 6 caracteres con letras, números y al menos un carácter especial (!@#$%).
          </p>
          {error && <div className="alert alert-error">{error}</div>}
          {ok && <div className="alert alert-success">{ok}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label required">Contraseña actual</label>
              <input className="form-control" type="password" value={form.passwordActual}
                onChange={e => setForm({ ...form, passwordActual: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label required">Nueva contraseña</label>
              <input className="form-control" type="password" value={form.passwordNueva}
                onChange={e => setForm({ ...form, passwordNueva: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label required">Confirmar nueva contraseña</label>
              <input className="form-control" type="password" value={form.confirmar}
                onChange={e => setForm({ ...form, confirmar: e.target.value })} required />
            </div>
            <div className="flex-end">
              <button type="button" className="btn-secondary btn-sm" onClick={() => navigate(-1)}>Cancelar</button>
              <button type="submit" className="btn-primary btn-sm" disabled={loading} style={{ width: 'auto' }}>
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
