// [IA] inicio · ia/2026-12-16_daviidcjcj_integracion-frontend.md
import { API_URL } from "./config.js";
import { leerToken, borrarSesion, guardarAviso } from "./sesion.js";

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

// [IA] inicio · ia/2026-11-09_mtttsss_api-obtener-canciones.md

// Tiempo de espera simulado: 500 milisegundos
const LATENCIA = 500;

function esperar(ms) {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

// [IA] fin


// [IA] inicio · ia/2026-11-09_mtttsss_api-obtener-canciones.md

export async function obtenerCanciones({
    busqueda = "",
    genero = "",
    ordenarPor = ""
} = {}) {

    await esperar(LATENCIA);

    try {
        const respuesta = await fetch(new URL("../mocks/canciones.json", import.meta.url));

        if (!respuesta.ok) {
            return {
                ok: false,
                status: respuesta.status,
                data: null,
                error: "No se pudieron cargar las canciones"
            };
        }

        let canciones = await respuesta.json();

        // [IA] fin

        // [IA] inicio · ia/2026-11-10_mtttsss_api-busqueda-canciones.md

        if (busqueda) {
            canciones = canciones.filter((cancion) => {
                return (
                    cancion.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                    cancion.artista.toLowerCase().includes(busqueda.toLowerCase())
                );
            });
        }

        // [IA] fin

        // [IA] inicio · ia/2026-11-10_mtttsss_api-filtro-genero.md

        if (genero) {
            canciones = canciones.filter((cancion) => {
                return cancion.genero.toLowerCase() === genero.toLowerCase();
            });
        }

        // [IA] fin

        if (ordenarPor === "duracion") {
            canciones.sort((a, b) => a.duracion - b.duracion);
        }

        // sirve para ordenar por que cancion dura mas

        if (ordenarPor === "titulo") {
            canciones.sort((a, b) =>
                a.titulo.localeCompare(b.titulo, "es")
            );
        }

        // sirve para ordenar por titulo de la cancion

        if (ordenarPor === "artista") {
            canciones.sort((a, b) =>
                a.artista.localeCompare(b.artista, "es")
            );
        }

        // sirve para ordenar por artista de la cancion

        // [IA] inicio · ia/2026-11-09_mtttsss_api-obtener-canciones.md

        return {
            ok: true,
            status: 200,
            data: canciones,
            error: null
        };

    } catch (error) {
        return {
            ok: false,
            status: 500,
            data: null,
            error: "Ocurrió un error al cargar las canciones"
        };
    }
}



export async function obtenerCancion(id) {

    const respuesta = await obtenerCanciones();

    if (!respuesta.ok) {
        return respuesta;
    }

    const cancion = respuesta.data.find((c) => {
        return c.id === id;
    });

    if (!cancion) {
        return {
            ok: false,
            status: 404,
            data: null,
            error: "Canción no encontrada"
        };
    }

    return {
        ok: true,
        status: 200,
        data: cancion,
        error: null
    };
}

// [IA] fin


// CRUD, esta parte es para crear, actualizar y eliminar canciones, esta parte igual que la anterior fue una combinacion de IA con aprendizaje propio
// Al poner los comentarios de [IA] inicio y [IA] fin no quiere decir solo que fue un copy paste, si no que me guiee con la IA, ademas de videos de youtube

// [IA] inicio · ia/2026-11-09_mtttsss_crud.md

export async function obtenerPlaylists({ forzarError = false } = {}) {
    await esperar(LATENCIA);

    if (forzarError) {
    return {
        ok: false,
        status: 500,
        data: null,
        error: "Error simulado del servidor"
    };
}

    try {
        const guardadas = localStorage.getItem("tenji_playlists");

        let playlists;

        if (guardadas !== null) {
            playlists = JSON.parse(guardadas);
        } else {
            const respuesta = await fetch(new URL("../mocks/playlists.json", import.meta.url));

            if (!respuesta.ok) {
                return {
                    ok: false,
                    status: respuesta.status,
                    data: null,
                    error: "No se pudieron cargar las playlists"
                };
            }

            playlists = await respuesta.json();

            localStorage.setItem(
                "tenji_playlists",
                JSON.stringify(playlists)
            );
        }

        if (!Array.isArray(playlists)) {
            throw new Error("Los datos de playlists no son válidos");
        }

        return {
            ok: true,
            status: 200,
            data: playlists,
            error: null
        };

    } catch (error) {
        console.error("Error en obtenerPlaylists:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "Ocurrió un error al cargar las playlists"
        };
    }
}


function guardarPlaylists(playlists) {
    localStorage.setItem(
        "tenji_playlists",
        JSON.stringify(playlists)
    );
}

// [IA] Inicio · ia/2026-11-10_localStorage-validacion.md

function validarId(id) {
    return Number.isInteger(id) && id > 0;
}

// [IA] fin

// Este seria el READ

export async function obtenerPlaylist(id) {

    if (!validarId(id)) {
        return {
            ok: false,
            status: 400,
            data: null,
            error: "El ID de la playlist debe ser un número entero positivo"
        };
    }

    const respuesta = await obtenerPlaylists();

    if (!respuesta.ok) {
        return respuesta;
    }

    const playlist = respuesta.data.find((p) => {
        return p.id === id;
    });

    if (!playlist) {
        return {
            ok: false,
            status: 404,
            data: null,
            error: "Playlist no encontrada"
        };
    }

    return {
        ok: true,
        status: 200,
        data: playlist,
        error: null
    };
}

// Este seria el CREATE


export async function crearPlaylist(datos) {

    const respuesta = await obtenerPlaylists();

    if (!respuesta.ok) {
        return respuesta;
    }

    try {
        const playlists = respuesta.data;


        if (!datos || typeof datos !== "object" ||
            Array.isArray(datos)) {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "Debes proporcionar datos válidos"
            };
        }

        if (typeof datos.nombre !== "string" ||
            datos.nombre.trim() === "") {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "Debes ingresar un nombre para la playlist"
            };
        }

        if (datos.descripcion !== undefined &&
            typeof datos.descripcion !== "string") {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "La descripción debe ser un texto"
            };
        }

        if (datos.usuarioId !== undefined &&
            datos.usuarioId !== null &&
            (!Number.isInteger(datos.usuarioId) || datos.usuarioId <= 0)) {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "El ID del usuario debe ser un número entero positivo"
            };
        }


        if (datos.cancionIds !== undefined) {

            if (!Array.isArray(datos.cancionIds)) {
                return {
                    ok: false,
                    status: 400,
                    data: null,
                    error: "Las canciones deben estar en un arreglo"
                };
            }

            const idsValidos = datos.cancionIds.every((id) => {
                return Number.isInteger(id) && id > 0;
            });

            if (!idsValidos) {
                return {
                    ok: false,
                    status: 400,
                    data: null,
                    error: "Los IDs de las canciones deben ser enteros positivos"
                };
            }
        }


        const nuevoId = playlists.reduce((maximo, playlist) => {
            return Math.max(maximo, playlist.id);
        }, 0) + 1;


        const nuevaPlaylist = {
            id: nuevoId,
            nombre: datos.nombre.trim(),
            descripcion: datos.descripcion ?? "",
            usuarioId: datos.usuarioId ?? null,
            cancionIds: datos.cancionIds ?? []
        };

        playlists.push(nuevaPlaylist);

        guardarPlaylists(playlists);

        return {
            ok: true,
            status: 201,
            data: nuevaPlaylist,
            error: null
        };

    } catch (error) {
        console.error("Error en crearPlaylist:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "No se pudo crear la playlist"
        };
    }
}

