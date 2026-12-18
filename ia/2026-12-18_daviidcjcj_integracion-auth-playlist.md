Integración frontend, funciones de auth y login con la API

- **Fecha:** 2026-12-18
- **Integrante:** David Cornejo (daviidcjcj)
- **Herramienta y modelo:** Claude
- **Archivos afectados:** js/api.js (funciones de autenticación), js/auth.js (login y aviso de sesión), login.html

Prompt 1

hubo un error en lo del auth.js y no funciona el sitio, corrigamos eso

Respuesta 1

Tienes razón, te tiré tres cambios juntos cuando tu prompt pedía ir paso a paso. **No apliques los tres parches.** Vamos de a una fase, y solo seguimos cuando la anterior funcione.

## Fase 1: restaurar las funciones de auth en `js/api.js`

Es lo único que rompe el sitio ahora. `auth.js` importa cuatro funciones que el commit `d76f97b` borró de `api.js`, y por eso falla el JS de todas las páginas.

Pega este bloque en `js/api.js`, justo después de la función `solicitar` (después de su `// [IA] fin`, antes de `construirQuery`):

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_integracion-auth-playlists.md
// ---------------------------------------------------------------
// AUTENTICACION
//   iniciarSesion(correo, password) -> POST /api/auth/login
//   registrarUsuario(datos)         -> POST /api/auth/registro
//   obtenerSesionActual()           -> GET  /api/auth/yo
//   cerrarSesion()                  -> POST /api/auth/logout (204)
// ---------------------------------------------------------------

// En login y registro un 401/409 NO significa "sesion expirada", es una
// respuesta esperada (credenciales malas, correo repetido). Por eso
// redirigirEn401 va en false: asi no se redirige ni se borra la sesion.
export async function iniciarSesion(correo, password) {
    const respuesta = await solicitar(
        "POST",
        "/auth/login",
        { correo: correo.trim(), password },
        { redirigirEn401: false }
    );

    if (!respuesta.ok) {
        return respuesta;
    }

    const { token, usuario } = respuesta.data ?? {};

    if (!token || !usuario) {
        return {
            ...respuesta,
            ok: false,
            data: null,
            error: "El servidor respondió con datos inesperados."
        };
    }

    guardarSesion(token, usuario);
    return respuesta;
}

export function registrarUsuario({ nombre, correo, password }) {
    return solicitar(
        "POST",
        "/auth/registro",
        { nombre, correo, password },
        { redirigirEn401: false }
    );
}

// Si el token expiro, solicitar() borra la sesion y redirige al login.
export function obtenerSesionActual() {
    return solicitar("GET", "/auth/yo");
}

// Si el token ya expiro el servidor responde 401: no importa, la sesion
// local se borra igual.
export async function cerrarSesion() {
    await solicitar("POST", "/auth/logout", undefined, { redirigirEn401: false });
    borrarSesion();
}
// [IA] fin
```

No hace falta tocar los imports: `guardarSesion` y `borrarSesion` ya los importa el archivo.

### Qué hace cada función

- **`iniciarSesion`** manda `{ correo, password }` al backend. Si responde bien, el servidor devuelve `{ token, usuario }`, y `guardarSesion` los guarda en `localStorage`.
- **`registrarUsuario`** solo envía los datos y devuelve la respuesta tal cual. El 422 y el 409 los maneja `auth.js` en la fase 2.
- **`obtenerSesionActual`** pregunta "¿quién soy?". Si el token expiró, `solicitar` limpia la sesión y te manda al login.
- **`cerrarSesion`** avisa al servidor y borra la sesión local, aunque el servidor responda con error.
- **`redirigirEn401: false`** evita un problema concreto: si tienes un token viejo guardado y escribes mal la contraseña, sin esa opción te redirigiría con "tu sesión expiró" en vez de decir "credenciales incorrectas".

### Cómo comprobar que funciona

1. Abre cualquier página con Live Server en `http://127.0.0.1:5500` y mira la consola del navegador: no debe aparecer el error de importación de `iniciarSesion`.
2. Con el backend corriendo (`npm run sembrar` y `npm run dev` en `backend/`, con un `.env` que tenga `JWT_SECRETO`), inicia sesión con el admin del `.env.example` (`admin@tenji.test` / `TenjiAdmin123!`).
3. En DevTools, en Application > Local Storage, debe aparecer `token_tenji`. Todavía se guardarán datos de sesión "a mano" desde `auth.js`; eso lo arreglamos en la fase 2.

Cuando todo cargue bien, haz el commit: `Restaurar funciones de auth en api.js [IA]`. El registro de `ia/` va en el mismo commit.

