// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md
import { API_URL } from "./config.js";
import { leerToken, leerUsuario, borrarSesion, guardarAviso, guardarSesion } from "./sesion.js";

function sesionExpirada() {
    borrarSesion();
    guardarAviso("Tu sesión expiró. Inicia sesión nuevamente.");

    if (!window.location.pathname.endsWith("login.html")) {
        window.location.href = "login.html";
    }
}

export async function solicitar(metodo, ruta, cuerpo, { redirigirEn401 = true } = {}) {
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

    if (respuesta.status === 401 && token && redirigirEn401) {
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

// [IA] inicio · ia/2026-11-09_mtttsss_api-obtener-canciones.md
function construirQuery(parametros) {
    const query = new URLSearchParams();

    for (const [clave, valor] of Object.entries(parametros)) {
        if (valor !== "" && valor !== undefined && valor !== null) {
            query.set(clave, valor);
        }
    }

    const texto = query.toString();
    return texto ? `?${texto}` : "";
}

const LIMITE_CATALOGO = 100;

export function obtenerCanciones({
    busqueda = "",
    genero = "",
    ordenarPor = "",
    pagina = "",
    limite = LIMITE_CATALOGO
} = {}) {
    return solicitar("GET", `/canciones${construirQuery({
        busqueda: busqueda.trim(),
        genero,
        orden: ordenarPor,
        pagina,
        limite
    })}`);
}



export function obtenerCancion(id) {
    return solicitar("GET", `/canciones/${encodeURIComponent(id)}`);
}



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



export function obtenerAlbumes({ categoria = "" } = {}) {
    return solicitar("GET", `/albumes${construirQuery({ categoria })}`);
}



// [IA] fin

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