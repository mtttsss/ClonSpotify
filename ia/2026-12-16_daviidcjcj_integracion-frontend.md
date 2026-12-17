Implementacion de config, sesion y funcion solicitar en la capa de servicios

Fecha: 2026-12-16
Integrante: David Cornejo (@daviidcjcj)
Herramienta y modelo: Claude
Archivos afectados: js/api.js js/config.js(nuevo) js/sesion.js(nuevo) 

Prompt 1.

necesito implementar el punto D1 de la pauta, para avanzar en lo de conectar la api, hagamos el plan por fases y explicame como implementarlo en el proyecto.

Respuesta 1.

# Plan de integración frontend (D1 + D2, 15 pts)

Cada fase termina con una prueba y un commit pequeño. Haz `git push` al terminar cada sesión, porque el Hito 3 y el descuento por trabajo de última hora se miden por fecha de push.

## Fase 0: preparación (sin código)

1. Crea tu rama desde `main`: `git checkout -b feat/integracion-frontend`.
2. Envíale a Matías la tabla de endpoints que te propuse y confirma tres cosas:
   - Si el login acepta correo y nombre, o solo correo.
   - Que playlists reciba `cancionIds` y devuelva `canciones`.
   - Qué pasa con likes y amigos (`GET /api/usuarios`).
3. Pide que el `.env` use el mismo origen con el que abres Live Server (`127.0.0.1` y `localhost` no son lo mismo para CORS).
4. Guarda esta conversación en `ia/` desde ahora y súbela en el primer commit `[IA]`.

## Fase 1: base de la capa de servicios

Esta fase no depende del backend.

**Archivos:** `js/config.js` (nuevo) y `js/api.js`.

1. Crea `config.js` con `API_URL = "http://127.0.0.1:3000/api"`. Si quieres conservar el modo mock, agrega también `API_MODO`.
2. En `api.js` agrega la función `solicitar(metodo, ruta, cuerpo)`, que debe hacer lo siguiente:
   - Agregar `Authorization: Bearer <token>` si hay token.
   - Manejar el 204 (sin cuerpo).
   - Convertir la respuesta real al formato antiguo `{ ok, status, data, error, errores, meta }`.
   - Si `fetch` falla (sin conexión), devolver `{ ok:false, status:0, error:"No se pudo conectar con el servidor" }`.
   - Si el status es 401 en una ruta privada, borrar la sesión y redirigir a `login.html` con un mensaje.
3. Crea helpers de token y sesión: `guardarSesion`, `leerToken` y `borrarSesion`. En `localStorage` solo quedan el token y los datos básicos del usuario para la interfaz.

**Prueba:** desde la consola del navegador, un `solicitar("GET", "/salud")` debe devolver `ok: true`.

**Commit:** `Agregar config y funcion solicitar en capa de servicios [IA]`

## Fase 2: autenticación

**Depende de:** `POST /auth/login`, `/auth/registro`, `/auth/yo` y `/auth/logout` de Matías.

**Archivos:** `api.js` y `auth.js`.

1. En `api.js` reescribe `iniciarSesion`, y agrega `registrarUsuario`, `obtenerSesionActual` y `cerrarSesion`.
2. En `auth.js`:
   - El login guarda el token con `guardarSesion` en vez de `sesion_tenji` sin token.
   - El registro llama a la API y muestra los errores 422 y 409 en `errorCorreo`, `errorNombre` y `errorPassword`.
   - Elimina `usuarios_tenji` y el `console.log` de la sesión.
   - El cierre de sesión llama a `cerrarSesion()` (204) y luego borra el token.
   - Si la persona intenta cambiar el avatar, en esta fase déjalo como está y lo revisamos al final.

**Prueba:** registrar un usuario nuevo, reiniciar el servidor y volver a entrar con él. Con credenciales malas debe salir el error en el campo. Con el token borrado a mano, entrar a `dashboard.html` debe llevarte al login.

