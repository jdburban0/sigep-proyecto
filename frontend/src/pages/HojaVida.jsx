import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import DatosPersonales from '../components/hojaVida/DatosPersonales'
import Educacion from '../components/hojaVida/Educacion'
import ExperienciaLaboral from '../components/hojaVida/ExperienciaLaboral'
import ExperienciaDocente from '../components/hojaVida/ExperienciaDocente'
import GerenciaPublica from '../components/hojaVida/GerenciaPublica'

const BASE_TABS = [
  { id: 'personal', label: 'Datos Personales' },
  { id: 'educacion', label: 'Educación' },
  { id: 'experiencia', label: 'Experiencia Laboral' },
  { id: 'docente', label: 'Experiencia Laboral Docente' },
  { id: 'docs', label: 'Documentos Adicionales' },
]

export default function HojaVida() {
  const { usuario, token, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('personal')
  const [hojaVida, setHojaVida] = useState(null)
  const [loading, setLoading] = useState(true)

  const api = axios.create({
    baseURL: '/api',
    headers: { Authorization: `Bearer ${token}` }
  })

  useEffect(() => { cargarHojaVida() }, [])

  async function cargarHojaVida() {
    try {
      const { data } = await api.get('/hoja-vida')
      setHojaVida(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function imprimir() {
    window.print()
  }

  async function descargar() {
    try {
      const { data } = await api.get('/hoja-vida/imprimir')
      const win = window.open('', '_blank')
      win.document.write(generarHtmlHojaVida(data))
      win.document.close()
      setTimeout(() => win.print(), 800)
    } catch {
      alert('No se pudo generar la hoja de vida para descarga.')
    }
  }

  function generarHtmlHojaVida(hv) {
    const nombre = [hv.primerNombre, hv.segundoNombre, hv.primerApellido, hv.segundoApellido].filter(Boolean).join(' ')
    const fmt = d => d ? new Date(d).toLocaleDateString('es-CO') : '—'
    const rows = (items, cols) => items.length === 0
      ? '<tr><td colspan="99" style="color:#888;text-align:center">Sin registros</td></tr>'
      : items.map(r => `<tr>${cols.map(c => `<td>${c(r)}</td>`).join('')}</tr>`).join('')

    return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<title>Hoja de Vida — ${nombre}</title>
<style>
  body{font-family:Arial,sans-serif;font-size:12px;color:#222;margin:0;padding:24px}
  h1{color:#003366;font-size:18px;margin-bottom:4px}
  h2{color:#003366;font-size:13px;margin:20px 0 6px;border-bottom:2px solid #003366;padding-bottom:3px}
  table{width:100%;border-collapse:collapse;margin-bottom:12px}
  th{background:#003366;color:white;padding:5px 8px;text-align:left;font-size:11px}
  td{padding:4px 8px;border-bottom:1px solid #e5e7eb;font-size:11px}
  .label{color:#666;font-weight:bold;width:160px}
  @media print{body{padding:0}}
</style></head><body>
<h1>HOJA DE VIDA — SISTEMA SIGEP II</h1>
<p style="color:#555;font-size:11px">Generado el ${new Date().toLocaleDateString('es-CO')}</p>

<h2>1. Datos Personales</h2>
<table><tbody>
  <tr><td class="label">Nombre completo</td><td>${nombre || '—'}</td><td class="label">Género</td><td>${hv.genero || '—'}</td></tr>
  <tr><td class="label">Fecha de nacimiento</td><td>${fmt(hv.fechaNacimiento)}</td><td class="label">PEP</td><td>${hv.esPEP ? 'Sí' : 'No'}</td></tr>
  <tr><td class="label">Correo principal</td><td>${hv.correoPersonal || '—'}</td><td class="label">Correo secundario</td><td>${hv.correoPersonal2 || '—'}</td></tr>
  <tr><td class="label">Teléfono</td><td>${hv.telefono || '—'}</td><td class="label">Celular</td><td>${hv.telefonoCelular || '—'}</td></tr>
  <tr><td class="label">Zona</td><td>${hv.tipoZona || '—'}</td><td class="label">Departamento</td><td>${hv.departamento || '—'}</td></tr>
  <tr><td class="label">Municipio</td><td>${hv.municipio || '—'}</td><td class="label">Dirección</td><td>${hv.direccion || '—'}</td></tr>
  <tr><td class="label">Grupo étnico</td><td>${hv.grupoEtnico || '—'}</td><td class="label">Discapacidad</td><td>${hv.discapacidad || 'Ninguna'}</td></tr>
</tbody></table>

<h2>2. Formación Académica</h2>
<table><thead><tr><th>Nivel</th><th>Institución</th><th>Título</th><th>País</th><th>Estado</th><th>Fecha Grado</th></tr></thead>
<tbody>${rows(hv.formacion || [], [
      r => r.nivelAcademico || '—',
      r => r.institucion || '—',
      r => r.titulo || '—',
      r => r.pais || '—',
      r => r.estadoEstudio || '—',
      r => fmt(r.fechaGrado)
    ])}</tbody></table>

<h2>3. Experiencia Laboral</h2>
<table><thead><tr><th>Institución</th><th>Cargo</th><th>País</th><th>Ingreso</th><th>Retiro</th></tr></thead>
<tbody>${rows((hv.experiencia || []).filter(e => !e.esDocente), [
      r => r.institucion || '—',
      r => r.cargo || '—',
      r => r.pais || '—',
      r => fmt(r.fechaIngreso),
      r => r.trabajoActual ? 'Actual' : fmt(r.fechaRetiro)
    ])}</tbody></table>

<h2>4. Experiencia Docente</h2>
<table><thead><tr><th>Institución</th><th>Materia</th><th>Hrs/mes</th><th>Ingreso</th><th>Retiro</th></tr></thead>
<tbody>${rows((hv.experiencia || []).filter(e => e.esDocente), [
      r => r.institucion || '—',
      r => r.materia || '—',
      r => r.horasPromedioMes || '—',
      r => fmt(r.fechaIngreso),
      r => r.trabajoActual ? 'Actual' : fmt(r.fechaRetiro)
    ])}</tbody></table>

${hv.esGerencia ? `<h2>5. Gerencia Pública</h2>
<table><tbody>
  <tr><td class="label">Cargo directivo</td><td>${hv.cargoDirectivo || '—'}</td><td class="label">Nivel</td><td>${hv.nivelCargoDirectivo || '—'}</td></tr>
  <tr><td class="label">Dependencia</td><td>${hv.dependenciaDirectivo || '—'}</td><td class="label">Inicio en cargo</td><td>${fmt(hv.fechaInicioDirectivo)}</td></tr>
</tbody></table>` : ''}

</body></html>`
  }

  const tabs = hojaVida?.esGerencia
    ? [...BASE_TABS, { id: 'gerencia', label: 'Gerencia Pública' }]
    : BASE_TABS

  const nombre = hojaVida
    ? `${hojaVida.primerNombre || ''} ${hojaVida.segundoNombre || ''} ${hojaVida.primerApellido || ''} ${hojaVida.segundoApellido || ''}`.trim()
    : usuario?.nombre || ''

  return (
    <div>
      <div className="header">
        <div className="header-logo">sigep<span>II</span></div>
        <div className="header-right">
          <span>{nombre || usuario?.numeroDocumento}</span>
          <span>|</span>
          <button onClick={() => navigate('/cambiar-password')}>Cambiar Contraseña</button>
          <span>|</span>
          <button onClick={() => { logout(); navigate('/login') }}>Cerrar Sesión</button>
        </div>
      </div>
      <div className="navbar">
        {usuario?.rol === 'JTH' && <a onClick={e => { e.preventDefault(); navigate('/admin') }} href="#">Administración</a>}
        <a href="#" onClick={e => { e.preventDefault(); navigate('/dashboard') }}>Inicio</a>
        <a href="#" className="activo">Mi Hoja de Vida</a>
        <a href="#" onClick={e => { e.preventDefault(); navigate('/cambiar-password') }}>Cambiar Contraseña</a>
      </div>

      <div className="content">
        <div style={{ fontSize: 12, color: 'var(--gris)', marginBottom: 12 }}>
          SIGEP II - Hoja de Vida
        </div>

        {loading ? (
          <div className="loading">Cargando hoja de vida...</div>
        ) : (
          <>
            <div className="id-header">
              <div className="id-foto">
                {hojaVida?.foto
                  ? <img src={hojaVida.foto} alt="foto" />
                  : (nombre ? nombre[0].toUpperCase() : '👤')}
              </div>
              <div className="id-info" style={{ flex: 1 }}>
                <p>Datos Básicos de Identificación</p>
                <h3>{nombre || 'Sin nombre registrado'}</h3>
                <p>Tipo Doc: {usuario?.tipoDocumento || '—'} | N°: {usuario?.numeroDocumento}</p>
                {hojaVida?.fechaNacimiento && (
                  <p>Fecha Nac: {new Date(hojaVida.fechaNacimiento).toLocaleDateString('es-CO')}</p>
                )}
                {hojaVida?.genero && <p>Género: {hojaVida.genero}</p>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={imprimir}>
                  🖨️ Imprimir Hoja de Vida
                </button>
                <button className="btn-secondary btn-sm" onClick={descargar}>
                  ⬇️ Descargar Hoja de Vida
                </button>
              </div>
            </div>

            <div className="tabs-bar">
              {tabs.map(t => (
                <button key={t.id} className={`tab-btn ${tab === t.id ? 'activo' : ''}`} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="tab-content">
              {tab === 'personal' && (
                <DatosPersonales hojaVida={hojaVida} api={api} onUpdate={cargarHojaVida} />
              )}
              {tab === 'educacion' && (
                <Educacion hojaVida={hojaVida} api={api} onUpdate={cargarHojaVida} />
              )}
              {tab === 'experiencia' && (
                <ExperienciaLaboral hojaVida={hojaVida} api={api} onUpdate={cargarHojaVida} />
              )}
              {tab === 'docente' && (
                <ExperienciaDocente hojaVida={hojaVida} api={api} onUpdate={cargarHojaVida} />
              )}
              {tab === 'docs' && (
                <div style={{ padding: 20, color: 'var(--gris)', textAlign: 'center' }}>
                  <p>Los documentos de soporte se adjuntan en cada sección correspondiente (Educación, Experiencia Laboral, etc.).</p>
                </div>
              )}
              {tab === 'gerencia' && hojaVida?.esGerencia && (
                <GerenciaPublica hojaVida={hojaVida} api={api} onUpdate={cargarHojaVida} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
