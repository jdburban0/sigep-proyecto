const express = require('express')
const fs = require('fs')
const path = require('path')
const prisma = require('../prisma')
const { verificarToken } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(verificarToken)

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads')

function guardarArchivo(base64Data, nombre) {
  if (!base64Data) return null
  const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/)
  const ext = nombre.split('.').pop()
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
  const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(base64Data, 'base64')
  if (buffer.length > 2 * 1024 * 1024) return { error: 'El archivo supera los 2 MB' }
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true })
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer)
  return `/uploads/${filename}`
}

// GET mi hoja de vida completa
router.get('/', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({
      where: { usuarioId: req.usuario.id },
      include: {
        formacion: { orderBy: { id: 'desc' } },
        experiencia: { orderBy: { id: 'desc' } }
      }
    })
    if (!hv) return res.status(404).json({ error: 'Hoja de vida no encontrada' })
    res.json(hv)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// PUT datos personales (HU-006, HU-007, HU-011)
router.put('/datos-personales', async (req, res) => {
  try {
    const data = req.body

    if (data.docIdentificacionBase64) {
      const url = guardarArchivo(data.docIdentificacionBase64, data.docIdentificacionNombre || 'doc.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.docIdentificacionUrl = url
    }
    if (data.libretaMilitarBase64) {
      const url = guardarArchivo(data.libretaMilitarBase64, data.libretaMilitarNombre || 'libreta.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.libretaMilitarUrl = url
    }
    if (data.fotoBase64) {
      const url = guardarArchivo(data.fotoBase64, 'foto.jpg')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.foto = url
    }

    const campos = [
      'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido',
      'fechaNacimiento', 'genero', 'claseLicenciaMilitar', 'numeroLibretaMilitar',
      'distritoMilitar', 'esPEP', 'foto', 'docIdentificacionUrl', 'libretaMilitarUrl',
      'grupoEtnico', 'discapacidad', 'tipoZona', 'departamento', 'municipio',
      'direccion', 'complemento', 'telefono', 'telefonoCelular', 'correoPersonal', 'correoPersonal2'
    ]
    const update = {}
    campos.forEach(c => { if (data[c] !== undefined) update[c] = data[c] })
    update.fechaNacimiento = update.fechaNacimiento ? new Date(update.fechaNacimiento) : null

    const hv = await prisma.hojaVida.update({
      where: { usuarioId: req.usuario.id },
      data: update
    })
    res.json(hv)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// --- FORMACIÓN ACADÉMICA (HU-008) ---

router.get('/formacion', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    if (!hv) return res.status(404).json({ error: 'Hoja de vida no encontrada' })
    const formacion = await prisma.formacion.findMany({
      where: { hojaVidaId: hv.id },
      orderBy: { id: 'desc' }
    })
    res.json(formacion)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.post('/formacion', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    if (!hv) return res.status(404).json({ error: 'Hoja de vida no encontrada' })
    const data = { ...req.body }

    if (data.documentoBase64) {
      const url = guardarArchivo(data.documentoBase64, data.documentoNombre || 'soporte.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.documentoUrl = url
    }
    if (data.tarjetaProfBase64) {
      const url = guardarArchivo(data.tarjetaProfBase64, data.tarjetaProfNombre || 'tarjeta.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.tarjetaProfUrl = url
    }

    delete data.documentoBase64; delete data.documentoNombre
    delete data.tarjetaProfBase64; delete data.tarjetaProfNombre

    data.fechaTerminacion = data.fechaTerminacion ? new Date(data.fechaTerminacion) : null
    data.fechaGrado = data.fechaGrado ? new Date(data.fechaGrado) : null
    if (data.semestresAprobados) data.semestresAprobados = Number(data.semestresAprobados)

    const reg = await prisma.formacion.create({ data: { ...data, hojaVidaId: hv.id } })
    res.status(201).json(reg)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.put('/formacion/:id', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    const reg = await prisma.formacion.findFirst({
      where: { id: Number(req.params.id), hojaVidaId: hv.id }
    })
    if (!reg) return res.status(404).json({ error: 'Registro no encontrado' })
    if (reg.verificado) return res.status(409).json({ error: 'No puede modificar un registro ya verificado' })

    const data = { ...req.body }
    if (data.documentoBase64) {
      const url = guardarArchivo(data.documentoBase64, data.documentoNombre || 'soporte.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.documentoUrl = url
    }
    delete data.documentoBase64; delete data.documentoNombre; delete data.hojaVidaId
    data.fechaTerminacion = data.fechaTerminacion ? new Date(data.fechaTerminacion) : null
    data.fechaGrado = data.fechaGrado ? new Date(data.fechaGrado) : null
    if (data.semestresAprobados) data.semestresAprobados = Number(data.semestresAprobados)

    const updated = await prisma.formacion.update({ where: { id: Number(req.params.id) }, data })
    res.json(updated)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.delete('/formacion/:id', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    const reg = await prisma.formacion.findFirst({
      where: { id: Number(req.params.id), hojaVidaId: hv.id }
    })
    if (!reg) return res.status(404).json({ error: 'Registro no encontrado' })
    if (reg.verificado) return res.status(409).json({ error: 'No puede eliminar un registro verificado' })
    await prisma.formacion.delete({ where: { id: Number(req.params.id) } })
    res.json({ mensaje: 'Eliminado correctamente' })
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// --- EXPERIENCIA LABORAL (HU-009, HU-010) ---

router.get('/experiencia', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    if (!hv) return res.status(404).json({ error: 'No encontrado' })
    const exp = await prisma.experienciaLaboral.findMany({
      where: { hojaVidaId: hv.id },
      orderBy: { id: 'desc' }
    })
    res.json(exp)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.post('/experiencia', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    if (!hv) return res.status(404).json({ error: 'No encontrado' })
    const data = { ...req.body }
    if (data.documentoBase64) {
      const url = guardarArchivo(data.documentoBase64, data.documentoNombre || 'cert.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.documentoUrl = url
    }
    delete data.documentoBase64; delete data.documentoNombre
    data.fechaIngreso = data.fechaIngreso ? new Date(data.fechaIngreso) : null
    data.fechaRetiro = data.fechaRetiro ? new Date(data.fechaRetiro) : null
    if (data.horasPromedioMes) data.horasPromedioMes = Number(data.horasPromedioMes)

    const reg = await prisma.experienciaLaboral.create({ data: { ...data, hojaVidaId: hv.id } })
    res.status(201).json(reg)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.put('/experiencia/:id', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    const reg = await prisma.experienciaLaboral.findFirst({
      where: { id: Number(req.params.id), hojaVidaId: hv.id }
    })
    if (!reg) return res.status(404).json({ error: 'No encontrado' })
    if (reg.verificado) return res.status(409).json({ error: 'No puede modificar un registro verificado' })

    const data = { ...req.body }
    if (data.documentoBase64) {
      const url = guardarArchivo(data.documentoBase64, data.documentoNombre || 'cert.pdf')
      if (url?.error) return res.status(400).json({ error: url.error })
      data.documentoUrl = url
    }
    delete data.documentoBase64; delete data.documentoNombre; delete data.hojaVidaId
    data.fechaIngreso = data.fechaIngreso ? new Date(data.fechaIngreso) : null
    data.fechaRetiro = data.fechaRetiro ? new Date(data.fechaRetiro) : null
    if (data.horasPromedioMes) data.horasPromedioMes = Number(data.horasPromedioMes)

    const updated = await prisma.experienciaLaboral.update({ where: { id: Number(req.params.id) }, data })
    res.json(updated)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

router.delete('/experiencia/:id', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    const reg = await prisma.experienciaLaboral.findFirst({
      where: { id: Number(req.params.id), hojaVidaId: hv.id }
    })
    if (!reg) return res.status(404).json({ error: 'No encontrado' })
    if (reg.verificado) return res.status(409).json({ error: 'No puede eliminar un registro verificado' })
    await prisma.experienciaLaboral.delete({ where: { id: Number(req.params.id) } })
    res.json({ mensaje: 'Eliminado correctamente' })
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-010: Guardar datos de Gerencia Pública
router.put('/gerencia', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({ where: { usuarioId: req.usuario.id } })
    if (!hv) return res.status(404).json({ error: 'Hoja de vida no encontrada' })
    if (!hv.esGerencia) return res.status(403).json({ error: 'La sección de Gerencia Pública no está habilitada para este usuario' })

    const { cargoDirectivo, nivelCargoDirectivo, dependenciaDirectivo, fechaInicioDirectivo, fechaFinDirectivo } = req.body
    const data = {}
    if (cargoDirectivo !== undefined) data.cargoDirectivo = cargoDirectivo
    if (nivelCargoDirectivo !== undefined) data.nivelCargoDirectivo = nivelCargoDirectivo
    if (dependenciaDirectivo !== undefined) data.dependenciaDirectivo = dependenciaDirectivo
    if (fechaInicioDirectivo) data.fechaInicioDirectivo = new Date(fechaInicioDirectivo)
    if (fechaFinDirectivo) data.fechaFinDirectivo = new Date(fechaFinDirectivo)

    const updated = await prisma.hojaVida.update({ where: { usuarioId: req.usuario.id }, data })
    res.json(updated)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-015: Descargar hoja de vida (retorna datos para impresión)
router.get('/imprimir', async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({
      where: { usuarioId: req.usuario.id },
      include: {
        formacion: { orderBy: { id: 'asc' } },
        experiencia: { orderBy: { id: 'asc' } }
      }
    })
    if (!hv) return res.status(404).json({ error: 'No encontrado' })
    res.json(hv)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

module.exports = router
