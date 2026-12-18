import { Usuario, Cancion } from '../modelos/index.js';

export async function obtenerFavoritos(req, res) {
    const usuario = await Usuario.findByPk(req.usuario.id);

    if (!usuario) {
        return res.status(401).json({
            error: 'Tu sesión ya no es válida.'
        });
    }

    const canciones = await usuario.getFavoritos({
        order: [['id', 'ASC']],
        through: { attributes: [] }
    });

    return res.status(200).json({
        data: canciones
    });
}

export async function agregarFavorito(req, res) {
    const id = Number(req.params.cancionId);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID de canción debe ser un entero positivo.'
        });
    }

    const usuario = await Usuario.findByPk(req.usuario.id);

    if (!usuario) {
        return res.status(401).json({
            error: 'Tu sesión ya no es válida.'
        });
    }

    const cancion = await Cancion.findByPk(id);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    const existe = await usuario.hasFavorito(cancion);

    if (existe) {
        return res.status(409).json({
            error: 'La canción ya está en tus favoritos.'
        });
    }

    await usuario.addFavorito(cancion);

    return res.status(201).json({
        data: {
            cancionId: cancion.id
        }
    });
}

export async function quitarFavorito(req, res) {
    const id = Number(req.params.cancionId);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID de canción debe ser un entero positivo.'
        });
    }

    const usuario = await Usuario.findByPk(req.usuario.id);

    if (!usuario) {
        return res.status(401).json({
            error: 'Tu sesión ya no es válida.'
        });
    }

    const cancion = await Cancion.findByPk(id);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    const existe = await usuario.hasFavorito(cancion);

    if (!existe) {
        return res.status(404).json({
            error: 'La canción no está en tus favoritos.'
        });
    }

    await usuario.removeFavorito(cancion);

    return res.status(204).end();
}
