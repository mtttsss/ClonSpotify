Playlists consumen la API REST en lugar de localStorage y mocks

Fecha: 2026-12-18
Integrante: David Cornejo (@daviidcjcj)
Herramienta y modelo: Claude
Archivos afectados: js/api.js

Prompt 1

dejemos listo lo de las playlists, que se incorporen a la api en vez de usar lo del localstorage, explicame como hacerlo.

Respuesta 1

Líneas exactas en js/api.js

Los números son del archivo original. Haz primero el cambio B (el de más abajo) y luego el A, así los números no se corren.

B. Reemplazar las líneas 192 a 618

Son desde // [IA] inicio · ia/2026-11-09_mtttsss_crud.md hasta el } que cierra eliminarPlaylist. Quedan fuera las líneas 619 a 621, que están en blanco, y obtenerAlbumes (622 a 624), que no se toca. En ese rango van obtenerPlaylists, guardarPlaylists, validarId, obtenerPlaylist, crearPlaylist, editarPlaylist y eliminarPlaylist. Pega en su lugar el bloque nuevo, que ya está en el api.js adjunto (líneas 180 a 213 del archivo final):

js
// [IA] inicio · ia/2026-12-18_daviidcjcj_playlists-http.md
export function obtenerPlaylists({ pagina = "", limite = 100 } = {}) {
    return solicitar("GET", `/playlists${construirQuery({ pagina, limite })}`);
}

export function obtenerPlaylist(id) {
    return solicitar("GET", `/playlists/${encodeURIComponent(id)}`);
}

export function crearPlaylist({ nombre, descripcion }) {
    return solicitar("POST", "/playlists", { nombre, descripcion });
}

export function editarPlaylist(id, { nombre, descripcion }) {
    return solicitar("PUT", `/playlists/${encodeURIComponent(id)}`, { nombre, descripcion });
}

export function eliminarPlaylist(id) {
    return solicitar("DELETE", `/playlists/${encodeURIComponent(id)}`);
}
// [IA] fin

// [IA] inicio · ia/2026-11-09_mtttsss_crud.md

Las dos últimas líneas cierran mi bloque y reabren el marcador viejo de mtttsss_crud. Así el // [IA] fin que ya existe en la línea 628 sigue cerrando obtenerAlbumes y no queda ningún marcador sin pareja.

A. Borrar las líneas 136 a 147

Es el bloque de LATENCIA y esperar, desde // [IA] inicio · ...api-obtener-canciones.md hasta su // [IA] fin. Borra también una de las dos líneas en blanco que quedan debajo.

El archivo original usa saltos de línea CRLF. Si tu editor te pregunta, mantén CRLF para que el diff no marque todo el archivo como cambiado.

Antes de commitear
Prueba: crea, edita y elimina una playlist, reinicia el backend y recarga para ver que siguen ahí. Con esto marcas la sección "Verificación" del registro.
Registro de IA: copia los dos archivos a ia/, uno de ellos pisando el README.md existente.
En ia/2026-12-18_daviidcjcj_playlists-http.md, pega bajo "Conversación" el texto completo y sin editar de este chat. Puedes exportarlo o copiarlo desde la interfaz. Yo no puedo garantizar que mi copia sea idéntica palabra por palabra.
Asumí que tu usuario de GitHub es daviidcjcj porque es quien firmó las integraciones anteriores. Si no eres tú, cambia el nombre del archivo, la fila del índice y el marcador [IA] en api.js.
Un registro no se puede modificar después de subido, así que déjalo completo antes del commit.