// Este seria el UPDATE


export async function editarPlaylist(id, datos) {

    if (!validarId(id)) {
        return {
            ok: false,
            status: 400,
            data: null,
            error: "El ID de la playlist debe ser un número entero positivo"
        };
    }


    const respuesta = await obtenerPlaylists();

    if (!respuesta.ok) {
        return respuesta;
    }

    try {
        const playlists = respuesta.data;

        const playlist = playlists.find((p) => {
            return p.id === id;
        });

        if (!playlist) {
            return {
                ok: false,
                status: 404,
                data: null,
                error: "Playlist no encontrada"
            };
        }

        if (!datos || typeof datos !== "object" ||
            Array.isArray(datos)) {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "Debes proporcionar datos válidos"
            };
        }

        if (datos.descripcion !== undefined &&
            typeof datos.descripcion !== "string") {
            return {
                ok: false,
                status: 400,
                data: null,
                error: "La descripción debe ser un texto"
            };
        }

        if (datos.cancionIds !== undefined) {

            if (!Array.isArray(datos.cancionIds)) {
                return {
                    ok: false,
                    status: 400,
                    data: null,
                    error: "Las canciones deben estar en un arreglo"
                };
            }

            const idsValidos = datos.cancionIds.every((id) => {
                return Number.isInteger(id) && id > 0;
            });

            if (!idsValidos) {
                return {
                    ok: false,
                    status: 400,
                    data: null,
                    error: "Los IDs de las canciones deben ser enteros positivos"
                };
            }
        }

        if (datos.nombre !== undefined) {
            if (typeof datos.nombre !== "string" ||
                datos.nombre.trim() === "") {
                return {
                    ok: false,
                    status: 400,
                    data: null,
                    error: "El nombre de la playlist no puede estar vacío"
                };
            }

            playlist.nombre = datos.nombre.trim();
        }

        if (datos.descripcion !== undefined) {
            playlist.descripcion = datos.descripcion;
        }

        if (datos.cancionIds !== undefined) {
            playlist.cancionIds = datos.cancionIds;
        }

        guardarPlaylists(playlists);

        return {
            ok: true,
            status: 200,
            data: playlist,
            error: null
        };

    } catch (error) {
        console.error("Error en editarPlaylist:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "No se pudo editar la playlist"
        };
    }
}



