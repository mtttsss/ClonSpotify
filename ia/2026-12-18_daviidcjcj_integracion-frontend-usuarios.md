Conectar amistades y cambio de foto de perfil con la API

Fecha: 2026-12-18
Integrante: David Cornejo (@daviidcjcj)
Herramienta y modelo: Claude
Archivos afectados: js/api.js js/config.js js/biblioteca.js js/auth.js js/amigos.js

Prompt 1.

vamos con la siguiente fase, la de conectar los amigos y tambien la foto de perfil con la api, explicala paso
a paso y lo que debemos modificar.

Respuesta 1


# Paso a paso: amistades y foto de perfil

## Qué hace esta fase y por qué

Antes, la lista de amistades salía de `mocks/usuarios.json` y la foto de perfil solo se guardaba en tu navegador. Ahora:
1. La lista de amistades se pide al servidor con `GET /api/usuarios`.
2. Si un usuario no tiene foto, se muestra una por defecto. Los usuarios nuevos nacen sin avatar, y sin esto el navegador intentaría cargar una imagen llamada `null` y daría un error 404 en la consola.
3. La foto de perfil se guarda en el servidor con `PUT /api/usuarios/:id`, así que se mantiene al reiniciar o entrar desde otro navegador.

**Antes de empezar:** debes tener aplicadas las Fases 1 y 2. Esta guía usa `guardarSesion` y `solicitar`, que ya existen desde entonces. Son 4 archivos y los hacemos en este orden.

---

## Paso 1: `js/config.js` (foto por defecto)

Agrega esto **al final** del archivo:

```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md
// Foto que se muestra cuando un usuario no tiene avatar (los registros nuevos no lo traen)
export const AVATAR_POR_DEFECTO = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3a_6yzKLNCC5EkBpF5ZtwtX6xBva21gWqWXXDQAQKMdu7LkqFjfPQkd4&s=10";
// [IA] fin
```

**Para qué sirve:** es una constante con la dirección de una imagen. La ponemos en `config.js` para que tanto `amigos.js` como cualquier otra vista la puedan importar sin repetir la dirección.

---

## Paso 2: `js/api.js` (los servicios)

### 2a. Ampliar el import (línea 3)

Cambia la línea 3 para que incluya `leerUsuario`:

```js
import { leerToken, leerUsuario, borrarSesion, guardarAviso, guardarSesion } from "./sesion.js";
```
Necesitamos `leerUsuario` para conservar los datos de la sesión cuando se actualice la foto (se explica abajo).

### 2b. Reemplazar el bloque de usuarios

1. Busca el texto `// [IA] inicio · ia/2026-11-12_daviidcjcj_seccionamigos_usuariosjson.md`.
2. **Borra desde esa línea hasta el `// [IA] fin` que cierra ese bloque.** Adentro hay tres funciones del mock: `usuarioPublico`, `leerUsuariosMock` y la antigua `obtenerUsuarios`. Si ya aplicaste la Fase 3, son aprox. las líneas 589 a 645.
3. En el mismo lugar, pega:

```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md
// ---------------------------------------------------------------
// USUARIOS
//   obtenerUsuarios()        -> GET /api/usuarios
//   actualizarUsuario(...)   -> PUT /api/usuarios/:id
// ---------------------------------------------------------------

// Lista de usuarios para la sección de amistades
export function obtenerUsuarios() {
    return solicitar("GET", "/usuarios");
}

// Edita el perfil del usuario (hoy solo el avatar) y actualiza la sesión local
export async function actualizarUsuario(id, datos) {
    const respuesta = await solicitar("PUT", `/usuarios/${encodeURIComponent(id)}`, datos);

    if (respuesta.ok && respuesta.data) {
        guardarSesion(leerToken(), { ...leerUsuario(), ...respuesta.data });
    }

    return respuesta;
}
// [IA] fin
```

**Cómo funciona, línea por línea:**
- `obtenerUsuarios` queda en una línea porque `solicitar()` (Fase 1) ya hace el `fetch`, agrega el token y convierte la respuesta. Las funciones antiguas se borran porque trabajaban con el mock; `usuarioPublico` quitaba la contraseña de los datos de prueba, y ahora esa responsabilidad es del servidor.
- `actualizarUsuario(id, datos)` envía un `PUT` con `{ avatar: "..." }`. `encodeURIComponent(id)` es una protección: si el `id` trajera caracteres raros, no rompe la URL.
- La línea `guardarSesion(leerToken(), { ...leerUsuario(), ...respuesta.data })` actualiza los datos guardados de la sesión. Los `...` copian primero todos los datos de la sesión actual y después pisan solo los campos que respondió el servidor. Así, si el servidor devuelve solo `{ id, avatar }`, no se pierde tu nombre, correo ni rol.

---

## Paso 3: `js/amigos.js` (cuatro cambios)

Hazlos **de abajo hacia arriba**, para que los números de línea no se muevan:

**Línea 32** (la foto de cada amigo). Antes:
```js
foto.src = amigo.avatar;
```
Después:
```js
foto.src = amigo.avatar || AVATAR_POR_DEFECTO;
```
`||` significa "o": si `avatar` está vacío o es `null`, usa la foto por defecto.

**Línea 22** (excluirte a ti mismo de la lista). Antes:
```js
return usuario.correo === sesion.correo;
```
Después:
```js
return usuario.id === sesion.id;
```
Antes se comparaba el correo, pero así el servidor tendría que enviar los correos de todos los usuarios, lo cual es una mala práctica de privacidad. El `id` basta.

