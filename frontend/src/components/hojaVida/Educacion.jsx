import { useState, useEffect } from 'react'
import DocPreview from './DocPreview'

const NIVELES_ACADEMICOS = ['BACHILLER', 'TÉCNICO', 'TECNÓLOGO', 'PREGRADO', 'ESPECIALIZACIÓN', 'MAESTRÍA', 'DOCTORADO', 'POSTDOCTORADO']
const NIVELES_FORMACION = ['BACHILLERATO', 'TÉCNICO PROFESIONAL', 'TECNOLÓGICO', 'UNIVERSITARIO', 'ESPECIALIZACIÓN', 'MAESTRÍA', 'DOCTORADO']
const AREAS = ['INGENIERIA, ARQUITECTURA, URBANISMO Y AFINES', 'CIENCIAS DE LA EDUCACION', 'CIENCIAS DE LA SALUD', 'CIENCIAS SOCIALES Y HUMANAS', 'ECONOMIA, ADMINISTRACION, CONTADURIA Y AFINES', 'DERECHO Y CIENCIAS POLITICAS', 'MATEMATICAS Y CIENCIAS NATURALES', 'BELLAS ARTES', 'AGRONOMIA, VETERINARIA Y AFINES']

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader()
    reader.onload = () => res(reader.result)
    reader.onerror = rej
    reader.readAsDataURL(file)
  })
}

const VACIO = {
  nivelAcademico: '', nivelFormacion: '', areaConocimiento: '', pais: 'COLOMBIA',
  institucion: '', programaAcademico: '', titulo: '', semestresAprobados: '',
  estadoEstudio: 'FINALIZADO', fechaTerminacion: '', fechaGrado: '',
  estudioConvalidado: false, enElExterior: false
}