**Commit:** `Conectar login y registro con la API [IA]`

## Fase 3: catálogo (canciones y álbumes)

**Depende de:** `GET /api/canciones` conectado (Cristóbal) y `GET /api/albumes`.

**Archivos:** `api.js`. `catalogo.js` casi no debería cambiar.

1. `obtenerCanciones({busqueda, genero, ordenarPor})` pasa a hacer `GET /canciones?busqueda=…&genero=…&orden=…&limite=100`. Cristóbal usa `orden`, no `ordenarPor`, así que hay que traducirlo.
2. `obtenerCancion(id)` usa `/canciones/:id`.
3. `obtenerAlbumes({categoria})` usa `/albumes?categoria=`.
4. Quita el filtrado en el cliente: ahora lo hace el servidor.
5. Quita el `console.log` de `catalogo.js`.

**Prueba:** buscar, filtrar por género y ordenar deben mostrar los resultados del servidor. Un género sin resultados debe mostrar el estado vacío. Con el servidor apagado debe salir el error con el botón Reintentar.

**Commit:** `Conectar catalogo de canciones y albumes con la API`

## Fase 4: playlists

**Depende de:** el CRUD de playlists con permisos (Matías).

**Archivos:** `api.js`, `biblioteca.js`, `playlist.js` y `dashboard.js`.

1. En `api.js` reemplaza las cinco funciones de playlists por llamadas a `solicitar`. Convierte `canciones` a `cancionIds` en la respuesta, para que `playlist.js` y `dashboard.js` no cambien.
2. En `crearPlaylist` y `editarPlaylist`, deja de mandar `usuarioId`: el servidor lo toma del token.
3. `eliminarPlaylist` debe aceptar el 204.
4. En el modal de `biblioteca.js`, muestra `respuesta.errores` en el campo correspondiente, no solo el mensaje general.
5. Reemplaza `alert` por el toast que ya existe (`mostrarToast`).
6. Maneja el 403 (playlist ajena) con un mensaje claro.

**Prueba:** crear, editar y eliminar una playlist, reiniciar el servidor y comprobar que los cambios siguen ahí. Probar también con otro usuario y en otro navegador.

**Commit:** uno por operación (listar, crear, editar y eliminar), por ejemplo `Conectar creacion de playlists con la API`.

## Fase 5: amigos y likes

1. `obtenerUsuarios()` pasa a `GET /api/usuarios`, que no debe traer el hash de contraseña.
2. Para los likes hay dos caminos:
   - Si Matías agrega favoritos al backend, los conectamos aquí.
   - Si no, los dejamos como preferencia de interfaz en `localStorage` y lo documentamos en el README. Es un riesgo parcial en D1 que hay que asumir de forma consciente.

## Fase 6: D2, estados y sesión

Revisa vista por vista que se cumplan estos puntos:

| Punto | Cómo comprobarlo |
|---|---|
| Carga, vacío y error en cada vista | Pantalla con servidor lento, con datos vacíos y con el servidor apagado |
| 422 por campo | Registro con correo inválido o playlist sin nombre |
| 401 cierra sesión | Borrar o alterar el token en `localStorage` y navegar |
| Mensaje de sesión expirada | Que el login muestre por qué te llevó allí |
| Sin conexión | Apagar el backend: mensaje claro, sin pantalla en blanco |
| Consola limpia | Abrir DevTools mientras recorres todas las páginas |

Aquí también se eliminan `LATENCIA` y la falla forzada en modo HTTP.

## Fase 7: cierre

1. Busca `fetch(` fuera de `api.js`, y los usos de `mocks/` y `localStorage` para datos. No debe quedar ninguno en modo HTTP.
2. Prueba en minúsculas y mayúsculas todos los nombres de archivo, porque la evaluación es en Linux.
3. Prueba con un clon nuevo, siguiendo solo el README.
4. Agrega al README la sección de frontend: cómo configurar `config.js`, el puerto y las credenciales de prueba.
5. Revisa que todos tus bloques de IA tengan su marca y su registro en `ia/`.
6. Abre un pull request hacia `main` y pide a Matías que lo revise.