**Línea 11.** Antes:
```js
const sesion = JSON.parse(localStorage.getItem('sesion_tenji'));
```
Después:
```js
const sesion = leerUsuario();
```
`leerUsuario()` hace lo mismo, pero no se cae si el dato guardado estuviera corrupto.

**Línea 3.** Debajo de `import { obtenerUsuarios } from "./api.js";` agrega:
```js
// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md
import { leerUsuario } from "./sesion.js";
import { AVATAR_POR_DEFECTO } from "./config.js";
// [IA] fin
```

---

## Paso 4: `js/auth.js` (cambio de foto)

### 4a. Imports (líneas 3 y 4)

En la línea 3, agrega `actualizarUsuario` a la lista:
```js
import { iniciarSesion, registrarUsuario, obtenerSesionActual, cerrarSesion, actualizarUsuario } from "./api.js";
```
Y **debajo** de esa línea agrega:
```js
import { mostrarToast } from "./notificaciones.js";
```
`mostrarToast` es el aviso emergente que ya usa tu proyecto (verde para éxito, rojo para error).

### 4b. Reemplazar el bloque de la foto

Busca la línea que dice `if (fotoPerfil && usuarioActivo.avatar) {` (aprox. línea 64). **Borra desde ahí hasta el `}` que cierra `if (usuarioActivo)`, justo antes de `// [IA] fin`** (aprox. línea 81). Pega en su lugar:

```js
        // [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md
        if (fotoPerfil) {
            if (usuarioActivo.avatar) fotoPerfil.src = usuarioActivo.avatar;

            fotoPerfil.style.cursor = 'pointer';
            fotoPerfil.title = 'Haz clic para cambiar tu foto';

            fotoPerfil.addEventListener('click', async () => {
                const nuevaUrl = prompt("Ingresa el enlace (URL) de tu nueva foto de perfil:");

                if (!nuevaUrl || nuevaUrl.trim() === "") return;

                const respuesta = await actualizarUsuario(usuarioActivo.id, { avatar: nuevaUrl.trim() });

                if (!respuesta.ok) {
                    mostrarToast(respuesta.errores?.avatar ?? respuesta.error, 'error');
                    return;
                }

                fotoPerfil.src = nuevaUrl.trim();
                usuarioActivo.avatar = nuevaUrl.trim();
                mostrarToast('¡Foto actualizada!', 'exito');
            });
        }
        // [IA] fin
    }
```

**Qué cambió respecto al código antiguo:**
- **Un error que arreglamos:** antes la condición era `fotoPerfil && usuarioActivo.avatar`, o sea, solo podía cambiar la foto quien ya tenía una. Un usuario recién registrado, sin foto, no podía. Ahora basta con que exista la imagen en la página.
- **`async` / `await`:** hablar con el servidor toma tiempo. `await` hace que el código espere la respuesta antes de seguir.
- **Si el servidor rechaza** (por ejemplo, un 422 con la URL inválida), la foto no cambia y se muestra el motivo en un aviso rojo. `?.` significa "si existe", y `??` significa "si no, usa lo otro".
- **Si sale bien,** recién ahí se cambia la foto en pantalla.

---

## Paso 5: cómo comprobar que funciona

Sin el backend real no puedes iniciar sesión, pero puedes simular una sesión para ver cómo se comporta el código:

1. Abre `login.html` con Live Server. Abre la consola del navegador (F12 → Consola) y ejecuta:
   ```js
   localStorage.setItem('token_tenji','prueba'); localStorage.setItem('sesion_tenji', JSON.stringify({id:1,nombre:'Prueba',correo:'p@p.cl'}))
   ```
2. Entra a `perfil.html`. Debes ver:
   - Tu nombre arriba.
   - En amistades, el mensaje de error con el botón **Reintentar**, porque no hay API.
   - Al hacer clic en tu foto y escribir una URL, un aviso rojo: "No se pudo conectar con el servidor...". La foto no cambia.
3. Los errores rojos de red (`ERR_CONNECTION_REFUSED`) en la consola son normales **mientras el backend esté apagado**.
4. Cuando termines, limpia: en la consola, `localStorage.clear()`.

Con el backend de Matías encendido, debería aparecer la lista de amigos (sin ti), y el cambio de foto debe seguir ahí al recargar.

---

## Paso 6: commit

1. Crea el registro `ia/2026-12-16_daviidcjcj_integracion-frontend-usuarios.md` con esta conversación completa, sin editar, y agrega su fila en `ia/README.md`.
2. Ejecuta:
```bash
git add js/config.js js/api.js js/amigos.js js/auth.js ia/
git commit -m "Conectar amistades y cambio de foto de perfil con la API [IA] (D1: usuarios, D2: errores 422 en foto)"
git push
```

---

## Lo que Matías debe tener listo

La fase funciona con estos supuestos; si él hace algo distinto, solo se ajusta `api.js`:
- `GET /api/usuarios` (con sesión), devolviendo solo `{ id, nombre, avatar }`, sin correo ni hash.
- `PUT /api/usuarios/:id` (solo el dueño o un admin), recibiendo `{ avatar }`. Responde 200 con el usuario, 403 si es ajeno y 422 con `errores.avatar` si la URL no es válida.

Cuando lo termines, dime si algún paso te dio un error o algo no coincidió con tus líneas.