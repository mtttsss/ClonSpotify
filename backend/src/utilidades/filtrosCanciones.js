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

function errorConsulta(mensaje) {
    const error = new Error(mensaje);
    error.status = 422;
    throw error;
}

// [IA] inicio
export async function listarCanciones(query = {}) {

    const busqueda = query.busqueda ?? '';
    const genero = query.genero ?? '';
    const orden = query.orden || query.ordenarPor || 'id';

    const pagina = Number(query.pagina ?? 1);
    const limite = Number(query.limite ?? 12);

    const ordenesValidos = ['id', 'titulo', 'artista', 'duracion'];

    if (typeof busqueda !== 'string' || typeof genero !== 'string') {
        errorConsulta('Busqueda o genero no valido');
    }

    if (!ordenesValidos.includes(orden)) {
        errorConsulta('Ordenamiento no valido');
    }

    if (Array.isArray(query.pagina) ||
        !Number.isSafeInteger(pagina) || pagina < 1) {
        errorConsulta('Pagina no valida');
    }

    if (Array.isArray(query.limite) ||
        !Number.isSafeInteger(limite) || limite < 1 || limite > 100) {
        errorConsulta('Limite no valido');
    }

    const filtro = construirFiltro(busqueda, genero);
    const desplazamiento = (pagina - 1) * limite;

    if (!Number.isSafeInteger(desplazamiento)) {
        errorConsulta('Pagina demasiado grande');
    }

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
// [IA] fin