## Orden recomendado según lo que esté listo

- **Hoy:** Fase 0 y Fase 1.
- **Cuando Matías suba auth:** Fase 2.
- **Cuando estén canciones y playlists:** Fases 3 y 4.
- Las Fases 5 a 7 van al final, pero **no las dejes para el último día**: el 30% de trabajo en las últimas 48 horas es el límite sin descuento.

Revisa en Canvas las fechas de los hitos. El Hito 3 exige el login y el recurso principal conectados, así que las Fases 1 a 4 son tu prioridad.

¿Empezamos por la Fase 1? Antes dime tu usuario de GitHub para nombrar el archivo de `ia/`, y si prefieres conservar el modo mock en `config.js` o ir directo a HTTP.

Prompt 2

bien, empezemos con la fase 1 ya que matias no esta disponible para ayudar con la fase 0 todavia, explicame como implementar esta fase, ya cree el config.s y sesion.js

Respuesta 2

Parto de que tu usuario es `daviidcjcj` (por el código de `auth.js` y `playlist.js`). Corrígeme si no. Sin Matías vamos a programar contra el contrato que propuse, dejando todo lo que dependa de él concentrado en `api.js`, para ajustarlo después en minutos. Armo la Fase 1 y la pruebo con un servidor falso temporal, fuera del repo.

Ahora la prueba con un servidor falso y un `localStorage` simulado, ambos en `/tmp`, fuera del repo.

# Fase 1 lista: config, sesión y `solicitar()`

La probé con un servidor falso: devuelve bien los códigos 200, 201, 204, 422, 401 y 500, y el caso sin conexión. Es la pieza que hace que las vistas no tengan que cambiar. Nada de esto depende de Matías.

## Qué hacer en tu repo

**1. Crea la rama:**
```bash
git checkout main
git checkout -b feat/integracion-frontend
```

**2. Crea `js/config.js`:**
```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md
// Configuración de la capa de servicios.
// Si el backend corre en otra dirección o puerto, solo se cambia esta línea.
export const API_URL = "http://127.0.0.1:3000/api";
// [IA] fin
```

**3. Crea `js/sesion.js`:**
```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md
// Manejo de la sesión en el navegador.
// localStorage guarda SOLO el token y los datos básicos del usuario para la interfaz.

const CLAVE_TOKEN = "token_tenji";
const CLAVE_SESION = "sesion_tenji";
const CLAVE_AVISO = "aviso_tenji";

export function leerToken() {
    try {
        return localStorage.getItem(CLAVE_TOKEN);
    } catch {
        return null;
    }
}

export function guardarSesion(token, usuario) {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_SESION, JSON.stringify({
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        avatar: usuario.avatar,
        rol: usuario.rol
    }));
}

export function borrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_SESION);
}

// Mensaje que se muestra una sola vez en el login (por ejemplo, "Tu sesión expiró")
export function guardarAviso(mensaje) {
    sessionStorage.setItem(CLAVE_AVISO, mensaje);
}
// [IA] fin
```

