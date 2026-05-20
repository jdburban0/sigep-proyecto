import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const TIPOS_DOC = [
  'Cedula de Ciudadania',
  'Cedula de Extranjeria',
  'Pasaporte',
  'Tarjeta de Identidad'
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ tipoDocumento: 'Cedula de Ciudadania', numeroDocumento: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/login', form)
      login(data.token, data.usuario)
      navigate('/dashboard')
    } catch (err) {
      console.error('Login error:', err)
      if (!err.response) {
        setError(`Sin conexión al servidor (${err.message}) — ¿está corriendo el backend en :3001?`)
      } else {
        setError(err.response?.data?.error || `Error ${err.response.status}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-header">
        <div className="logo">sigep<span>II</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <img src="https://www.funcionpublica.gov.co/documents/418537/0/Logo_escudo_colombia.png/c15a74e0-dc76-4e7a-8e3b-f9b4e74a4e8a?t=1548195153000" alt="Colombia" style={{ height: 40 }} onError={e => e.target.style.display = 'none'} />
          <span style={{ fontSize: 12 }}>Función Pública</span>
        </div>
      </div>

      <div className="login-body">
        <div className="login-hero">
          <h2>Sistema de Gestión del Empleo <span>Público</span></h2>
          <p>
            Recuerde tener sus archivos y documentos en formato <strong>PDF</strong> y mantener copia de los mismos.
            La información aportada es con fines de gestión y no es un repositorio backup.
          </p>
          <p>
            Función Pública Colombia - SIGEP II.
          </p>
        </div>

        <div className="login-form-box">
          <h3>Iniciar Sesión</h3>
          <p className="login-subtitle">
            Campos obligatorios marcados con *
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label required">Tipo de Documento</label>
              <select
                className="form-control"
                value={form.tipoDocumento}
                onChange={e => setForm({ ...form, tipoDocumento: e.target.value })}
              >
                {TIPOS_DOC.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label required">Número de Identificación</label>
              <input
                className="form-control"
                type="text"
                value={form.numeroDocumento}
                onChange={e => setForm({ ...form, numeroDocumento: e.target.value })}
                placeholder="Ingrese su número"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Contraseña</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-control"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 16
                  }}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="mt-8 mb-16">
              <Link to="/recuperar" className="link-small">¿Olvidó su contraseña?</Link>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingrese'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
