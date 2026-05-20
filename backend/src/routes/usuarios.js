const express = require('express')
const bcrypt = require('bcryptjs')
const nodemailer = require('nodemailer')
const prisma = require('../prisma')
const { verificarToken, soloJTH } = require('../middleware/authMiddleware')

async function enviarCorreoBienvenida(correo, numeroDocumento, password) {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    })
    await transporter.sendMail({
      from: `"SIGEP II" <${process.env.EMAIL_USER}>`,
      to: correo,
      subject: 'Acceso habilitado — SIGEP II',
      html: `
        <p>Su cuenta ha sido creada en el Sistema de Gestión del Empleo Público (SIGEP II).</p>
        <p><strong>Número de documento:</strong> ${numeroDocumento}</p>
        <p><strong>Contraseña temporal:</strong> ${password}</p>
        <p>Por favor ingrese al sistema y cambie su contraseña a la brevedad.</p>
      `
    })
  } catch (err) {
    console.warn('Correo de bienvenida no enviado:', err.message)
  }
}

const router = express.Router()

function generarPasswordTemporal() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  const specials = '!@#$%'
  let pass = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  pass += specials[Math.floor(Math.random() * specials.length)]
  pass += Math.floor(Math.random() * 9)
  return pass
}

// HU-004: JTH crea usuario inicial de nuevo servidor público
router.post('/', verificarToken, soloJTH, async (req, res) => {
  try {
    const { tipoDocumento, numeroDocumento, correo } = req.body
    if (!tipoDocumento || !numeroDocumento || !correo) {
      return res.status(400).json({ error: 'Tipo documento, número y correo son requeridos' })
    }
    const existe = await prisma.usuario.findFirst({
      where: { OR: [{ numeroDocumento }, { correo }] }
    })
    if (existe) return res.status(409).json({ error: 'Ya existe un usuario con ese documento o correo' })

    const tempPassword = generarPasswordTemporal()
    const hash = await bcrypt.hash(tempPassword, 10)

    const usuario = await prisma.usuario.create({
      data: {
        tipoDocumento,
        numeroDocumento,
        correo,
        password: hash,
        rol: 'SERVIDOR',
        hojaVida: { create: {} }
      },
      include: { hojaVida: true }
    })

    await enviarCorreoBienvenida(correo, numeroDocumento, tempPassword)

    res.status(201).json({
      usuario: {
        id: usuario.id,
        tipoDocumento: usuario.tipoDocumento,
        numeroDocumento: usuario.numeroDocumento,
        correo: usuario.correo,
        rol: usuario.rol
      },
      passwordTemporal: tempPassword
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-005: JTH inhabilita rol de un funcionario
router.put('/:id/inhabilitar', verificarToken, soloJTH, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { fechaFin } = req.body
    await prisma.usuario.update({
      where: { id },
      data: {
        activo: false,
        fechaFin: fechaFin ? new Date(fechaFin) : new Date()
      }
    })
    res.json({ mensaje: 'Usuario inhabilitado correctamente' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-010: JTH habilita/deshabilita Gerencia Pública para un usuario
router.put('/:id/gerencia', verificarToken, soloJTH, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { esGerencia } = req.body
    const usuario = await prisma.usuario.findUnique({ where: { id }, include: { hojaVida: true } })
    if (!usuario?.hojaVida) return res.status(404).json({ error: 'Usuario no encontrado' })
    await prisma.hojaVida.update({
      where: { usuarioId: id },
      data: { esGerencia: Boolean(esGerencia) }
    })
    res.json({ mensaje: `Gerencia Pública ${esGerencia ? 'habilitada' : 'deshabilitada'} correctamente` })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// JTH: ver hoja de vida completa de un servidor (formación + experiencia)
router.get('/:id/hoja-vida', verificarToken, soloJTH, async (req, res) => {
  try {
    const hv = await prisma.hojaVida.findUnique({
      where: { usuarioId: Number(req.params.id) },
      include: {
        formacion: { orderBy: { id: 'asc' } },
        experiencia: { orderBy: { id: 'asc' } }
      }
    })
    if (!hv) return res.status(404).json({ error: 'Hoja de vida no encontrada' })
    res.json(hv)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// JTH: verificar / desverificar un registro de formación
router.put('/:id/formacion/:formId/verificar', verificarToken, soloJTH, async (req, res) => {
  try {
    const { verificado } = req.body
    const reg = await prisma.formacion.findFirst({
      where: { id: Number(req.params.formId) }
    })
    if (!reg) return res.status(404).json({ error: 'Registro no encontrado' })
    const updated = await prisma.formacion.update({
      where: { id: reg.id },
      data: { verificado: Boolean(verificado) }
    })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// JTH: verificar / desverificar un registro de experiencia
router.put('/:id/experiencia/:expId/verificar', verificarToken, soloJTH, async (req, res) => {
  try {
    const { verificado } = req.body
    const reg = await prisma.experienciaLaboral.findFirst({
      where: { id: Number(req.params.expId) }
    })
    if (!reg) return res.status(404).json({ error: 'Registro no encontrado' })
    const updated = await prisma.experienciaLaboral.update({
      where: { id: reg.id },
      data: { verificado: Boolean(verificado) }
    })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Listar servidores (JTH)
router.get('/', verificarToken, soloJTH, async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      where: { rol: 'SERVIDOR' },
      include: {
        hojaVida: {
          select: {
            primerNombre: true, primerApellido: true,
            segundoNombre: true, segundoApellido: true,
            esGerencia: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json(usuarios)
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

module.exports = router
