const jwt = require('jsonwebtoken')

function verificarToken(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' })
  }
  try {
    const token = auth.split(' ')[1]
    req.usuario = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' })
  }
}

function soloJTH(req, res, next) {
  if (req.usuario.rol !== 'JTH') {
    return res.status(403).json({ error: 'Acceso denegado: solo Jefe de Talento Humano' })
  }
  next()
}

module.exports = { verificarToken, soloJTH }
