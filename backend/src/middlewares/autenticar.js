
import jwt from 'jsonwebtoken';

// [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export function autenticar(req, res, next) {
    const autorizacion = req.headers.authorization ?? '';
    const [tipo, token, extra] = autorizacion.split(' ');

    if (tipo !== 'Bearer' || !token || extra) {
        return res.status(401).json({
            error: 'Debes iniciar sesión.'
        });
    }

    if (!process.env.JWT_SECRETO) {
        throw new Error('Falta configurar JWT_SECRETO.');
    }

    try {
        const datos = jwt.verify(token, process.env.JWT_SECRETO, {
            algorithms: ['HS256']
        });

        if (
            typeof datos !== 'object' ||
            !Number.isSafeInteger(datos.id) ||
            !['usuario', 'admin'].includes(datos.rol)
        ) {
            return res.status(401).json({
                error: 'Token de sesión inválido.'
            });
        }

        req.usuario = {
            id: datos.id,
            rol: datos.rol
        };

        return next();

    } catch {
        return res.status(401).json({
            error: 'Tu sesión expiró o no es válida. Inicia sesión nuevamente.'
        });
    }
}

// [IA] fin
