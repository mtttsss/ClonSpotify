Fecha: 2026-12-18
Integrante: David Cornejo (@daviidcjcj)
Herramienta y modelo: Claude
Archivos afectados: js/api.js js/mislikes.js js/reproductor.js 

Prompt 1

continuemos, hagamos que todo lo relacionado a favoritos use la api en vez del localstorage

Respuesta 1 
Voy a numerar las líneas de `mislikes.js` y `reproductor.js` y a preparar los archivos modificados.

Dejé listos `api.js`, `mislikes.js` y `reproductor.js` modificados, el registro de IA de la Fase 3 y el `ia/README.md` con las tres filas acumuladas. Los tres `.js` pasan la comprobación de sintaxis de Node, pero no los ejecuté contra el backend.

Los números de línea son los del archivo original. Dentro de cada archivo haz los cambios de abajo hacia arriba.

## `js/api.js`

Agrega al final del archivo, después del último `// [IA] fin`:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
export function obtenerFavoritos() {
    return solicitar("GET", "/favoritos");
}

export function agregarFavorito(cancionId) {
    return solicitar("POST", `/favoritos/${encodeURIComponent(cancionId)}`);
}

export function quitarFavorito(cancionId) {
    return solicitar("DELETE", `/favoritos/${encodeURIComponent(cancionId)}`);
}
// [IA] fin
```

## `js/mislikes.js`

**1. Líneas 101 a 103.** Reemplázalas por una sola línea. El caso vacío ya se maneja antes:

```js
        estadoLikes.textContent = `Tienes ${cancionesFavoritas.length} canciones favoritas.`;
```

**2. Líneas 32 a 73.** Es desde `const usuario = ...` hasta `contenedorLikes.replaceChildren();`. Reemplázalas por:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    if (!leerToken()) {
        estadoLikes.textContent = 'Debes iniciar sesión para ver tus favoritos.';
        return;
    }

    mostrarCarga(estadoLikes, 'Cargando tus canciones favoritas...');

    try {
        const respuesta = await obtenerFavoritos();

        if (!respuesta.ok) {
            mostrarError(estadoLikes, 'No se pudieron cargar tus canciones favoritas.', cargarLikes);
            return;
        }

        const cancionesFavoritas = respuesta.data;

        contenedorLikes.replaceChildren();

        if (cancionesFavoritas.length === 0) {
            estadoLikes.textContent = 'Todavía no tienes canciones favoritas.';
            return;
        }
// [IA] fin
```

Después de este bloque sigue tu `cancionesFavoritas.forEach(...)` tal cual, sin tocarlo.

**3. Línea 2.** Queda así:

```js
import { obtenerFavoritos } from "./api.js";
import { leerToken } from "./sesion.js";
```

## `js/reproductor.js`

Aquí son cinco cambios.

**1. Líneas 48 a 73.** Es el `botonLike.addEventListener('click', () => {` completo, hasta su `});`. Reemplázalo por:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    botonLike.addEventListener('click', async () => {

        if (cancionSeleccionadaId === null) return;

        if (!leerToken()) {
            mostrarToast('Inicia sesión para guardar favoritos.', 'error');
            return;
        }

        botonLike.disabled = true;

        const id = cancionSeleccionadaId;
        const yaEsFavorito = favoritos.has(id);

        const respuesta = yaEsFavorito
            ? await quitarFavorito(id)
            : await agregarFavorito(id);

        if (respuesta.ok) {
            if (yaEsFavorito) favoritos.delete(id);
            else favoritos.add(id);
        } else {
            mostrarToast(respuesta.error, 'error');
        }

        actualizarBotonLike();
    });
// [IA] fin
```

Con esto desaparecen los `console.log` de depuración.

**2. Línea 46.** Deja `actualizarBotonLike();` y agrega justo debajo:

```js
    cargarFavoritos();
```

**3. Líneas 37 y 38.** Son `const likes = obtenerLikes();` y la línea `const tieneLike`. Reemplázalas por:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
    const tieneLike = favoritos.has(cancionSeleccionadaId);
// [IA] fin
```

**4. Líneas 6 a 23.** Son `obtenerClaveLikes` y `obtenerLikes`. Reemplázalas por:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
// Favoritos del usuario, cargados desde la API
let favoritos = new Set();

async function cargarFavoritos() {
    if (!leerToken()) return;

    const respuesta = await obtenerFavoritos();

    if (respuesta.ok) {
        favoritos = new Set(respuesta.data.map((cancion) => cancion.id));
        actualizarBotonLike();
    }
}
// [IA] fin
```

**5. Línea 1.** Es una línea en blanco. Reemplázala por:

```js
// [IA] inicio · ia/2026-12-18_daviidcjcj_favoritos-http.md
import { obtenerFavoritos, agregarFavorito, quitarFavorito } from "./api.js";
import { leerToken } from "./sesion.js";
import { mostrarToast } from "./notificaciones.js";
// [IA] fin
```

## Pruebas antes de commitear

- Da like a una canción del catálogo, recarga y confirma que el corazón sigue activo.
- Entra con el mismo usuario desde otro navegador. El like y "Mis likes" deben coincidir.
- Quita el like y confirma que desaparece al recargar.
- Con un usuario nuevo, "Mis likes" debe decir "Todavía no tienes canciones favoritas."
- Sin sesión, toca el corazón en el catálogo y verifica que sale el aviso de iniciar sesión.
- Revisa que no haya errores en la consola.

Un detalle que dejé fuera a propósito: si quitas un like estando en "Mis likes", la tarjeta no desaparece hasta recargar. No afecta a D1 ni a D2.

## Commit

Pega la conversación completa y sin editar en `ia/2026-12-18_daviidcjcj_favoritos-http.md` y marca los checks de "Verificación" cuando hayas probado. Después:

```bash
git pull
git add js/api.js js/mislikes.js js/reproductor.js ia/2026-12-18_daviidcjcj_favoritos-http.md ia/README.md
git commit -m "[IA] Favoritos consumen la API REST en lugar de localStorage"
git push
```

El `ia/README.md` que adjunto incluye las filas de las Fases 1, 2 y 3. Si ya subiste las anteriores, agrega solo la fila nueva para no duplicarlas.

Cuando termines la prueba, pásame el resultado y seguimos con la Fase 4, la revisión de D2.