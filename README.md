# TENJI — Plataforma musical (Entrega 3)

TENJI es una aplicación web inspirada en Spotify. Permite explorar canciones y álbumes, buscar y filtrar el catálogo, organizar playlists, guardar canciones favoritas y ver a otros usuarios. En esta tercera entrega el frontend deja de usar datos simulados: consume una **API REST propia** (Node.js + Express) con base de datos **SQLite** (Sequelize), autenticación con **JWT** y permisos según rol o autoría.

**Repositorio:** https://github.com/mtttsss/ClonSpotify

## Integrantes

- Matías Pinto
- David Cornejo
- Cristóbal López

## Tecnologías y versiones

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES Modules) | Vistas e interacciones. Sin framework ni paso de compilación. |
| Servidor | Node.js 22 + Express 5 | API REST bajo el prefijo `/api`. |
| ORM | Sequelize 6 | Modelos, relaciones y consultas. |
| Base de datos | SQLite (`sqlite3`) | Un archivo local: `backend/datos/app.sqlite`. |
| Contraseñas | bcryptjs | Hash de contraseñas (10 rondas). |
| Sesión | jsonwebtoken | JWT con expiración, enviado como `Authorization: Bearer <token>`. |
| CORS | cors | Limitado al origen del frontend. |

Requisito: **Node.js 22** o superior (el script `dev` usa `node --env-file`, incluido desde Node 20.6).

## Instalación y ejecución (desde un clon nuevo)

### 1. Backend

```bash
git clone https://github.com/mtttsss/ClonSpotify.git
cd ClonSpotify/backend
npm install
cp .env.example .env      # en Windows (PowerShell): copy .env.example .env
```

Abre `backend/.env` y cambia `JWT_SECRETO` por una frase larga y propia (ver tabla de variables). Luego:

```bash
npm run sembrar           # crea la base de datos desde cero con datos de prueba
npm run dev               # API en http://localhost:3000
```

Comprobación: abrir http://localhost:3000/api/salud debe responder `{"data":{"mensaje":"API funcionando"}}`.

`npm run sembrar` borra y recrea todas las tablas. Se puede repetir cuando se quiera volver a los datos iniciales.

### 2. Frontend

El frontend es estático (no usa Vite ni `npm`):

1. Abrir la carpeta raíz del proyecto (`ClonSpotify/`) en Visual Studio Code.
2. Instalar la extensión **Live Server** si no la tiene.
3. Abrir `index.html` y pulsar **Go Live**.
4. Entrar siempre por **`http://127.0.0.1:5500`**.

> **Importante:** el backend solo acepta peticiones desde el origen `http://127.0.0.1:5500` (variable `ORIGEN_FRONTEND`). Si se abre el sitio como `http://localhost:5500`, el navegador mostrará un error de CORS. Tampoco funciona abriendo los `.html` con doble clic (`file://`).

La dirección de la API que usa el frontend está en `js/config.js` (`API_URL = "http://127.0.0.1:3000/api"`).

## Variables de entorno

Se definen en `backend/.env` (se copia desde `backend/.env.example`). El archivo `.env` no se sube al repositorio.

| Variable | Ejemplo | Para qué sirve |
|---|---|---|
| `PUERTO` | `3000` | Puerto en el que escucha la API. |
| `ORIGEN_FRONTEND` | `http://127.0.0.1:5500` | Único origen permitido por CORS. Debe coincidir con la dirección de Live Server. |
| `JWT_SECRETO` | *(texto largo propio)* | Clave con la que se firman y verifican los tokens. Sin ella el login responde 500. |
| `JWT_EXPIRA` | `2h` | Duración del token. Pasado ese tiempo, la API responde 401 y el frontend cierra la sesión. |
| `ADMIN_CORREO` | `admin@tenji.test` | Correo del administrador que crea `npm run sembrar`. |
| `ADMIN_PASSWORD` | `TenjiAdmin123!` | Contraseña del administrador que crea `npm run sembrar`. |

## Credenciales de prueba

