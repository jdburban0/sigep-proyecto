const bcrypt = require('bcryptjs')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
require('dotenv').config()

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  const hash = await bcrypt.hash('Sigep2026!', 10)

  const jth = await prisma.usuario.upsert({
    where: { numeroDocumento: '1000000001' },
    update: {},
    create: {
      tipoDocumento: 'Cedula de Ciudadania',
      numeroDocumento: '1000000001',
      correo: 'jth@sigep.gov.co',
      password: hash,
      rol: 'JTH',
      activo: true,
      hojaVida: {
        create: {
          primerNombre: 'Admin',
          primerApellido: 'SIGEP',
          correoPersonal: 'jth@sigep.gov.co'
        }
      }
    }
  })

  const servidor = await prisma.usuario.upsert({
    where: { numeroDocumento: '1000000002' },
    update: {},
    create: {
      tipoDocumento: 'Cedula de Ciudadania',
      numeroDocumento: '1000000002',
      correo: 'servidor@sigep.gov.co',
      password: hash,
      rol: 'SERVIDOR',
      activo: true,
      hojaVida: {
        create: {
          primerNombre: 'Juan',
          segundoNombre: 'David',
          primerApellido: 'Burbano',
          correoPersonal: 'servidor@sigep.gov.co'
        }
      }
    }
  })

  console.log('✅ Seed completado:')
  console.log(`  JTH:      doc=1000000001, pass=Sigep2026!`)
  console.log(`  Servidor: doc=1000000002, pass=Sigep2026!`)
}

main().catch(console.error).finally(() => prisma.$disconnect())
