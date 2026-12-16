import { Op, fn, col, where } from 'sequelize';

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
