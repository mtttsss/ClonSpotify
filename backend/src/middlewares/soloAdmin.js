// [IA] inicio · ia/2026-12-16_mtttsss_autenticacion.md

export function soloAdmin(req, res, next) {
    if (!req.usuario) {
        return res.status(401).json({
            error: 'Debes iniciar sesión.'
        });
    }

    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
            error: 'No tienes permisos para realizar esta acción.'
        });
    }

    return next();
}

// [IA] fin