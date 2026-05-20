import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const TIPOS_DOC = ['Cedula de Ciudadania', 'Cedula de Extranjeria', 'Pasaporte', 'Tarjeta de Identidad']

export default function RecuperarPassword() {
  const [form, setForm] = useState({ tipoDocumento: 'Cedula de Ciudadania', numeroDocumento: '' })
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setMensaje('')
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/recuperar', form)
      setMensaje(data.mensaje)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al recuperar contraseña')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-header">
        <div className="logo">sigep<span>II</span></div>
      </div>
      <div className="login-body" style={{ justifyContent: 'center' }}>
        <div className="login-form-box" style={{ width: 360 }}>
          <h3>Recuperar Contraseña</h3>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20, textAlign: 'center' }}>
            Ingrese su tipo y número de documento para recibir su contraseña en el correo registrado.
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {mensaje && <div className="alert alert-success">{mensaje}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label required">Tipo de Documento</label>
              <select className="form-control" value={form.tipoDocumento} onChange={e => setForm({ ...form, tipoDocumento: e.target.value })}>
                {TIPOS_DOC.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label required">Número de Identificación</label>
              <input className="form-control" type="text" value={form.numeroDocumento}
                onChange={e => setForm({ ...form, numeroDocumento: e.target.value })} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Enviando...' : 'Recuperar contraseña'}
            </button>
          </form>

          <div className="text-center mt-16">
            <Link to="/login" className="link-small">Volver al inicio de sesión</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