**4. Pega esto al inicio de `js/api.js`**, antes de la línea `// [IA] inicio · ia/2026-11-09_mtttsss_api-obtener-canciones.md`. No borres nada de lo que ya tiene:
```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md
import { API_URL } from "./config.js";
import { leerToken, borrarSesion, guardarAviso } from "./sesion.js";

// ---------------------------------------------------------------
// SOLICITUDES HTTP (único lugar de todo el frontend que usa fetch)
// Devuelve siempre { ok, status, data, meta, error, errores }
// para que las vistas no cambien.
// ---------------------------------------------------------------

function sesionExpirada() {
    borrarSesion();
    guardarAviso("Tu sesión expiró. Inicia sesión nuevamente.");

    if (!window.location.pathname.endsWith("login.html")) {
        window.location.href = "login.html";
    }
}

export async function solicitar(metodo, ruta, cuerpo) {
    const token = leerToken();
    const cabeceras = { Accept: "application/json" };
    const opciones = { method: metodo, headers: cabeceras };

    if (token) {
        cabeceras.Authorization = `Bearer ${token}`;
    }

    if (cuerpo !== undefined) {
        cabeceras["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(cuerpo);
    }

    let respuesta;
    try {
        respuesta = await fetch(`${API_URL}${ruta}`, opciones);
    } catch {
        return {
            ok: false,
            status: 0,
            data: null,
            meta: null,
            error: "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
            errores: null
        };
    }

    // 204 no trae cuerpo; si el cuerpo no es JSON válido, se trata como vacío
    let contenido = null;
    if (respuesta.status !== 204) {
        try {
            contenido = await respuesta.json();
        } catch {
            contenido = null;
        }
    }

    if (respuesta.ok) {
        return {
            ok: true,
            status: respuesta.status,
            data: contenido?.data ?? null,
            meta: contenido?.meta ?? null,
            error: null,
            errores: null
        };
    }

    // Un 401 con token guardado = sesión vencida o token inválido.
    // Sin token (por ejemplo, login con clave incorrecta) NO se redirige.
    if (respuesta.status === 401 && token) {
        sesionExpirada();
    }

    return {
        ok: false,
        status: respuesta.status,
        data: null,
        meta: null,
        error: contenido?.error ?? `El servidor respondió con el código ${respuesta.status}.`,
        errores: contenido?.errores ?? null
    };
}
// [IA] fin
```

## Cómo funciona

- **Un solo lugar con `fetch`:** `solicitar(metodo, ruta, cuerpo)` arma la URL con `API_URL`, agrega el `Bearer` si hay token y entrega siempre `{ ok, status, data, meta, error, errores }`. Es el formato que tus vistas ya conocen, más `meta` (paginación) y `errores` (los 422 por campo).
- **Sin conexión:** si `fetch` falla, devuelve `status: 0` con un mensaje claro. Las vistas ya muestran `respuesta.error`, así que el botón Reintentar funcionará sin cambios.
- **401:** solo borra la sesión y redirige si había token. Un login con clave incorrecta también es 401, pero no debe mandarte a ninguna parte. Tampoco redirige si ya estás en `login.html`, para evitar un bucle.
- **Token:** vive en `token_tenji`. Seguí usando la clave `sesion_tenji` para los datos del usuario, así `amigos.js`, `mislikes.js` y `reproductor.js` siguen funcionando.
- **Sin cuerpo en el 204:** la eliminación exitosa devuelve `ok: true` y `data: null`. Lo tendremos en cuenta en playlists.

## Cómo verificarlo en tu máquina

La app seguirá funcionando igual que antes, porque todavía nada llama a `solicitar`. Solo comprueba que no hay errores en la consola:
1. Abre `index.html` con Live Server y revisa DevTools (F12) → Consola, sin errores rojos.
2. Navega por login, dashboard y biblioteca.

## Commit y documentación

Antes del commit crea `ia/2026-12-16_daviidcjcj_integracion-frontend.md` con la plantilla de la sección 12.3 y pega esta conversación completa, sin editar. Agrega la fila en `ia/README.md` y luego:
```bash
git add js/config.js js/sesion.js js/api.js ia/
git commit -m "Agregar config, sesion y funcion solicitar en capa de servicios [IA]"
git push -u origin feat/integracion-frontend
```

## Lo siguiente: Fase 2, auth

Podemos avanzar sin Matías si programo `iniciarSesion`, `registrarUsuario` y `cerrarSesion` contra el contrato supuesto (`POST /auth/login` y `/auth/registro` devolviendo `{ data: { usuario, token } }`). Si Matías responde distinto, solo se ajusta una línea en `api.js`. Para probar, usaría mi servidor falso temporal, y tú probarías con el real cuando él lo suba.
