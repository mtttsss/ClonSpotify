import { Op, fn, col, where } from 'sequelize';
import Cancion from '../modelos/cancion.js';

export function construirFiltro(busqueda = '', genero = '') {

    const filtro = {};

    if (busqueda.trim() !== '') {
        filtro[Op.or] = [
            {
                titulo: {
                    [Op.like]: `%${busqueda.trim()}%`
                }
            },
            {
                artista: {
                    [Op.like]: `%${busqueda.trim()}%`
                }
            }
        ];
    }

    if (genero.trim() !== '') {
        filtro[Op.and] = [
            where(
                fn('lower', col('genero')),
                genero.trim().toLowerCase()
            )
        ];
    }

    return filtro;
}

export async function listarCanciones(query = {}) {

    const busqueda = query.busqueda || '';
    const genero = query.genero || '';
    const orden = query.orden || query.ordenarPor || 'id';

    const pagina = Number(query.pagina ?? 1);
    const limite = Number(query.limite ?? 12);

    const filtro = construirFiltro(busqueda, genero);
    const desplazamiento = (pagina - 1) * limite;

    const resultado = await Cancion.findAndCountAll({
        where: filtro,
        order: [[orden, 'ASC'], ['id', 'ASC']],
        limit: limite,
        offset: desplazamiento
    });

    return {
        data: resultado.rows,
        meta: {
            pagina: pagina,
            limite: limite,
            total: resultado.count
        }
    };
}
