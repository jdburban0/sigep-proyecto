import { useState, useEffect } from 'react'

const NIVELES = ['DIRECTIVO', 'ASESOR', 'PROFESIONAL', 'TÉCNICO', 'ASISTENCIAL']

export default function GerenciaPublica({ hojaVida, api, onUpdate }) {
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (hojaVida) {
      setForm({
        cargoDirectivo: hojaVida.cargoDirectivo || '',
        nivelCargoDirectivo: hojaVida.nivelCargoDirectivo || '',
        dependenciaDirectivo: hojaVida.dependenciaDirectivo || '',
        fechaInicioDirectivo: hojaVida.fechaInicioDirectivo ? hojaVida.fechaInicioDirectivo.split('T')[0] : '',
        fechaFinDirectivo: hojaVida.fechaFinDirectivo ? hojaVida.fechaFinDirectivo.split('T')[0] : '',
      })
    }
  }, [hojaVida])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function guardar() {
    setError(''); setOk('')
    setLoading(true)
    try {
      await api.put('/hoja-vida/gerencia', form)
      setOk('Datos de Gerencia Pública guardados correctamente')
      onUpdate()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ paddingTop: 8 }}>
      <div className="card-header" style={{ borderRadius: 4, marginBottom: 16 }}>
        Gerencia Pública — Información del Cargo Directivo
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}

      <div className="form-row">
        <div className="form-group">
          <label className="form-label required">Cargo Directivo</label>
          <input
            className="form-control"
            value={form.cargoDirectivo || ''}
            onChange={e => set('cargoDirectivo', e.target.value)}
            placeholder="Ej: Subdirector de Gestión del Talento Humano"
          />
        </div>
        <div className="form-group">
          <label className="form-label required">Nivel del Cargo</label>
          <select className="form-control" value={form.nivelCargoDirectivo || ''} onChange={e => set('nivelCargoDirectivo', e.target.value)}>
            <option value="">Seleccione...</option>
            {NIVELES.map(n => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label required">Dependencia / Área</label>
          <input
            className="form-control"
            value={form.dependenciaDirectivo || ''}
            onChange={e => set('dependenciaDirectivo', e.target.value)}
            placeholder="Ej: Dirección de Gestión Humana"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label required">Fecha de Inicio en el Cargo</label>
          <input
            className="form-control"
            type="date"
            value={form.fechaInicioDirectivo || ''}
            onChange={e => set('fechaInicioDirectivo', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Fecha de Fin en el Cargo</label>
          <input
            className="form-control"
            type="date"
            value={form.fechaFinDirectivo || ''}
            onChange={e => set('fechaFinDirectivo', e.target.value)}
          />
        </div>
      </div>

      <p style={{ fontSize: 12, color: 'var(--gris)', marginBottom: 16 }}>
        Esta sección fue habilitada por el Jefe de Talento Humano según su cargo directivo.
        Una vez validada, no podrá modificarla sin autorización del administrador.
      </p>

      <div className="flex-end">
        <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={guardar} disabled={loading}>
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </div>
  )
}
