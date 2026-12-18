export function manejarErrores(error, req, res, next) {
    console.error('Error del servidor:', error);

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'El JSON enviado no es válido.'
        });
    }

    return res.status(500).json({
        error: 'Ocurrió un error inesperado.'
    });
}

