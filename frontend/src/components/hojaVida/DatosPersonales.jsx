import { useState, useEffect } from 'react'
import DocPreview from './DocPreview'
import { useAuth } from '../../context/AuthContext'

const TIPOS_DOC = ['Cedula de Ciudadania', 'Cedula de Extranjeria', 'Pasaporte', 'Tarjeta de Identidad']
const GENEROS = ['MASCULINO', 'FEMENINO', 'NO BINARIO', 'PREFIERO NO DECIR']
const ZONAS = ['URBANA', 'RURAL']
const CLASES_LIBRETA = ['PRIMERA CLASE', 'SEGUNDA CLASE', 'EXENTO']
const SUB_TABS = ['Datos Básicos', 'Datos Demográficos', 'Datos de Contacto']
const GRUPOS_ETNICOS = ['NINGUNO', 'INDIGENA', 'GITANO (ROM)', 'RAIZAL', 'PALENQUERO', 'NEGRO/AFROCOLOMBIANO']

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader()
    reader.onload = () => res(reader.result)
    reader.onerror = rej
    reader.readAsDataURL(file)
  })
}

export default function DatosPersonales({ hojaVida, api, onUpdate }) {
  const { actualizarNombre } = useAuth()
  const [subTab, setSubTab] = useState('Datos Básicos')
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  useEffect(() => {
    if (hojaVida) {
      setForm({
        primerNombre: hojaVida.primerNombre || '',
        segundoNombre: hojaVida.segundoNombre || '',
        primerApellido: hojaVida.primerApellido || '',
        segundoApellido: hojaVida.segundoApellido || '',
        fechaNacimiento: hojaVida.fechaNacimiento ? hojaVida.fechaNacimiento.split('T')[0] : '',
        genero: hojaVida.genero || '',
        claseLicenciaMilitar: hojaVida.claseLicenciaMilitar || '',
        numeroLibretaMilitar: hojaVida.numeroLibretaMilitar || '',
        distritoMilitar: hojaVida.distritoMilitar || '',
        esPEP: hojaVida.esPEP || false,
        grupoEtnico: hojaVida.grupoEtnico || '',
        discapacidad: hojaVida.discapacidad || '',
        tipoZona: hojaVida.tipoZona || 'URBANA',
        departamento: hojaVida.departamento || '',
        municipio: hojaVida.municipio || '',
        direccion: hojaVida.direccion || '',
        complemento: hojaVida.complemento || '',
        telefono: hojaVida.telefono || '',
        telefonoCelular: hojaVida.telefonoCelular || '',
        correoPersonal: hojaVida.correoPersonal || '',
        correoPersonal2: hojaVida.correoPersonal2 || '',
      })
    }
  }, [hojaVida])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleFile(e, campo) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('El archivo supera los 2 MB permitidos')
      return
    }
    const b64 = await fileToBase64(file)
    set(`${campo}Base64`, b64)
    set(`${campo}Nombre`, file.name)
  }

  async function guardar() {
    setError(''); setOk('')
    setLoading(true)
    try {
      await api.put('/hoja-vida/datos-personales', form)
      setOk('Datos guardados correctamente')
      const nombre = `${form.primerNombre || ''} ${form.primerApellido || ''}`.trim()
      if (nombre) actualizarNombre(nombre)
      onUpdate()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DocPreview url={previewUrl} onClose={() => setPreviewUrl(null)} />
      <div className="sub-tabs-bar">
        {SUB_TABS.map(t => (
          <button key={t} className={`sub-tab-btn ${subTab === t ? 'activo' : ''}`} onClick={() => setSubTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ padding: '16px 0' }}>
        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-success">{ok}</div>}

        {subTab === 'Datos Básicos' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label required">Primer Nombre</label>
                <input className="form-control" value={form.primerNombre || ''} onChange={e => set('primerNombre', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Segundo Nombre</label>
                <input className="form-control" value={form.segundoNombre || ''} onChange={e => set('segundoNombre', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label required">Primer Apellido</label>
                <input className="form-control" value={form.primerApellido || ''} onChange={e => set('primerApellido', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Segundo Apellido</label>
                <input className="form-control" value={form.segundoApellido || ''} onChange={e => set('segundoApellido', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label required">Correo Electrónico Personal (Principal)</label>
                <input className="form-control" type="email" value={form.correoPersonal || ''} onChange={e => set('correoPersonal', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label required">Fecha de Nacimiento</label>
                <input className="form-control" type="date" value={form.fechaNacimiento || ''} onChange={e => set('fechaNacimiento', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label required">Género</label>
                <select className="form-control" value={form.genero || ''} onChange={e => set('genero', e.target.value)}>
                  <option value="">Seleccione...</option>
                  {GENEROS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Clase Libreta Militar</label>
                <select className="form-control" value={form.claseLicenciaMilitar || ''} onChange={e => set('claseLicenciaMilitar', e.target.value)}>
                  <option value="">Seleccione...</option>
                  {CLASES_LIBRETA.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Número Libreta Militar</label>
                <input className="form-control" value={form.numeroLibretaMilitar || ''} onChange={e => set('numeroLibretaMilitar', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Distrito Militar</label>
                <input className="form-control" value={form.distritoMilitar || ''} onChange={e => set('distritoMilitar', e.target.value)} />
              </div>
            </div>

            <hr className="divider" />

            <div className="form-group">
              <label className="form-label">Documento de Identificación</label>
              <div className="file-group">
                <input type="file" accept=".pdf,.jpg,.jpeg" onChange={e => handleFile(e, 'docIdentificacion')} style={{ fontSize: 13 }} />
                {(form.docIdentificacionBase64 || hojaVida?.docIdentificacionUrl) && (
                  <button type="button" className="btn-icon" onClick={() => setPreviewUrl(form.docIdentificacionBase64 || hojaVida.docIdentificacionUrl)} title="Mostrar documento">📄 Vista previa</button>
                )}
                <span className="file-hint">PDF o JPG, máx. 2 MB</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Libreta Militar</label>
              <div className="file-group">
                <input type="file" accept=".pdf,.jpg,.jpeg" onChange={e => handleFile(e, 'libretaMilitar')} style={{ fontSize: 13 }} />
                {(form.libretaMilitarBase64 || hojaVida?.libretaMilitarUrl) && (
                  <button type="button" className="btn-icon" onClick={() => setPreviewUrl(form.libretaMilitarBase64 || hojaVida.libretaMilitarUrl)} title="Mostrar documento">📄 Vista previa</button>
                )}
                <span className="file-hint">PDF o JPG, máx. 2 MB</span>
              </div>
            </div>

            <div className="checkbox-row">
              <input type="checkbox" id="pep" checked={form.esPEP || false} onChange={e => set('esPEP', e.target.checked)} />
              <label htmlFor="pep" style={{ fontSize: 13 }}>¿Es usted una Persona Expuesta Políticamente?</label>
            </div>
          </>
        )}

        {subTab === 'Datos Demográficos' && (
          <>
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Grupo Étnico</label>
                <select className="form-control" value={form.grupoEtnico || ''} onChange={e => set('grupoEtnico', e.target.value)}>
                  <option value="">Seleccione...</option>
                  {GRUPOS_ETNICOS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Discapacidad</label>
                <select className="form-control" value={form.discapacidad || ''} onChange={e => set('discapacidad', e.target.value)}>
                  <option value="">Ninguna</option>
                  <option>VISUAL</option>
                  <option>AUDITIVA</option>
                  <option>FÍSICA/MOTRIZ</option>
                  <option>COGNITIVA</option>
                  <option>PSICOSOCIAL</option>
                  <option>MÚLTIPLE</option>
                </select>
              </div>
            </div>
          </>
        )}

        {subTab === 'Datos de Contacto' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label required">Tipo de Zona</label>
                <select className="form-control" value={form.tipoZona || 'URBANA'} onChange={e => set('tipoZona', e.target.value)}>
                  {ZONAS.map(z => <option key={z}>{z}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Departamento</label>
                <input className="form-control" value={form.departamento || ''} onChange={e => set('departamento', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Ciudad / Municipio</label>
                <input className="form-control" value={form.municipio || ''} onChange={e => set('municipio', e.target.value)} />
              </div>
            </div>
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label required">
                  {form.tipoZona === 'RURAL' ? 'Dirección / Complemento especial' : 'Dirección'}
                </label>
                <input className="form-control" value={form.direccion || ''} onChange={e => set('direccion', e.target.value)}
                  placeholder={form.tipoZona === 'RURAL' ? 'Veredas, fincas, corregimientos...' : 'Ej: CALLE 13 100 0'} />
              </div>
              <div className="form-group">
                <label className="form-label">Complemento</label>
                <input className="form-control" value={form.complemento || ''} onChange={e => set('complemento', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Teléfono Fijo</label>
                <input className="form-control" value={form.telefono || ''} onChange={e => set('telefono', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Teléfono Celular</label>
                <input className="form-control" value={form.telefonoCelular || ''} onChange={e => set('telefonoCelular', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Correo Electrónico Secundario</label>
                <input className="form-control" type="email" value={form.correoPersonal2 || ''} onChange={e => set('correoPersonal2', e.target.value)} />
              </div>
            </div>
          </>
        )}

        <div className="flex-end">
          <button className="btn-primary btn-sm" style={{ width: 'auto' }} onClick={guardar} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </>
  )
}
