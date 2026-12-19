import { Playlist, Cancion, Usuario } from '../modelos/index.js';

export async function crearPlaylist(req, res) {
    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: {
                cuerpo: 'Debes enviar un objeto válido.'
            }
        });
    }

    const errores = {};

    if (typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    } else if (datos.nombre.trim().length > 255) {
        errores.nombre = 'El nombre no puede superar los 255 caracteres.';
    }

    if (
        datos.descripcion != null &&
        typeof datos.descripcion !== 'string'
    ) {
        errores.descripcion = 'La descripción debe ser un texto.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    const playlist = await Playlist.create({
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion ?? null,
        usuarioId: req.usuario.id
    });

    return res.status(201).json({
        data: playlist
    });
}



export async function obtenerPlaylists(req, res) {
    const pagina = Number(req.query.pagina ?? 1);
    const limite = Number(req.query.limite ?? 10);

    if (
        !Number.isSafeInteger(pagina) ||
        pagina < 1 ||
        !Number.isSafeInteger(limite) ||
        limite < 1 ||
        limite > 100
    ) {
        return res.status(400).json({
            error: 'La página debe ser positiva y el límite debe estar entre 1 y 100.'
        });
    }

    const { rows, count } = await Playlist.findAndCountAll({
        where: {
            usuarioId: req.usuario.id
        },
        order: [['id', 'ASC']],
        limit: limite,
        offset: (pagina - 1) * limite
    });

    return res.status(200).json({
        data: rows,
        meta: {
            pagina,
            limite,
            total: count
        }
    });
}


export async function obtenerPlaylist(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(id, {
        include: [
            {
                model: Usuario,
                as: 'usuario',
                attributes: ['id', 'nombre', 'avatar']
            },
            {
                model: Cancion,
                as: 'canciones'
            }
        ]
    });

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para ver esta playlist.'
        });
    }

    return res.status(200).json({
        data: playlist
    });
}

export async function actualizarPlaylist(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(id);

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para editar esta playlist.'
        });
    }

    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: {
                cuerpo: 'Debes enviar un objeto válido.'
            }
        });
    }

    const errores = {};

    if (typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    } else if (datos.nombre.trim().length > 255) {
        errores.nombre = 'El nombre no puede superar los 255 caracteres.';
    }

    if (
        datos.descripcion != null &&
        typeof datos.descripcion !== 'string'
    ) {
        errores.descripcion = 'La descripción debe ser un texto.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    await playlist.update({
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion ?? null
    });

    return res.status(200).json({
        data: playlist
    });
}


export async function eliminarPlaylist(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(id);

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para eliminar esta playlist.'
        });
    }

    await playlist.setCanciones([]);

    await playlist.destroy();

    return res.status(204).end();
}


export async function obtenerCancionesPlaylist(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(id);

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para ver esta playlist.'
        });
    }

    const pagina = Number(req.query.pagina ?? 1);
    const limite = Number(req.query.limite ?? 10);
    const offset = (pagina - 1) * limite;

    if (
        !Number.isSafeInteger(pagina) ||
        pagina < 1 ||
        !Number.isSafeInteger(limite) ||
        limite < 1 ||
        limite > 100 ||
        !Number.isSafeInteger(offset)
    ) {
        return res.status(400).json({
            error: 'Parámetros de paginación inválidos.'
        });
    }

    const total = await playlist.countCanciones();

    const canciones = await playlist.getCanciones({
        order: [['id', 'ASC']],
        limit: limite,
        offset,
        through: { attributes: [] }
    });

    return res.status(200).json({
        data: canciones,
        meta: {
            pagina,
            limite,
            total
        }
    });
}


export async function agregarCancionPlaylist(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID de playlist debe ser un entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(id);

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para modificar esta playlist.'
        });
    }

    const datos = req.body;
    const cancionId = datos?.cancionId;

    if (
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos) ||
        !Number.isSafeInteger(cancionId) ||
        cancionId < 1
    ) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: {
                cancionId: 'Debes enviar un ID de canción entero positivo.'
            }
        });
    }

    const cancion = await Cancion.findByPk(cancionId);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    const yaExiste = await playlist.hasCanciones([cancion]);

    if (yaExiste) {
        return res.status(409).json({
            error: 'Esta canción ya pertenece a la playlist.'
        });
    }

    await playlist.addCanciones([cancion]);

    return res.status(201).json({
        data: {
            playlistId: playlist.id,
            cancionId: cancion.id
        }
    });
}


export async function quitarCancionPlaylist(req, res) {
    const playlistId = Number(req.params.id);
    const cancionId = Number(req.params.cancionId);

    if (!Number.isSafeInteger(playlistId) || playlistId < 1) {
        return res.status(400).json({
            error: 'El ID de playlist debe ser un entero positivo.'
        });
    }

    if (!Number.isSafeInteger(cancionId) || cancionId < 1) {
        return res.status(400).json({
            error: 'El ID de canción debe ser un entero positivo.'
        });
    }

    const playlist = await Playlist.findByPk(playlistId);

    if (!playlist) {
        return res.status(404).json({
            error: 'Playlist no encontrada.'
        });
    }

    if (
        playlist.usuarioId !== req.usuario.id &&
        req.usuario.rol !== 'admin'
    ) {
        return res.status(403).json({
            error: 'No tienes permisos para modificar esta playlist.'
        });
    }

    const cancion = await Cancion.findByPk(cancionId);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    const pertenece = await playlist.hasCanciones([cancion]);

    if (!pertenece) {
        return res.status(404).json({
            error: 'Esta canción no pertenece a la playlist.'
        });
    }

    await playlist.removeCanciones([cancion]);

    return res.status(204).end();
}
