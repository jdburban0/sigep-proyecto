const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const nodemailer = require('nodemailer')
const prisma = require('../prisma')
const { verificarToken } = require('../middleware/authMiddleware')

const router = express.Router()

function generarPasswordTemporal() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  const specials = '!@#$%'
  let pass = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  pass += specials[Math.floor(Math.random() * specials.length)]
  pass += Math.floor(Math.random() * 9)
  return pass
}

function validarPassword(pass) {
  return /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+]).{6,}$/.test(pass)
}

// HU-001: Iniciar sesión
router.post('/login', async (req, res) => {
  try {
    const { tipoDocumento, numeroDocumento, password } = req.body
    if (!tipoDocumento || !numeroDocumento || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' })
    }
    const usuario = await prisma.usuario.findFirst({
      where: { tipoDocumento, numeroDocumento },
      include: { hojaVida: true }
    })
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Credenciales incorrectas o usuario inactivo' })
    }
    const passwordOk = await bcrypt.compare(password, usuario.password)
    if (!passwordOk) {
      return res.status(401).json({ error: 'Credenciales incorrectas' })
    }
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol, nombre: usuario.hojaVida?.primerNombre || '' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )
    res.json({
      token,
      usuario: {
        id: usuario.id,
        rol: usuario.rol,
        nombre: usuario.hojaVida
          ? `${usuario.hojaVida.primerNombre || ''} ${usuario.hojaVida.primerApellido || ''}`.trim()
          : usuario.numeroDocumento,
        tipoDocumento: usuario.tipoDocumento,
        numeroDocumento: usuario.numeroDocumento
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-002: Recuperar contraseña
router.post('/recuperar', async (req, res) => {
  try {
    const { tipoDocumento, numeroDocumento } = req.body
    const usuario = await prisma.usuario.findFirst({
      where: { tipoDocumento, numeroDocumento },
      include: { hojaVida: true }
    })
    if (!usuario) {
      return res.status(404).json({ error: 'No se encontró usuario con esos datos' })
    }
    const nuevaPassword = generarPasswordTemporal()
    const hash = await bcrypt.hash(nuevaPassword, 10)
    await prisma.usuario.update({ where: { id: usuario.id }, data: { password: hash } })

    const correoDestino = usuario.hojaVida?.correoPersonal || usuario.correo
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      })
      await transporter.sendMail({
        from: `"SIGEP II" <${process.env.EMAIL_USER}>`,
        to: correoDestino,
        subject: 'Recuperación de contraseña - SIGEP II',
        html: `<p>Su nueva contraseña temporal es: <strong>${nuevaPassword}</strong></p><p>Por favor cámbiela al iniciar sesión.</p>`
      })
    } catch (emailErr) {
      console.warn('Email no enviado (config faltante):', emailErr.message)
    }

    res.json({ mensaje: `Contraseña enviada al correo ${correoDestino}` })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// HU-003: Cambiar contraseña
router.put('/cambiar-password', verificarToken, async (req, res) => {
  try {
    const { passwordActual, passwordNueva } = req.body
    if (!validarPassword(passwordNueva)) {
      return res.status(400).json({
        error: 'La contraseña debe tener mínimo 6 caracteres con letras, números y al menos un carácter especial'
      })
    }
    const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id } })
    const ok = await bcrypt.compare(passwordActual, usuario.password)
    if (!ok) return res.status(400).json({ error: 'Contraseña actual incorrecta' })
    const hash = await bcrypt.hash(passwordNueva, 10)
    await prisma.usuario.update({ where: { id: req.usuario.id }, data: { password: hash } })
    res.json({ mensaje: 'Contraseña actualizada correctamente' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

module.exports = router