Avísame cómo te fue y seguimos con la fase 2, que es `auth.js`: login, registro, logout y la guardia de sesión.

Prompt 2

continuemos con lo del login, hay que conectarlo con la api

Respuesta 2

## Fase 2: login (`js/auth.js` y `login.html`)

Todos los números son de tu `auth.js` **tal como está ahora**. Haz los cambios **de abajo hacia arriba** (del 1 al 5 en este orden), así los números de línea no se mueven mientras editas.

### Cambio 1: `login.html` (líneas 24 y 26)

El backend solo acepta correo, no nombre de usuario. Cambia estas dos líneas:

```html
<label for="correo">Dirección de correo electrónico</label>
```
```html
<input type="email" id="correo" placeholder="Correo electrónico" autocomplete="username" required>
```

### Cambio 2: `auth.js`, reemplaza las líneas 131 a 153

Borra desde `// [IA] inicio · ...validacion_login.md` (línea 131) hasta el `});` de la línea 153, inclusive. Eso incluye el `localStorage.setItem('sesion_tenji', ...)`. Pega esto en su lugar:

```js
            // [IA] inicio · ia/2026-12-18_daviidcjcj_integracion-auth-playlists.md
            iniciarSesion(correo.value, password.value).then((resultado) => {
                if (resultado.ok) {
                    // iniciarSesion() ya guardo el token y el usuario (guardarSesion).
                    window.location.href = 'dashboard.html';
                    return;
                }

                // 422: el servidor indica que campo esta mal. 401/otros: mensaje general.
                const errores = resultado.errores ?? {};
                errorCorreo.textContent = errores.correo ?? '';
                errorPassword.textContent = errores.password ?? '';

                if (!errores.correo && !errores.password) {
                    errorPassword.textContent = resultado.error;
                }

                botonLogin.disabled = false;
                botonLogin.textContent = 'Iniciar Sesión';
                botonLogin.style.opacity = '1';
                botonLogin.style.cursor = 'pointer';
            });
            // [IA] fin
```

### Cambio 3: `auth.js`, línea 110

```js
                'Debes ingresar tu correo';
```

### Cambio 4: `auth.js`, justo después de la línea 88 (`const formLogin = ...`)

```js

// [IA] inicio · ia/2026-12-18_daviidcjcj_integracion-auth-playlists.md
// Mensaje que deja solicitar() cuando un 401 cierra la sesion (ej: "Tu sesión expiró").
const avisoSesion = document.getElementById('avisoSesion');
if (avisoSesion) {
    avisoSesion.textContent = leerAviso() ?? '';
}
// [IA] fin
```

### Cambio 5: `auth.js`, después de la línea 4 (el import de `mostrarToast`)

```js
import { leerAviso } from "./sesion.js";
```

## Qué hace este código

- **Antes:** al iniciar sesión, `auth.js` guardaba una sesión "a mano" en `localStorage`, sin `rol`. Ahora ya no hace falta, porque `iniciarSesion()` (fase 1) guarda el token y el usuario completo con `guardarSesion`.
- **Errores:** si el servidor responde 422, trae `errores.correo` y `errores.password`, y cada mensaje va bajo su campo. Si responde 401 ("Correo o contraseña incorrectos") o falla la conexión, no trae `errores`, y el mensaje general va bajo la contraseña.
- **Aviso:** `login.html` ya tenía un `<p id="avisoSesion">` vacío. Ahora se llena si `solicitar()` dejó un mensaje de sesión expirada.

## Cómo comprobar

1. **Login correcto:** entra con `admin@tenji.test` / `TenjiAdmin123!` y debes llegar al dashboard. En DevTools, Application > Local Storage, mira `sesion_tenji`: ahora debe tener el campo `rol` con valor `admin`.
2. **Clave mala:** usa el mismo correo con otra contraseña. Debe aparecer "Correo o contraseña incorrectos." bajo la contraseña, y el botón debe volver a quedar activo.
3. **Aviso de sesión:** en la consola del navegador (estando en `login.html`) escribe `sessionStorage.setItem('aviso_tenji', 'Tu sesión expiró. Inicia sesión nuevamente.')` y recarga la página. El mensaje debe aparecer arriba del formulario, y al recargar otra vez desaparece.
4. **Consola:** no debe haber errores rojos.

Commit sugerido: `Conectar login con la API y mostrar aviso de sesión [IA]`, con el registro en `ia/` dentro del mismo commit.

Dime qué te sale y seguimos con la fase 3, que es la guardia de sesión y el logout en `auth.js`.