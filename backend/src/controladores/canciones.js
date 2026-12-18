import Cancion from '../modelos/cancion.js';
import { listarCanciones } from '../utilidades/filtrosCanciones.js';


export async function obtenerCanciones(req, res) {
    const canciones = await listarCanciones(req.query);

    res.status(200).json(canciones);
}


export async function obtenerCancion(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const cancion = await Cancion.findByPk(id);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    return res.status(200).json({
        data: cancion
    });
}


export async function crearCancion(req, res) {
    const datos = req.body;

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores: { cuerpo: 'Debes enviar un objeto válido.' }
        });
    }

    const errores = {};

    for (const campo of ['titulo', 'artista', 'album', 'genero']) {
        if (typeof datos[campo] !== 'string' || !datos[campo].trim()) {
            errores[campo] = `El campo ${campo} es obligatorio.`;
        }
    }

    if (!Number.isSafeInteger(datos.duracion) || datos.duracion < 1) {
        errores.duracion = 'La duración debe ser un entero positivo.';
    }

    if (datos.imagen != null && typeof datos.imagen !== 'string') {
        errores.imagen = 'La imagen debe ser una URL o texto válido.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    const cancion = await Cancion.create({
        titulo: datos.titulo.trim(),
        artista: datos.artista.trim(),
        album: datos.album.trim(),
        genero: datos.genero.trim(),
        duracion: datos.duracion,
        imagen: datos.imagen ?? null
    });

    return res.status(201).json({
        data: cancion
    });
}


export async function actualizarCancion(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const cancion = await Cancion.findByPk(id);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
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

    for (const campo of ['titulo', 'artista', 'album', 'genero']) {
        if (typeof datos[campo] !== 'string' || !datos[campo].trim()) {
            errores[campo] = `El campo ${campo} es obligatorio.`;
        }
    }

    if (!Number.isSafeInteger(datos.duracion) || datos.duracion < 1) {
        errores.duracion = 'La duración debe ser un entero positivo.';
    }

    if (datos.imagen != null && typeof datos.imagen !== 'string') {
        errores.imagen = 'La imagen debe ser una URL o texto válido.';
    }

    if (Object.keys(errores).length > 0) {
        return res.status(422).json({
            error: 'Revisa los datos.',
            errores
        });
    }

    await cancion.update({
        titulo: datos.titulo.trim(),
        artista: datos.artista.trim(),
        album: datos.album.trim(),
        genero: datos.genero.trim(),
        duracion: datos.duracion,
        imagen: datos.imagen ?? null
    });

    return res.status(200).json({
        data: cancion
    });
}

export async function eliminarCancion(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'El ID debe ser un número entero positivo.'
        });
    }

    const cancion = await Cancion.findByPk(id);

    if (!cancion) {
        return res.status(404).json({
            error: 'Canción no encontrada.'
        });
    }

    await cancion.destroy();

    return res.status(204).end();
}

