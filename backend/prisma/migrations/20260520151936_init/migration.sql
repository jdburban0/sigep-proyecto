-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "tipoDocumento" TEXT NOT NULL,
    "numeroDocumento" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'SERVIDOR',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaFin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HojaVida" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "primerNombre" TEXT,
    "segundoNombre" TEXT,
    "primerApellido" TEXT,
    "segundoApellido" TEXT,
    "fechaNacimiento" TIMESTAMP(3),
    "genero" TEXT,
    "claseLicenciaMilitar" TEXT,
    "numeroLibretaMilitar" TEXT,
    "distritoMilitar" TEXT,
    "esPEP" BOOLEAN NOT NULL DEFAULT false,
    "foto" TEXT,
    "docIdentificacionUrl" TEXT,
    "libretaMilitarUrl" TEXT,
    "grupoEtnico" TEXT,
    "discapacidad" TEXT,
    "tipoZona" TEXT,
    "departamento" TEXT,
    "municipio" TEXT,
    "direccion" TEXT,
    "complemento" TEXT,
    "telefono" TEXT,
    "telefonoCelular" TEXT,
    "correoPersonal" TEXT,
    "correoPersonal2" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HojaVida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Formacion" (
    "id" SERIAL NOT NULL,
    "hojaVidaId" INTEGER NOT NULL,
    "nivelAcademico" TEXT NOT NULL,
    "nivelFormacion" TEXT,
    "areaConocimiento" TEXT,
    "pais" TEXT,
    "institucion" TEXT,
    "programaAcademico" TEXT,
    "titulo" TEXT,
    "semestresAprobados" INTEGER,
    "estadoEstudio" TEXT,
    "fechaTerminacion" TIMESTAMP(3),
    "fechaGrado" TIMESTAMP(3),
    "estudioConvalidado" BOOLEAN NOT NULL DEFAULT false,
    "enElExterior" BOOLEAN NOT NULL DEFAULT false,
    "documentoUrl" TEXT,
    "tarjetaProfUrl" TEXT,
    "verificadoTarjeta" BOOLEAN NOT NULL DEFAULT false,
    "verificado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Formacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExperienciaLaboral" (
    "id" SERIAL NOT NULL,
    "hojaVidaId" INTEGER NOT NULL,
    "esDocente" BOOLEAN NOT NULL DEFAULT false,
    "tipoInstitucion" TEXT,
    "institucion" TEXT,
    "pais" TEXT,
    "departamento" TEXT,
    "ciudad" TEXT,
    "cargo" TEXT,
    "areaConocimiento" TEXT,
    "tipoZona" TEXT,
    "direccion" TEXT,
    "nivelAcademico" TEXT,
    "fechaIngreso" TIMESTAMP(3),
    "fechaRetiro" TIMESTAMP(3),
    "trabajoActual" BOOLEAN NOT NULL DEFAULT false,
    "jornadaLaboral" TEXT,
    "motivoRetiro" TEXT,
    "documentoUrl" TEXT,
    "verificado" BOOLEAN NOT NULL DEFAULT false,
    "materia" TEXT,
    "horasPromedioMes" INTEGER,
    "telefono" TEXT,

    CONSTRAINT "ExperienciaLaboral_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_numeroDocumento_key" ON "Usuario"("numeroDocumento");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "HojaVida_usuarioId_key" ON "HojaVida"("usuarioId");

-- AddForeignKey
ALTER TABLE "HojaVida" ADD CONSTRAINT "HojaVida_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Formacion" ADD CONSTRAINT "Formacion_hojaVidaId_fkey" FOREIGN KEY ("hojaVidaId") REFERENCES "HojaVida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExperienciaLaboral" ADD CONSTRAINT "ExperienciaLaboral_hojaVidaId_fkey" FOREIGN KEY ("hojaVidaId") REFERENCES "HojaVida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
