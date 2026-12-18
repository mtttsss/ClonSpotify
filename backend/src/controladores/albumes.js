import { Album } from '../modelos/index.js';

export async function obtenerAlbumes(req, res) {
    const categoria = req.query.categoria;

    if (categoria !== undefined && typeof categoria !== 'string') {
        return res.status(400).json({
            error: 'La categoría debe ser un texto.'
        });
    }

    const filtro = categoria ? { categoria } : {};

    const albumes = await Album.findAll({
        where: filtro,
        order: [['id', 'ASC']]
    });

    return res.status(200).json({
        data: albumes
    });
}