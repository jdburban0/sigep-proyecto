import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const TIPOS_DOC = ['Cedula de Ciudadania', 'Cedula de Extranjeria', 'Pasaporte', 'Tarjeta de Identidad']

export default function AdminPanel() {
  const { usuario, token, logout } = useAuth()
  const navigate = useNavigate()
  const api = axios.create({ baseURL: '/api', headers: { Authorization: `Bearer ${token}` } })

  const [tab, setTab] = useState('usuarios')
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const [nuevoUsuario, setNuevoUsuario] = useState({ tipoDocumento: 'Cedula de Ciudadania', numeroDocumento: '', correo: '' })
  const [modalInhabilitar, setModalInhabilitar] = useState(null)
  const [fechaFin, setFechaFin] = useState('')
  const [tempPass, setTempPass] = useState('')

  // Validación de registros
  const [usuarioValidar, setUsuarioValidar] = useState(null)
  const [hvValidar, setHvValidar] = useState(null)
  const [loadingHv, setLoadingHv] = useState(false)

  async function abrirValidacion(u) {
    setUsuarioValidar(u)
    setTab('validar')
    setHvValidar(null)
    setLoadingHv(true)
    try {
      const { data } = await api.get(`/usuarios/${u.id}/hoja-vida`)
      setHvValidar(data)
    } catch {
      setError('No se pudo cargar la hoja de vida')
    } finally {
      setLoadingHv(false)
    }
  }

  async function toggleVerificar(tipo, registroId, valorActual) {
    setError(''); setOk('')
    try {
      const ruta = tipo === 'formacion'
        ? `/usuarios/${usuarioValidar.id}/formacion/${registroId}/verificar`
        : `/usuarios/${usuarioValidar.id}/experiencia/${registroId}/verificar`
      await api.put(ruta, { verificado: !valorActual })
      setOk(`Registro ${!valorActual ? 'verificado' : 'desverificado'} correctamente`)
      const { data } = await api.get(`/usuarios/${usuarioValidar.id}/hoja-vida`)
      setHvValidar(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar')
    }
  }

  useEffect(() => { cargarUsuarios() }, [])

  async function cargarUsuarios() {
    try {
      const { data } = await api.get('/usuarios')
      setUsuarios(data)
    } catch { setError('No se pudieron cargar los usuarios') }
  }

  async function crearUsuario(e) {
    e.preventDefault()
    setError(''); setOk(''); setTempPass('')
    setLoading(true)
    try {
      const { data } = await api.post('/usuarios', nuevoUsuario)
      setOk(`Usuario creado. Contraseña temporal: ${data.passwordTemporal}`)
      setTempPass(data.passwordTemporal)
      setNuevoUsuario({ tipoDocumento: 'Cedula de Ciudadania', numeroDocumento: '', correo: '' })
      cargarUsuarios()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear usuario')
    } finally {
      setLoading(false)
    }
  }

  async function inhabilitarUsuario() {
    setError(''); setOk('')
    try {
      await api.put(`/usuarios/${modalInhabilitar.id}/inhabilitar`, { fechaFin })
      setOk('Usuario inhabilitado correctamente')
      setModalInhabilitar(null)
      cargarUsuarios()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al inhabilitar')
    }
  }

  async function toggleGerencia(u) {
    setError(''); setOk('')
    const nuevoEstado = !u.hojaVida?.esGerencia
    try {
      await api.put(`/usuarios/${u.id}/gerencia`, { esGerencia: nuevoEstado })
      setOk(`Gerencia Pública ${nuevoEstado ? 'habilitada' : 'deshabilitada'} para ${u.numeroDocumento}`)
      cargarUsuarios()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar')
    }
  }

  return (
    <div>
      <div className="header">
        <div className="header-logo">sigep<span>II</span></div>
        <div className="header-right">
          <span>{usuario?.nombre}</span> <span>|</span>
          <button onClick={() => { logout(); navigate('/login') }}>Cerrar Sesión</button>
        </div>
      </div>
      <div className="navbar">
        <a href="#" className="activo">Administración</a>
        <a onClick={() => navigate('/dashboard')} href="#" onClick={e => { e.preventDefault(); navigate('/dashboard') }}>Información Personal</a>
      </div>

      <div className="content">
        <div className="tabs-bar">
          <button className={`tab-btn ${tab === 'usuarios' ? 'activo' : ''}`} onClick={() => setTab('usuarios')}>
            Gestión de Usuarios
          </button>
          <button className={`tab-btn ${tab === 'nuevo' ? 'activo' : ''}`} onClick={() => setTab('nuevo')}>
            Crear Usuario
          </button>
          {usuarioValidar && (
            <button className={`tab-btn ${tab === 'validar' ? 'activo' : ''}`} onClick={() => setTab('validar')}>
              Validar: {usuarioValidar.numeroDocumento}
            </button>
          )}
        </div>

        <div className="tab-content">
          {error && <div className="alert alert-error">{error}</div>}
          {ok && (
            <div className="alert alert-success">
              {ok}
              {tempPass && <p style={{ marginTop: 8 }}><strong>Contraseña temporal:</strong> <code style={{ background: '#e5e7eb', padding: '2px 6px', borderRadius: 4 }}>{tempPass}</code></p>}
            </div>
          )}

          {tab === 'usuarios' && (
            <>
              <div className="flex-between">
                <h3 style={{ color: 'var(--azul)', fontSize: 15 }}>Servidores Públicos Registrados</h3>
                <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setTab('nuevo')}>
                  + Crear Usuario
                </button>
              </div>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Tipo Doc.</th>
                      <th>Número Doc.</th>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Estado</th>
                      <th>Gerencia</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--gris)' }}>No hay usuarios registrados</td></tr>
                    )}
                    {usuarios.map(u => (
                      <tr key={u.id}>
                        <td>{u.tipoDocumento}</td>
                        <td>{u.numeroDocumento}</td>
                        <td>
                          {u.hojaVida
                            ? `${u.hojaVida.primerNombre || ''} ${u.hojaVida.segundoNombre || ''} ${u.hojaVida.primerApellido || ''} ${u.hojaVida.segundoApellido || ''}`.trim() || '-'
                            : '-'}
                        </td>
                        <td>{u.correo}</td>
                        <td>
                          <span className={`badge ${u.activo ? 'badge-verde' : 'badge-rojo'}`}>
                            {u.activo ? 'Activo' : 'Inhabilitado'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.hojaVida?.esGerencia ? 'badge-verde' : 'badge-gris'}`}>
                            {u.hojaVida?.esGerencia ? 'Habilitada' : 'No aplica'}
                          </span>
                        </td>
                        <td>
                          <div className="actions">
                            <button
                              className="btn-icon"
                              onClick={() => abrirValidacion(u)}
                              title="Validar registros de hoja de vida"
                            >
                              ✅ Validar
                            </button>
                            <button
                              className={`btn-icon ${u.hojaVida?.esGerencia ? 'orange' : ''}`}
                              onClick={() => toggleGerencia(u)}
                              title={u.hojaVida?.esGerencia ? 'Deshabilitar Gerencia' : 'Habilitar Gerencia'}
                            >
                              {u.hojaVida?.esGerencia ? '🔒 Ger.' : '🔓 Ger.'}
                            </button>
                            {u.activo && (
                              <button
                                className="btn-icon red"
                                onClick={() => { setModalInhabilitar(u); setFechaFin(new Date().toISOString().split('T')[0]) }}
                              >
                                Inhabilitar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'nuevo' && (
            <div style={{ maxWidth: 500 }}>
              <h3 style={{ color: 'var(--azul)', marginBottom: 20, fontSize: 15 }}>
                Crear Usuario — Nuevo Servidor Público
              </h3>
              <form onSubmit={crearUsuario}>
                <div className="form-group">
                  <label className="form-label required">Tipo de Documento</label>
                  <select className="form-control" value={nuevoUsuario.tipoDocumento}
                    onChange={e => setNuevoUsuario({ ...nuevoUsuario, tipoDocumento: e.target.value })}>
                    {TIPOS_DOC.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label required">Número de Identificación</label>
                  <input className="form-control" type="text" value={nuevoUsuario.numeroDocumento}
                    onChange={e => setNuevoUsuario({ ...nuevoUsuario, numeroDocumento: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label required">Correo Electrónico</label>
                  <input className="form-control" type="email" value={nuevoUsuario.correo}
                    onChange={e => setNuevoUsuario({ ...nuevoUsuario, correo: e.target.value })} required />
                </div>
                <div className="flex-end">
                  <button type="button" className="btn-secondary btn-sm" onClick={() => setTab('usuarios')}>Cancelar</button>
                  <button type="submit" className="btn-primary btn-sm" style={{ width: 'auto' }} disabled={loading}>
                    {loading ? 'Creando...' : 'Crear Usuario'}
                  </button>
                </div>
              </form>
            </div>
          )}
          {tab === 'validar' && usuarioValidar && (
            <>
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <h3 style={{ color: 'var(--azul)', fontSize: 15 }}>
                  Validar registros — {usuarioValidar.numeroDocumento}
                </h3>
                <button className="btn-secondary btn-sm" onClick={() => { setTab('usuarios'); setUsuarioValidar(null); setHvValidar(null) }}>
                  ← Volver
                </button>
              </div>

              {loadingHv && <div className="loading">Cargando hoja de vida...</div>}

              {hvValidar && (
                <>
                  {/* Formación */}
                  <div className="card-header" style={{ borderRadius: '6px 6px 0 0', marginBottom: 0 }}>
                    Formación Académica
                  </div>
                  <div className="table-responsive" style={{ marginBottom: 20 }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Institución</th>
                          <th>Título</th>
                          <th>Nivel</th>
                          <th>Soporte</th>
                          <th>Verificado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hvValidar.formacion.length === 0 && (
                          <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gris)' }}>Sin registros</td></tr>
                        )}
                        {hvValidar.formacion.map(r => (
                          <tr key={r.id}>
                            <td>{r.institucion || '—'}</td>
                            <td>{r.titulo || '—'}</td>
                            <td>{r.nivelAcademico || '—'}</td>
                            <td>
                              {r.documentoUrl
                                ? <a className="file-link" href={r.documentoUrl} target="_blank" rel="noreferrer">Ver</a>
                                : '—'}
                            </td>
                            <td>
                              <span className={`badge ${r.verificado ? 'badge-verde' : 'badge-gris'}`}>
                                {r.verificado ? 'Verificado' : 'Pendiente'}
                              </span>
                            </td>
                            <td>
                              <button
                                className={`btn-icon ${r.verificado ? 'red' : ''}`}
                                onClick={() => toggleVerificar('formacion', r.id, r.verificado)}
                              >
                                {r.verificado ? 'Desverificar' : 'Verificar'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Experiencia */}
                  <div className="card-header" style={{ borderRadius: '6px 6px 0 0', marginBottom: 0 }}>
                    Experiencia Laboral
                  </div>
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr>
                          <th>Institución</th>
                          <th>Cargo</th>
                          <th>Tipo</th>
                          <th>Soporte</th>
                          <th>Verificado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hvValidar.experiencia.length === 0 && (
                          <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gris)' }}>Sin registros</td></tr>
                        )}
                        {hvValidar.experiencia.map(r => (
                          <tr key={r.id}>
                            <td>{r.institucion || '—'}</td>
                            <td>{r.cargo || r.materia || '—'}</td>
                            <td>{r.esDocente ? 'Docente' : 'Laboral'}</td>
                            <td>
                              {r.documentoUrl
                                ? <a className="file-link" href={r.documentoUrl} target="_blank" rel="noreferrer">Ver</a>
                                : '—'}
                            </td>
                            <td>
                              <span className={`badge ${r.verificado ? 'badge-verde' : 'badge-gris'}`}>
                                {r.verificado ? 'Verificado' : 'Pendiente'}
                              </span>
                            </td>
                            <td>
                              <button
                                className={`btn-icon ${r.verificado ? 'red' : ''}`}
                                onClick={() => toggleVerificar('experiencia', r.id, r.verificado)}
                              >
                                {r.verificado ? 'Desverificar' : 'Verificar'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {modalInhabilitar && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'white', padding: 28, borderRadius: 8, width: 380 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--azul)' }}>Inhabilitar Usuario</h3>
            <p style={{ marginBottom: 16, fontSize: 14 }}>
              ¿Desea inhabilitar a <strong>{modalInhabilitar.numeroDocumento}</strong>?
            </p>
            <div className="form-group">
              <label className="form-label required">Fecha de fin de cargo</label>
              <input className="form-control" type="date" value={fechaFin}
                onChange={e => setFechaFin(e.target.value)} />
            </div>
            <div className="flex-end">
              <button className="btn-secondary btn-sm" onClick={() => setModalInhabilitar(null)}>Cancelar</button>
              <button className="btn-danger btn-sm" onClick={inhabilitarUsuario}>Inhabilitar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