export default function Educacion({ hojaVida, api, onUpdate }) {
  const [subTab, setSubTab] = useState('Formación Académica')
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  useEffect(() => { cargar() }, [hojaVida])

  async function cargar() {
    try {
      const { data } = await api.get('/hoja-vida/formacion')
      setLista(data)
    } catch {}
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleFile(e, campo) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('El archivo supera los 2 MB permitidos'); return }
    const b64 = await fileToBase64(file)
    set(`${campo}Base64`, b64)
    set(`${campo}Nombre`, file.name)
  }

  async function guardar(e) {
    e.preventDefault()
    setError(''); setOk('')
    setLoading(true)
    try {
      if (form.id) {
        await api.put(`/hoja-vida/formacion/${form.id}`, form)
      } else {
        await api.post('/hoja-vida/formacion', form)
      }
      setOk('Registro guardado correctamente')
      setForm(null)
      cargar()
      onUpdate()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  async function eliminar(id) {
    if (!confirm('¿Desea eliminar este registro?')) return
    try {
      await api.delete(`/hoja-vida/formacion/${id}`)
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar')
    }
  }

  return (
    <>
      <DocPreview url={previewUrl} onClose={() => setPreviewUrl(null)} />
      <div className="sub-tabs-bar">
        {['Formación Académica', 'Educación para el Trabajo y el Desarrollo Humano', 'Idiomas'].map(t => (
          <button key={t} className={`sub-tab-btn ${subTab === t ? 'activo' : ''}`} onClick={() => { setSubTab(t); setForm(null); setError(''); setOk('') }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ padding: '16px 0' }}>
        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-success">{ok}</div>}

        {subTab === 'Formación Académica' && (
          <>
            {!form ? (
              <>
                <div className="flex-between">
                  <h3 style={{ fontSize: 14, color: 'var(--azul)' }}>Formación Académica</h3>
                  <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setForm({ ...VACIO })}>
                    + Agregar Nuevo
                  </button>
                </div>
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Institución</th>
                        <th>Título Obtenido o a Obtener</th>
                        <th>País</th>
                        <th>Fecha Ini.</th>
                        <th>Fecha Fin.</th>
                        <th>Verificado</th>
                        <th>Ed. Formal</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.length === 0 && (
                        <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--gris)' }}>No hay registros</td></tr>
                      )}
                      {lista.map(r => (
                        <tr key={r.id}>
                          <td>{r.institucion || '—'}</td>
                          <td>{r.titulo || '—'}</td>
                          <td>{r.pais || '—'}</td>
                          <td>{r.fechaTerminacion ? new Date(r.fechaTerminacion).toLocaleDateString('es-CO') : '—'}</td>
                          <td>{r.fechaGrado ? new Date(r.fechaGrado).toLocaleDateString('es-CO') : '—'}</td>
                          <td><input type="checkbox" checked={r.verificadoTarjeta} readOnly /></td>
                          <td><input type="checkbox" checked={r.verificado} readOnly /></td>
                          <td>
                            <div className="actions">
                              {r.documentoUrl && (
                                <button className="btn-icon" onClick={() => setPreviewUrl(r.documentoUrl)} title="Mostrar documento">📄</button>
                              )}
                              {!r.verificado && (
                                <button className="btn-icon" onClick={() => setForm({ ...r, fechaTerminacion: r.fechaTerminacion?.split('T')[0] || '', fechaGrado: r.fechaGrado?.split('T')[0] || '' })} title="Editar">✏️</button>
                              )}
                              {!r.verificado && (
                                <button className="btn-icon red" onClick={() => eliminar(r.id)} title="Eliminar">🗑️</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <form onSubmit={guardar}>
                <div className="card-header" style={{ borderRadius: 4, marginBottom: 16 }}>
                  {form.id ? 'Editar Formación Académica' : 'Nueva Formación Académica'}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">Nivel Académico</label>
                    <select className="form-control" value={form.nivelAcademico} onChange={e => set('nivelAcademico', e.target.value)} required>
                      <option value="">Seleccione...</option>
                      {NIVELES_ACADEMICOS.map(n => <option key={n}>{n}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nivel de Formación</label>
                    <select className="form-control" value={form.nivelFormacion || ''} onChange={e => set('nivelFormacion', e.target.value)}>
                      <option value="">Seleccione...</option>
                      {NIVELES_FORMACION.map(n => <option key={n}>{n}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Área de Conocimiento</label>
                    <select className="form-control" value={form.areaConocimiento || ''} onChange={e => set('areaConocimiento', e.target.value)}>
                      <option value="">Seleccione...</option>
                      {AREAS.map(a => <option key={a}>{a}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">País</label>
                    <input className="form-control" value={form.pais || ''} onChange={e => set('pais', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Institución</label>
                    <input className="form-control" value={form.institucion || ''} onChange={e => set('institucion', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Programa Académico</label>
                    <input className="form-control" value={form.programaAcademico || ''} onChange={e => set('programaAcademico', e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Título Obtenido o a Obtener</label>
                    <input className="form-control" value={form.titulo || ''} onChange={e => set('titulo', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semestres Aprobados</label>
                    <input className="form-control" type="number" min="0" max="20" value={form.semestresAprobados || ''} onChange={e => set('semestresAprobados', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estado del Estudio</label>
                    <div className="radio-row" style={{ marginTop: 8 }}>
                      <label><input type="radio" name="estado" value="EN_PROCESO" checked={form.estadoEstudio === 'EN_PROCESO'} onChange={() => set('estadoEstudio', 'EN_PROCESO')} /> En proceso</label>
                      <label><input type="radio" name="estado" value="FINALIZADO" checked={form.estadoEstudio === 'FINALIZADO'} onChange={() => set('estadoEstudio', 'FINALIZADO')} /> Finalizado</label>
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Fecha Terminación de Materias</label>
                    <input className="form-control" type="date" value={form.fechaTerminacion || ''} onChange={e => set('fechaTerminacion', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fecha de Grado</label>
                    <input className="form-control" type="date" value={form.fechaGrado || ''} onChange={e => set('fechaGrado', e.target.value)} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 24, marginBottom: 12, flexWrap: 'wrap' }}>
                  <div className="checkbox-row">
                    <input type="checkbox" id="conv" checked={form.estudioConvalidado || false} onChange={e => set('estudioConvalidado', e.target.checked)} />
                    <label htmlFor="conv" style={{ fontSize: 13 }}>Estudio convalidado</label>
                  </div>
                  <div className="checkbox-row">
                    <input type="checkbox" id="ext" checked={form.enElExterior || false} onChange={e => set('enElExterior', e.target.checked)} />
                    <label htmlFor="ext" style={{ fontSize: 13 }}>En el exterior</label>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Tarjeta Profesional</label>
                  <div className="file-group">
                    <input type="file" accept=".pdf,.jpg,.jpeg" onChange={e => handleFile(e, 'tarjetaProf')} style={{ fontSize: 13 }} />
                    {(form.tarjetaProfBase64 || form.tarjetaProfUrl) && (
                      <button type="button" className="btn-icon" onClick={() => setPreviewUrl(form.tarjetaProfBase64 || form.tarjetaProfUrl)} title="Mostrar documento">📄 Vista previa</button>
                    )}
                    <span className="file-hint">PDF o JPG, máx. 2 MB</span>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Documento soporte</label>
                  <div className="file-group">
                    <input type="file" accept=".pdf,.jpg,.jpeg" onChange={e => handleFile(e, 'documento')} style={{ fontSize: 13 }} />
                    {(form.documentoBase64 || form.documentoUrl) && (
                      <button type="button" className="btn-icon" onClick={() => setPreviewUrl(form.documentoBase64 || form.documentoUrl)} title="Mostrar documento">📄 Vista previa</button>
                    )}
                    <span className="file-hint">PDF o JPG, máx. 2 MB</span>
                  </div>
                </div>
                <div className="flex-end">
                  <button type="button" className="btn-secondary btn-sm" onClick={() => { setForm(null); setError(''); setOk('') }}>Cancelar</button>
                  <button type="submit" className="btn-primary btn-sm" style={{ width: 'auto' }} disabled={loading}>
                    {loading ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {subTab === 'Educación para el Trabajo y el Desarrollo Humano' && (
          <div style={{ color: 'var(--gris)', padding: 16, textAlign: 'center' }}>
            <p>Registre aquí sus cursos, diplomados y certificaciones de educación para el trabajo.</p>
          </div>
        )}

        {subTab === 'Idiomas' && (
          <div style={{ color: 'var(--gris)', padding: 16, textAlign: 'center' }}>
            <p>Registre aquí sus competencias en idiomas.</p>
          </div>
        )}
      </div>
    </>
  )
}
