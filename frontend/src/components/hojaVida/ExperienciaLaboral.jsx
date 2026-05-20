import { useState, useEffect } from 'react'
import DocPreview from './DocPreview'

const TIPOS_INST = ['PÚBLICA', 'PRIVADA', 'MIXTA', 'INTERNACIONAL']
const JORNADAS = ['TIEMPO COMPLETO', 'MEDIO TIEMPO', 'HORAS CATEDRA', 'OCASIONAL']
const MOTIVOS = ['RENUNCIA', 'SUPRESIÓN DEL CARGO', 'DESTITUCIÓN', 'RETIRO POR EDAD', 'ABANDONO DEL CARGO', 'ACEPTACIÓN DE CARGO', 'INSUBSISTENCIA', 'POR RENUNCIA', 'TRASLADO', 'AÚN TRABAJA']

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader()
    reader.onload = () => res(reader.result)
    reader.onerror = rej
    reader.readAsDataURL(file)
  })
}

const VACIO = {
  tipoInstitucion: '', institucion: '', pais: 'COLOMBIA', departamento: '',
  ciudad: '', cargo: '', areaConocimiento: '', fechaIngreso: '', fechaRetiro: '',
  trabajoActual: false, jornadaLaboral: '', motivoRetiro: '', esDocente: false
}

export default function ExperienciaLaboral({ hojaVida, api, onUpdate }) {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  useEffect(() => { cargar() }, [hojaVida])

  async function cargar() {
    try {
      const { data } = await api.get('/hoja-vida/experiencia')
      setLista(data.filter(e => !e.esDocente))
    } catch {}
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleFile(e, campo) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('El archivo supera los 2 MB'); return }
    const b64 = await fileToBase64(file)
    set(`${campo}Base64`, b64)
    set(`${campo}Nombre`, file.name)
  }

  function calcularTiempo(fechaIngreso, fechaRetiro, trabajoActual) {
    if (!fechaIngreso) return ''
    const inicio = new Date(fechaIngreso)
    const fin = trabajoActual ? new Date() : (fechaRetiro ? new Date(fechaRetiro) : new Date())
    const meses = (fin.getFullYear() - inicio.getFullYear()) * 12 + fin.getMonth() - inicio.getMonth()
    const años = Math.floor(meses / 12)
    const mesesRest = meses % 12
    return `${años} Años ${mesesRest} Meses`
  }

  async function guardar(e) {
    e.preventDefault()
    setError(''); setOk('')
    setLoading(true)
    try {
      const payload = { ...form, esDocente: false }
      if (form.id) {
        await api.put(`/hoja-vida/experiencia/${form.id}`, payload)
      } else {
        await api.post('/hoja-vida/experiencia', payload)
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
      await api.delete(`/hoja-vida/experiencia/${id}`)
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar')
    }
  }

  return (
    <div style={{ paddingTop: 8 }}>
      <DocPreview url={previewUrl} onClose={() => setPreviewUrl(null)} />
      {error && <div className="alert alert-error">{error}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}

      {!form ? (
        <>
          <div className="flex-between">
            <h3 style={{ fontSize: 14, color: 'var(--azul)' }}>Experiencia Laboral</h3>
            <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setForm({ ...VACIO })}>
              + Agregar Nuevo
            </button>
          </div>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Tipo Institución</th>
                  <th>Institución</th>
                  <th>Cargo</th>
                  <th>País</th>
                  <th>Fecha Ingreso</th>
                  <th>Fecha Retiro</th>
                  <th>Verificado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {lista.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--gris)' }}>No hay registros</td></tr>
                )}
                {lista.map(r => (
                  <tr key={r.id}>
                    <td>{r.tipoInstitucion || '—'}</td>
                    <td>{r.institucion || '—'}</td>
                    <td>{r.cargo || '—'}</td>
                    <td>{r.pais || '—'}</td>
                    <td>{r.fechaIngreso ? new Date(r.fechaIngreso).toLocaleDateString('es-CO') : '—'}</td>
                    <td>{r.trabajoActual ? 'Actual' : (r.fechaRetiro ? new Date(r.fechaRetiro).toLocaleDateString('es-CO') : '—')}</td>
                    <td><input type="checkbox" checked={r.verificado} readOnly /></td>
                    <td>
                      <div className="actions">
                        {r.documentoUrl && (
                          <button className="btn-icon" onClick={() => setPreviewUrl(r.documentoUrl)} title="Mostrar documento">📄</button>
                        )}
                        {!r.verificado && (
                          <button className="btn-icon" onClick={() => setForm({ ...r, fechaIngreso: r.fechaIngreso?.split('T')[0] || '', fechaRetiro: r.fechaRetiro?.split('T')[0] || '' })} title="Editar">✏️</button>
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
            {form.id ? 'Editar Experiencia Laboral' : 'Nueva Experiencia Laboral'}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Tipo de Institución</label>
              <select className="form-control" value={form.tipoInstitucion || ''} onChange={e => set('tipoInstitucion', e.target.value)} required>
                <option value="">Seleccione...</option>
                {TIPOS_INST.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label required">Institución</label>
              <input className="form-control" value={form.institucion || ''} onChange={e => set('institucion', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">País</label>
              <input className="form-control" value={form.pais || ''} onChange={e => set('pais', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Departamento</label>
              <input className="form-control" value={form.departamento || ''} onChange={e => set('departamento', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Ciudad / Municipio</label>
              <input className="form-control" value={form.ciudad || ''} onChange={e => set('ciudad', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label required">Cargo</label>
              <input className="form-control" value={form.cargo || ''} onChange={e => set('cargo', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Fecha de Ingreso</label>
              <input className="form-control" type="date" value={form.fechaIngreso || ''} onChange={e => set('fechaIngreso', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha de Retiro</label>
              <input className="form-control" type="date" value={form.fechaRetiro || ''} onChange={e => set('fechaRetiro', e.target.value)} disabled={form.trabajoActual} />
            </div>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <div className="checkbox-row">
                <input type="checkbox" id="actual" checked={form.trabajoActual || false} onChange={e => set('trabajoActual', e.target.checked)} />
                <label htmlFor="actual" style={{ fontSize: 13 }}>Trabajo actual</label>
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Jornada Laboral</label>
              <select className="form-control" value={form.jornadaLaboral || ''} onChange={e => set('jornadaLaboral', e.target.value)}>
                <option value="">Seleccione...</option>
                {JORNADAS.map(j => <option key={j}>{j}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Motivo de Retiro</label>
              <select className="form-control" value={form.motivoRetiro || ''} onChange={e => set('motivoRetiro', e.target.value)} disabled={form.trabajoActual}>
                <option value="">Seleccione...</option>
                {MOTIVOS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tiempo de Experiencia</label>
              <input className="form-control" value={calcularTiempo(form.fechaIngreso, form.fechaRetiro, form.trabajoActual)} readOnly style={{ background: '#f9fafb', color: 'var(--gris)' }} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Certificación / Soporte</label>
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
    </div>
  )
}
