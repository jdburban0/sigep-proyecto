# SIGEP II — Sistema de Gestión del Empleo Público

Proyecto académico desarrollado para la asignatura **Proyecto Informático** (2026-1) de la Facultad de Ingeniería de la **Universidad Autónoma de Occidente**. Implementa el módulo de Hoja de Vida del sistema SIGEP II, plataforma oficial del **Departamento Administrativo de la Función Pública de Colombia** para la gestión del empleo en el sector público.

---

## Contexto del proyecto

El SIGEP II (Sistema de Gestión del Empleo Público) es la plataforma que utiliza el Estado colombiano para administrar la información laboral de sus servidores públicos. Entre sus módulos, el de **Hoja de Vida** permite a cada funcionario registrar y mantener actualizada su información personal, académica y laboral, la cual es validada por el Jefe de Talento Humano (JTH) de cada entidad.

Este proyecto replica fielmente ese módulo, cubriendo el ciclo completo desde la creación del usuario por parte del JTH hasta la impresión y descarga de la hoja de vida, pasando por el diligenciamiento de todas las secciones reglamentarias.

### Roles del sistema

**Servidor Público** — Funcionario vinculado a una entidad del Estado. Accede al sistema con su número de documento, diligencia su hoja de vida sección por sección y puede descargarla en cualquier momento.

**Jefe de Talento Humano (JTH)** — Administrador de la planta de personal. Crea los usuarios iniciales, habilita o deshabilita accesos, activa la sección de Gerencia Pública para cargos directivos y valida los registros de formación y experiencia contrastándolos con los soportes físicos. Una vez validado un registro, el servidor no puede modificarlo sin autorización.

---

## Arquitectura

El sistema sigue una arquitectura **cliente-servidor desacoplada**:

```
┌─────────────────────┐         HTTP/JSON          ┌──────────────────────┐
│   React + Vite      │  ◄────────────────────►    │  Express REST API    │
│   (puerto 5173)     │                             │  (puerto 3001)       │
└─────────────────────┘                             └──────────┬───────────┘
                                                               │ Prisma ORM
                                                    ┌──────────▼───────────┐
                                                    │    PostgreSQL 18      │
                                                    └──────────────────────┘
```

El frontend se comunica exclusivamente con el backend a través de una API REST. Los archivos adjuntos (PDF/JPG) se almacenan en disco en `backend/uploads/` y se sirven como archivos estáticos mediante Express.

### Decisiones de diseño

**Autenticación con JWT** — Al iniciar sesión se genera un token firmado con `HS256` que expira en 24 horas. El token viaja en el header `Authorization: Bearer <token>` en cada petición protegida. El frontend lo persiste en memoria (contexto React) durante la sesión.

**Archivos en base64** — Los documentos adjuntos se envían desde el frontend codificados en base64 dentro del cuerpo JSON. El backend los decodifica y los escribe en disco, devolviendo la URL pública. Esto simplifica la gestión de formularios sin necesidad de `multipart/form-data`. El límite de 2 MB se valida tanto en el cliente (antes del envío) como en el servidor (al escribir el archivo).

**Hoja de vida única por persona** — Al crear un usuario, Prisma crea automáticamente un registro `HojaVida` vacío asociado. Esto garantiza que siempre exista un registro al que asociar formación y experiencia, independientemente del avance del servidor.

**Guardado por sección** — Cada sección de la hoja de vida (datos personales, formación, experiencia, gerencia) tiene su propio endpoint `PUT`. El servidor puede guardar el avance parcial sin necesidad de completar todas las secciones.

**Validación de registros** — Los registros de formación y experiencia tienen un campo `verificado` (boolean). Cuando el JTH lo marca como verificado, el servidor pierde la capacidad de editar o eliminar ese registro. El JTH puede revertir la verificación si detecta un error.

---

## Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Frontend | React + Vite + React Router | 18 / 5 / 7 |
| Backend | Node.js + Express | 18+ / 5.x |
| ORM | Prisma | 7.x |
| Base de datos | PostgreSQL | 18 |
| Autenticación | JWT (jsonwebtoken) + bcryptjs | — |
| Correo | Nodemailer (SMTP Gmail) | 8.x |
| Estilos | CSS puro con custom properties | — |

---

## Requisitos previos

- Node.js 18 o superior
- PostgreSQL 18 corriendo localmente
- npm

---

## Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd sigep-proyecto
```

### 2. Configurar el backend

```bash
cd backend
npm install
```

Crear el archivo `.env` en `backend/`:

```env
DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:5432/sigep_db"
JWT_SECRET="sigep_jwt_secret_2026"
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tucuenta@gmail.com
EMAIL_PASS=tu_app_password_de_gmail
```

Ejecutar migraciones y seed:

```bash
npx prisma migrate dev
node src/seed.js
```

Iniciar el servidor:

```bash
node src/app.js
# o en modo desarrollo con recarga automática:
npm run dev
```

### 3. Configurar el frontend

```bash
cd ../frontend
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

---

## Usuarios de prueba (seed)

| Rol | Documento | Contraseña |
|---|---|---|
| Jefe de Talento Humano | `1000000001` | `Sigep2026!` |
| Servidor Público | `1000000002` | `Sigep2026!` |

---

## Estructura del proyecto