// Este seria el DELETE


export async function eliminarPlaylist(id) {

    if (!validarId(id)) {
        return {
            ok: false,
            status: 400,
            data: null,
            error: "El ID de la playlist debe ser un número entero positivo"
        };
    }

    const respuesta = await obtenerPlaylists();

    if (!respuesta.ok) {
        return respuesta;
    }

    try {
        const playlists = respuesta.data;

        const playlist = playlists.find((p) => {
            return p.id === id;
        });

        if (!playlist) {
            return {
                ok: false,
                status: 404,
                data: null,
                error: "Playlist no encontrada"
            };
        }


        const playlistsActualizadas = playlists.filter((p) => {
            return p.id !== id;
        });

        guardarPlaylists(playlistsActualizadas);

        return {
            ok: true,
            status: 200,
            data: playlist,
            error: null
        };

    } catch (error) {
        console.error("Error en eliminarPlaylist:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "No se pudo eliminar la playlist"
        };
    }
}



export async function obtenerAlbumes({ categoria = "" } = {}) {

    await esperar(LATENCIA);

    try {
        const respuesta = await fetch(
            new URL("../mocks/albumes.json", import.meta.url)
        );

        if (!respuesta.ok) {
            return {
                ok: false,
                status: respuesta.status,
                data: null,
                error: "No se pudieron cargar los álbumes"
            };
        }

        let albumes = await respuesta.json();

        if (!Array.isArray(albumes)) {
            throw new Error("Los datos de álbumes no son válidos");
        }


        if (categoria) {
            albumes = albumes.filter((album) => {
                return album.categoria.toLowerCase() === categoria.toLowerCase();
            });
        }

        return {
            ok: true,
            status: 200,
            data: albumes,
            error: null
        };

    } catch (error) {
        console.error("Error al obtener álbumes:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "Ocurrió un error al cargar los álbumes"
        };
    }
}


// [IA] fin

// [IA] inicio · ia/2026-11-12_daviidcjcj_seccionamigos_usuariosjson.md
// Las validaciones fueron hechas en su mayoria por mi, por lo que no documente todo en el md

// ---------------------------------------------------------------
// USUARIOS Y SESIÓN
//   obtenerUsuarios()  -> GET  /api/usuarios
//   iniciarSesion(...) -> POST /api/login
// ---------------------------------------------------------------

// Quita la contraseña antes de entregar un usuario a las vistas
function usuarioPublico(usuario) {
    const { password, ...resto } = usuario;
    return resto;
}

// Lee usuarios.json (con contraseña, solo uso interno)
async function leerUsuariosMock() {
    const respuesta = await fetch(new URL("../mocks/usuarios.json", import.meta.url));

    if (!respuesta.ok) {
        throw new Error("No se pudo leer usuarios.json (" + respuesta.status + ")");
    }

    const usuarios = await respuesta.json();

    if (!Array.isArray(usuarios)) {
        throw new Error("Los datos de usuarios no son válidos");
    }

    return usuarios;
}

// Devuelve los usuarios del JSON SIN contraseña (para la sección amigos)
export async function obtenerUsuarios() {
    await esperar(LATENCIA);

    try {
        const usuarios = await leerUsuariosMock();

        return {
            ok: true,
            status: 200,
            data: usuarios.map(usuarioPublico),
            error: null
        };
    } catch (error) {
        console.error("Error en obtenerUsuarios:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "Ocurrió un error al cargar los usuarios"
        };
    }
}

// Valida contra usuarios.json y, si no está, contra los registrados en localStorage
export async function iniciarSesion(identificador, password) {
    await esperar(LATENCIA);

    if (typeof identificador !== "string" || identificador.trim() === "" ||
        typeof password !== "string" || password === "") {
        return {
            ok: false,
            status: 400,
            data: null,
            error: "Debes ingresar tus credenciales"
        };
    }

    try {
        const buscado = identificador.trim().toLowerCase();

        const delJson = await leerUsuariosMock();
        const delRegistro = JSON.parse(localStorage.getItem("usuarios_tenji")) || [];

        const coincide = (u) => {
            return (
                (u.correo || "").toLowerCase() === buscado ||
                (u.nombre || "").toLowerCase() === buscado
            ) && u.password === password;
        };

        const usuario = delJson.find(coincide) || delRegistro.find(coincide);

        if (!usuario) {
            return {
                ok: false,
                status: 401,
                data: null,
                error: "Correo o contraseña incorrectos."
            };
        }

        return {
            ok: true,
            status: 200,
            data: usuarioPublico(usuario),
            error: null
        };
    } catch (error) {
        console.error("Error en iniciarSesion:", error);

        return {
            ok: false,
            status: 500,
            data: null,
            error: "No se pudo iniciar sesión. Intenta nuevamente."
        };
    }
}

// [IA] fin