Disponibles justo después de `npm run sembrar`:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@tenji.test` | `TenjiAdmin123!` |
| Usuario | `martingod@gmail.com` | `nashe123` |
| Usuario | `geronimobenavides@gmail.com` | `Italia123` |

La siembra crea 11 usuarios de prueba (desde `mocks/usuarios.json`) más el administrador, 8 álbumes, 26 canciones y 10 playlists. Los archivos de `mocks/` solo se usan como datos de siembra: el frontend ya no los lee.

También se puede crear una cuenta nueva desde `register.html` (nombre, correo válido y contraseña de al menos 8 caracteres).

## Vistas del frontend

| Vista | Archivo | Requiere sesión |
|---|---|---|
| Inicio y catálogo (búsqueda, filtro por género, orden, paginación) | `index.html` | No |
| Iniciar sesión | `login.html` | No |
| Registro | `register.html` | No |
| Dashboard | `dashboard.html` | Sí |
| Biblioteca (crear, editar y eliminar playlists; favoritos) | `biblioteca.html` | Sí |
| Detalle de playlist | `playlist.html?id=ID` | Sí |
| Perfil (cambio de foto) | `perfil.html` | Sí |
| Configuración | `configuracion.html` | Sí |

Si el token falta, expiró o es inválido, el frontend borra la sesión y lleva a `login.html` con un aviso.

## Organización de archivos

```text
ClonSpotify/
├── README.md
├── index.html, login.html, register.html, dashboard.html,
│   biblioteca.html, playlist.html, perfil.html, configuracion.html
├── style.css
├── script.js                  # punto de entrada de los módulos
├── js/
│   ├── config.js              # URL de la API
│   ├── api.js                 # capa de servicios: único lugar que llama a fetch
│   ├── sesion.js              # token y usuario guardados en el navegador
│   ├── auth.js                # login, registro, logout y protección de páginas
│   ├── catalogo.js, biblioteca.js, playlist.js, dashboard.js,
│   │   reproductor.js, mislikes.js, amigos.js, configuracion.js, ...
├── mocks/                     # JSON usados solo como datos de siembra
├── ia/                        # registros de uso de IA (ver ia/README.md)
└── backend/
    ├── package.json           # scripts: dev, sembrar
    ├── .env.example
    ├── peticiones.http        # pruebas de cada endpoint (REST Client)
    ├── datos/                 # app.sqlite (no se sube al repositorio)
    ├── scripts/sembrar.js     # mocks/*.json → base de datos
    └── src/
        ├── servidor.js        # app.listen()
        ├── app.js             # express, cors, json, rutas y manejo de errores
        ├── db.js              # conexión Sequelize + SQLite
        ├── modelos/           # Usuario, Album, Cancion, Playlist + asociaciones
        ├── rutas/             # una por recurso: auth, canciones, playlists, ...
        ├── controladores/     # lógica de cada endpoint
        ├── middlewares/       # autenticar, soloAdmin, manejo de errores
        └── utilidades/        # filtros y paginación del catálogo
```

La arquitectura del backend separa cuatro capas: la **ruta** declara método, URL y middlewares; el **middleware** revisa sesión o permisos; el **controlador** valida datos y arma la respuesta; el **modelo** es el único que habla con la base de datos.

## API REST

Todas las rutas están bajo `/api`. Las rutas privadas exigen el encabezado `Authorization: Bearer <token>`, que se obtiene en `POST /api/auth/login`.

### Formato de las respuestas

```jsonc
// Éxito (200 o 201)
{ "data": { "id": 23, "nombre": "Mi playlist" } }

// Listado paginado (200)
{ "data": [ ... ], "meta": { "pagina": 1, "limite": 12, "total": 26 } }

// Error (4xx o 5xx)
{ "error": "Revisa los datos.", "errores": { "nombre": "El nombre es obligatorio." } }