```
sigep-proyecto/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Punto de entrada, configuración Express
│   │   ├── prisma.js               # Instancia del cliente Prisma
│   │   ├── seed.js                 # Datos iniciales (usuarios JTH y servidor)
│   │   ├── middleware/
│   │   │   └── authMiddleware.js   # Verificación JWT y guard soloJTH
│   │   └── routes/
│   │       ├── auth.js             # Login, recuperar y cambiar contraseña
│   │       ├── usuarios.js         # Gestión de servidores y validación JTH
│   │       └── hojaVida.js         # Datos personales, formación, experiencia
│   ├── prisma/
│   │   └── schema.prisma           # Modelos de BD
│   └── uploads/                    # Archivos adjuntos (excluido de git)
│
└── frontend/
    └── src/
        ├── context/
        │   └── AuthContext.jsx     # Estado global de autenticación
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   ├── HojaVida.jsx
        │   ├── AdminPanel.jsx
        │   ├── CambiarPassword.jsx
        │   └── RecuperarPassword.jsx
        └── components/
            └── hojaVida/
                ├── DatosPersonales.jsx    # Datos básicos, demográficos y contacto
                ├── Educacion.jsx          # Formación académica con tarjeta profesional
                ├── ExperienciaLaboral.jsx # Experiencia no docente
                ├── ExperienciaDocente.jsx # Experiencia docente
                ├── GerenciaPublica.jsx    # Sección para cargos directivos
                └── DocPreview.jsx         # Modal de vista previa (lightbox)
```

---

## Módulos implementados

### Módulo 1 — Autenticación y Acceso

| HU | Descripción |
|---|---|
| HU-001 | Inicio de sesión con tipo y número de documento |
| HU-002 | Recuperación de contraseña vía correo de la hoja de vida |
| HU-003 | Cambio de contraseña con política de seguridad (mín. 6 chars, letras, números y carácter especial) |
| HU-004 | JTH crea usuario inicial con tipo de documento, número y correo; el servidor recibe su contraseña temporal por correo |
| HU-005 | JTH inhabilita el acceso de un funcionario registrando fecha de fin de cargo |

### Módulo 2 — Hoja de Vida

| HU | Descripción |
|---|---|
| HU-006 | Registro completo de datos personales: nombres, apellidos, fecha de nacimiento, género, contacto y dirección |
| HU-007 | Soporte para residencia en zona rural con campo de dirección especial y placeholder descriptivo |
| HU-008 | Formación académica (pregrado, posgrado, tarjeta profesional) con adjuntos PDF máx. 2 MB |
| HU-009 | Experiencia laboral y docente con certificaciones adjuntas y cálculo automático del tiempo de experiencia |
| HU-010 | Sección de Gerencia Pública habilitada por el JTH según el cargo directivo del servidor |
| HU-011 | Guardado independiente por sección sin necesidad de completar toda la hoja de vida |
| HU-012 | Campos obligatorios señalizados visualmente con asterisco rojo |
| HU-013 | Adjuntos en PDF o JPG con validación de 2 MB en cliente y servidor |
| HU-014 | Vista previa de documentos inmediatamente al seleccionar el archivo (antes de guardar) y desde la tabla de registros (después de guardar) |
| HU-015 | Descarga e impresión de hoja de vida en formato HTML estructurado con todos los datos registrados |

---

## Flujo principal del sistema

```
JTH crea usuario  ──►  Servidor recibe correo con contraseña temporal
        │
        ▼
Servidor inicia sesión  ──►  Dashboard personal
        │
        ▼
Diligencia hoja de vida (sección por sección)
  ├── Datos Personales (básicos, demográficos, contacto)
  ├── Formación Académica (+ adjuntos PDF/JPG)
  ├── Experiencia Laboral (+ certificaciones)
  ├── Experiencia Docente (+ certificaciones)
  └── Gerencia Pública (solo si JTH la habilitó)
        │
        ▼
JTH valida registros en AdminPanel
  └── Registro verificado → servidor no puede modificarlo
        │
        ▼
Servidor descarga / imprime su hoja de vida
```

---

## Seguridad

- Las contraseñas se almacenan con hash **bcrypt** (salt rounds: 10)
- Los tokens JWT tienen expiración de **24 horas**
- Los endpoints del JTH están protegidos por el middleware `soloJTH` que verifica rol en el token
- Los registros verificados tienen bloqueo a nivel de base de datos y API (el servidor recibe un `409` si intenta modificar un registro verificado)
- Los archivos adjuntos se renombran con timestamp + string aleatorio al guardarse, evitando colisiones y exposición de nombres originales
- El `.env` está excluido del repositorio mediante `.gitignore`

---

## Configuración de correo (Gmail)

Para que el envío de correos funcione se necesita una **App Password** de Google:

1. Activar verificación en dos pasos en la cuenta Gmail
2. Ir a **Seguridad → Contraseñas de aplicaciones**
3. Crear una nueva con nombre `SIGEP II`
4. Copiar la clave de 16 caracteres en la variable `EMAIL_PASS` del `.env`

El correo se utiliza en dos momentos:
- **HU-002**: cuando un servidor solicita recuperar su contraseña, se genera una nueva temporal y se envía al correo registrado en su hoja de vida
- **HU-004**: cuando el JTH crea un nuevo usuario, el servidor recibe automáticamente sus credenciales de acceso por correo

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | URL de conexión a PostgreSQL | `postgresql://user:pass@localhost:5432/sigep_db` |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT | `mi_clave_secreta` |
| `PORT` | Puerto del servidor | `3001` |
| `ALLOWED_ORIGINS` | Origen permitido por CORS | `http://localhost:5173` |
| `EMAIL_HOST` | Servidor SMTP | `smtp.gmail.com` |
| `EMAIL_PORT` | Puerto SMTP | `587` |
| `EMAIL_USER` | Cuenta de correo remitente | `cuenta@gmail.com` |
| `EMAIL_PASS` | App Password de Gmail | `abcd efgh ijkl mnop` |

---

## Universidad Autónoma de Occidente — Facultad de Ingeniería

Proyecto Informático · 2026-1