// Eliminación exitosa o logout: 204, sin cuerpo
```

Ninguna respuesta incluye el hash de la contraseña. Los errores 500 usan un mensaje genérico, sin detalles internos.

### Códigos de estado

| Código | Cuándo se usa |
|---|---|
| 200 / 201 / 204 | Lectura o edición correcta / recurso creado / eliminación o logout correctos. |
| 400 | Petición mal formada: JSON inválido, id no numérico, parámetros de paginación imposibles. |
| 401 | Falta el token, es inválido o expiró; también credenciales incorrectas en el login. |
| 403 | Hay sesión, pero no permiso (recurso ajeno o ruta solo para administradores). |
| 404 | El recurso o la ruta no existen. |
| 409 | Conflicto: correo ya registrado, canción repetida en una playlist o en favoritos. |
| 422 | Los datos no pasan la validación; incluye `errores` con un mensaje por campo. |
| 500 | Error inesperado del servidor. |

### Tabla de endpoints

| Método | Ruta | Sesión | Respuestas |
|---|---|---|---|
| GET | `/api/salud` | No | 200 |
| POST | `/api/auth/registro` | No | 201 · 409 · 422 |
| POST | `/api/auth/login` | No | 200 · 401 · 422 |
| GET | `/api/auth/yo` | Sí | 200 · 401 |
| POST | `/api/auth/logout` | Sí | 204 · 401 |
| GET | `/api/canciones` | No | 200 · 422 |
| GET | `/api/canciones/:id` | No | 200 · 400 · 404 |
| POST | `/api/canciones` | Administrador | 201 · 401 · 403 · 422 |
| PUT | `/api/canciones/:id` | Administrador | 200 · 400 · 401 · 403 · 404 · 422 |
| DELETE | `/api/canciones/:id` | Administrador | 204 · 400 · 401 · 403 · 404 |
| GET | `/api/albumes` | No | 200 · 400 |
| GET | `/api/playlists` | Sí (devuelve las propias) | 200 · 400 · 401 |
| GET | `/api/playlists/:id` | Autor o admin | 200 · 400 · 401 · 403 · 404 |
| POST | `/api/playlists` | Sí | 201 · 401 · 422 |
| PUT | `/api/playlists/:id` | Autor o admin | 200 · 400 · 401 · 403 · 404 · 422 |
| DELETE | `/api/playlists/:id` | Autor o admin | 204 · 400 · 401 · 403 · 404 |
| GET | `/api/playlists/:id/canciones` | Autor o admin | 200 · 400 · 401 · 403 · 404 |
| POST | `/api/playlists/:id/canciones` | Autor o admin | 201 · 400 · 401 · 403 · 404 · 409 · 422 |
| DELETE | `/api/playlists/:id/canciones/:cancionId` | Autor o admin | 204 · 400 · 401 · 403 · 404 |
| GET | `/api/favoritos` | Sí | 200 · 401 |
| POST | `/api/favoritos/:cancionId` | Sí | 201 · 400 · 401 · 404 · 409 |
| DELETE | `/api/favoritos/:cancionId` | Sí | 204 · 400 · 401 · 404 |
| GET | `/api/usuarios` | Sí (solo id, nombre y avatar) | 200 · 401 |
| PUT | `/api/usuarios/:id` | El propio usuario o admin | 200 · 400 · 401 · 403 · 404 · 422 |

### Parámetros de consulta

| Ruta | Parámetros |
|---|---|
| `GET /api/canciones` | `busqueda` (título o artista), `genero`, `orden` (`id`, `titulo`, `artista` o `duracion`; también se acepta `ordenarPor`), `pagina` (por defecto 1), `limite` (por defecto 12, máximo 100). |
| `GET /api/albumes` | `categoria` (`popular` o `recomendado`). |
| `GET /api/playlists` y `GET /api/playlists/:id/canciones` | `pagina` (por defecto 1), `limite` (por defecto 10, máximo 100). |

Ejemplo: `GET /api/canciones?busqueda=a&genero=Pop&orden=titulo&pagina=1&limite=12`.

### Probar la API

El archivo `backend/peticiones.http` tiene una petición por endpoint, incluidos los casos de error (sin token, sin permiso, datos inválidos, id inexistente). Se ejecuta con la extensión **REST Client** de Visual Studio Code.

## Modelo de datos

| Modelo | Campos principales | Restricciones |
|---|---|---|
| `Usuario` | `nombre`, `correo`, `passwordHash`, `avatar`, `rol` | `correo` único y con formato de correo; `rol` solo `usuario` o `admin`. |
| `Cancion` | `titulo`, `artista`, `album`, `duracion`, `genero`, `imagen` | Campos obligatorios; `duracion` ≥ 1. |
| `Album` | `nombre`, `artista`, `imagen`, `categoria` | `categoria` solo `popular` o `recomendado`. |
| `Playlist` | `nombre`, `descripcion`, `usuarioId` | `nombre` obligatorio y no vacío. |

Relaciones (declaradas en `backend/src/modelos/index.js`):

- **Usuario 1 — N Playlist:** `hasMany` / `belongsTo` por `usuarioId`.
- **Playlist N — M Canción:** `belongsToMany`, tabla intermedia `playlist_canciones`.
- **Usuario N — M Canción (favoritos):** `belongsToMany`, tabla intermedia `usuario_favoritos`.

`Album` es un catálogo independiente: no tiene relación declarada con `Cancion` (la canción guarda el nombre de su álbum como texto).

## Seguridad

- Las contraseñas se guardan con bcrypt y nunca se devuelven en una respuesta.
- La sesión usa un JWT con expiración; el servidor responde 401 sin token o con un token inválido o expirado.
- Los permisos se verifican en el servidor: solo el autor o un administrador puede editar o eliminar una playlist, y las canciones solo las administra el rol `admin`.
- Toda validación se repite en el servidor, además de la del frontend.
- Las consultas usan el ORM (sin SQL armado con texto).
- Los secretos viven en `.env`; el repositorio solo incluye `.env.example`.

## Registro del uso de inteligencia artificial

El equipo registra las consultas que aportaron código al proyecto dentro de `ia/`, con prompts y respuestas completos. El código asistido por IA está marcado en los archivos fuente con comentarios `[IA] inicio` y `[IA] fin` que apuntan a su registro.

**Índice de registros:** [ia/README.md](ia/README.md)